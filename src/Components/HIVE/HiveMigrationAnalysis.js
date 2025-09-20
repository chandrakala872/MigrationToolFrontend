import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";
import "./Collection1.css";
import HiveCdc from "./HiveCdc";
 
 
 
// Inside return Step 5 JSX:
 
const HIVE_API_BASE = "http://localhost:8080/api/hive";
const COUCHBASE_API_BASE = "http://localhost:8080/api/couchbase";
 
 
 
// const HiveMigrationAnalysis = () => {
  const HiveMigrationAnalysis = ({ onConnected = () => {} }) => {
  const [migrationData, setMigrationData] = useState(null);
 
 
  // Hive states
  const [databases, setDatabases] = useState([]);
  const [tables, setTables] = useState([]);
  const [selectedDb, setSelectedDb] = useState("");
  const [selectedTables, setSelectedTables] = useState([]);
  const [tableSearch, setTableSearch] = useState("");
 
  // Couchbase states
  const [buckets, setBuckets] = useState([]);
  const [selectedBucket, setSelectedBucket] = useState("");
  const [scopes, setScopes] = useState([]);
  const [selectedScope, setSelectedScope] = useState("");
  const [collections, setCollections] = useState([]);
  const [selectedCollections, setSelectedCollections] = useState([]);
  const [collectionSearch, setCollectionSearch] = useState("");
 
  // Migration states
  const [migrationResults, setMigrationResults] = useState([]);
  const [isMigrating, setIsMigrating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [docsTransferred, setDocsTransferred] = useState(0);
  const [timeTakenMs, setTimeTakenMs] = useState(0);
  const migrationStartTimeRef = useRef(null);
  // Step 5 migration params
const [migrationParams, setMigrationParams] = useState(null);
 
 
  // WebSocket progress state
  const [progressMsg, setProgressMsg] = useState(null);
  const stompClientRef = useRef(null);
 
  // Calculate selectAll based on selectedTables
  const selectAll = selectedTables.length === tables.length && tables.length > 0;
 
 
 
 
useEffect(() => {
  if (
    selectedDb &&
    selectedTables.length > 0 &&
    selectedBucket &&
    selectedScope &&
    selectedCollections.length > 0
  ) {
    setMigrationParams({
      database: selectedDb,
      table: selectedTables[0],
      bucket: selectedBucket,
      scope: selectedScope,
      collection: selectedCollections[0],
    });
  } else {
    setMigrationParams(null); // keep null if incomplete
  }
}, [selectedDb, selectedTables, selectedBucket, selectedScope, selectedCollections]);
 
 
 
  // Fetch Hive databases
  useEffect(() => {
    axios
      .get(`${HIVE_API_BASE}/databases`)
      .then((res) => {
        setDatabases(res.data || []);
      })
      .catch((err) => console.error("Failed to fetch Hive databases:", err));
  }, []);
 
  // Fetch Hive tables
  useEffect(() => {
    if (!selectedDb) {
      setTables([]);
      setSelectedTables([]);
      return;
    }
    axios
      .get(`${HIVE_API_BASE}/databases/${selectedDb}/tables`)
      .then((res) => {
        setTables(res.data || []);
        setSelectedTables([]);
      })
      .catch((err) => console.error("Failed to fetch Hive tables:", err));
  }, [selectedDb]);
 
  // Fetch Couchbase buckets
  useEffect(() => {
    axios
      .get(`${COUCHBASE_API_BASE}/buckets`)
      .then((res) => {
        setBuckets(res.data || []);
      })
      .catch((err) => console.error("Failed to fetch Couchbase buckets:", err));
  }, []);
 
 
 
  useEffect(() => {
    if (!selectedBucket) {
      setScopes([]);
      setSelectedScope("");
      setCollections([]);
      setSelectedCollections([]);
      return;
    }
    axios
      .get(`${COUCHBASE_API_BASE}/buckets/${selectedBucket}/scopes`)
      .then((res) => {
        const scopeNames = Array.isArray(res.data)
          ? res.data
          : res.data && typeof res.data === "object"
          ? Object.keys(res.data)
          : [];
        setScopes(scopeNames);
        setSelectedScope("");
        setCollections([]);
        setSelectedCollections([]);
      })
      .catch((err) => {
        console.error(
          "Failed to fetch scopes:",
          err.response?.data || err.message
        );
        setScopes([]);
        setSelectedScope("");
        setCollections([]);
        setSelectedCollections([]);
      });
  }, [selectedBucket]);
 
  const fetchCollections = (bucket, scope) => {
    axios
      .get(`${COUCHBASE_API_BASE}/buckets/${bucket}/scopes/${scope}/collections`)
      .then((res) => {
        const normalized = Array.isArray(res.data)
          ? res.data.map((c) => (typeof c === "string" ? { name: c } : c))
          : [];
        setCollections(normalized);
        setSelectedCollections([]);
      })
      .catch((err) => {
        console.error(
          `Failed to fetch collections for scope ${scope}:`,
          err.response?.data || err.message
        );
        setCollections([]);
        setSelectedCollections([]);
      });
  };
 
  const handleScopeChange = (scopeName) => {
    setSelectedScope(scopeName);
    setSelectedCollections([]);
    if (scopeName) {
      fetchCollections(selectedBucket, scopeName);
    }
  };
 
  const handleCollectionToggle = (name) => {
    setSelectedCollections((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]
    );
  };
 
  // FIXED: Handle Select All Tables
  const handleSelectAllTables = () => {
    if (selectAll) {
      // If all are selected, deselect all
      setSelectedTables([]);
    } else {
      // If not all are selected, select all
      setSelectedTables([...tables]);
    }
  };
 
  const handleTableToggle = (table) => {
    setSelectedTables((prev) =>
      prev.includes(table) ? prev.filter((t) => t !== table) : [...prev, table]
    );
  };
 
  // Filtering (Tables)
  const filteredTables = tables.filter((t) =>
    t.toLowerCase().includes(tableSearch.toLowerCase())
  );
 
  // Filtering (Collections)
  const filteredCollections = collections.filter((c) => {
    const name =
      typeof c === "string" ? c : (c?.name ?? "").toString();
    return name.toLowerCase().includes(collectionSearch.toLowerCase());
  });
 
  // WebSocket setup
 // WebSocket setup with improved progress handling
useEffect(() => {
  const socket = new SockJS("http://localhost:8080/ws");
  const client = new Client({
    webSocketFactory: () => socket,
    reconnectDelay: 5000,
    onConnect: () => {
      client.subscribe("/topic/migration-progress", (msg) => {
        try {
          const message = JSON.parse(msg.body);
         
          // Always allow COMPLETED messages through
          if (message.status === "COMPLETED") {
            setProgressMsg(message);
            return;
          }
         
          // Filter out CDC messages but allow all migration progress messages
          if (message.status !== "CDC_STARTED" &&
              message.status !== "CDC_UPDATE" &&
              message.status !== "CDC_COMPLETED") {
            setProgressMsg(message);
          } else {
            // Handle CDC messages separately if needed
            console.log("CDC message received:", message);
          }
        } catch (e) {
          console.error("Invalid WebSocket message:", msg.body);
        }
      });
    },
    onStompError: (frame) => {
      console.error("STOMP error:", frame.headers["message"]);
    },
  });
  client.activate();
  stompClientRef.current = client;
 
  return () => client.deactivate();
}, []);
 
  //selected tables must be equal to collections
const handleMigration = async () => {
  if (selectedTables.length === 0 || selectedCollections.length === 0) {
    setMigrationResults([
      {
        success: false,
        message: "Please select at least one table and one collection.",
      },
    ]);
    return;
  }
 
  setIsMigrating(true);
  setMigrationResults([]);
  setProgress(0);
  setDocsTransferred(0);
  setTimeTakenMs(0);
  migrationStartTimeRef.current = Date.now();
 
  const results = [];
  const targetCollection = selectedCollections[0]; // use first selected collection
 
  for (let i = 0; i < selectedTables.length; i++) {
    const table = selectedTables[i];
 
    try {
      const res = await axios.post(
        "http://localhost:8080/api/migrate",
        {},
        {
          params: {
            database: selectedDb,
            table,
            bucket: selectedBucket,
            scope: selectedScope,
            collection: targetCollection,
          },
        }
      );
 
      results.push({
        success: true,
        table,
        collection: targetCollection,
        data: res.data,
      });
    } catch (error) {
      results.push({
        success: false,
        table,
        collection: targetCollection,
        error:
          error.response?.data?.message ||
          error.message ||
          "Migration failed.",
      });
    }
 
    const elapsed = Date.now() - migrationStartTimeRef.current;
    setDocsTransferred(i + 1);
    setTimeTakenMs(elapsed);
    setProgress(Math.round(((i + 1) / selectedTables.length) * 100));
  }
 
  setMigrationResults(results);
  setIsMigrating(false);
  onConnected(true);
};
 
 
  const speed =
    timeTakenMs > 0
      ? (docsTransferred / (timeTakenMs / 1000)).toFixed(2)
      : 0;
 
    const wsProgress = Number(progressMsg?.progress ?? 0);
 
  return (
    <div className="migration-container">
      <div className="database-panels">
        {/* Hive Source Panel */}
        <div className="database-panel mongo-panel">
          <div className="panel-header">
            <h2>Source: Hive</h2>
          </div>
 
          <div className="form-group">
            <label>Database</label>
            <select
              value={selectedDb}
              onChange={(e) => setSelectedDb(e.target.value)}
            >
              <option value="" disabled>
                Select a database
              </option>
              {databases.map((db) => (
                <option key={db} value={db}>
                  {db}
                </option>
              ))}
            </select>
          </div>
 
          <div className="form-group">
            <label>Tables</label>
            <div className="search-box">
              <input
                type="text"
                placeholder="Search tables..."
                value={tableSearch}
                onChange={(e) => setTableSearch(e.target.value)}
              />
            </div>
            <div className="collections-list">
              {tables.length > 0 && (
                <div className="collection-item">
                  <label>
                    <input
                      type="checkbox"
                      checked={selectAll}
                      onChange={handleSelectAllTables}
                    />
                    Select All
                  </label>
                </div>
              )}
              {filteredTables.map((table) => (
                <div key={table} className="collection-item">
                  <label>
                    <input
                      type="checkbox"
                      checked={selectedTables.includes(table)}
                      onChange={() => handleTableToggle(table)}
                    />
                    {table}
                  </label>
                </div>
              ))}
            </div>
          </div>
 
          <p className="selection-hint">
            {selectAll
              ? "All tables selected"
              : `${selectedTables.length} of ${tables.length} tables selected`}
          </p>
        </div>
 
        {/* Couchbase Target Panel */}
        <div className="database-panel couchbase-panel">
          <div className="panel-header">
            <h2>Target: Couchbase NoSQL</h2>
          </div>
 
          <div className="form-group">
            <label>Bucket</label>
            <select
              value={selectedBucket}
              onChange={(e) => setSelectedBucket(e.target.value)}
            >
              <option value="" disabled>
                Select a bucket
              </option>
              {buckets.map((bucket) => (
                <option key={bucket} value={bucket}>
                  {bucket}
                </option>
               
              ))}
            </select>
          </div>
 
          <div className="form-group">
            <label>Scope</label>
            <select
              value={selectedScope}
              onChange={(e) => handleScopeChange(e.target.value)}
              disabled={!selectedBucket}
            >
              <option value="" disabled>
                Select a scope
              </option>
              {scopes.map((scope) => (
                <option key={scope} value={scope}>
                  {scope}
                </option>
              ))}
            </select>
          </div>
 
          <div className="form-group">
            <label>Collections</label>
 
            <div className="search-box">
              <input
                type="text"
                placeholder="Search collections..."
                value={collectionSearch}
                onChange={(e) => setCollectionSearch(e.target.value)}
                disabled={collections.length === 0}
              />
            </div>
 
            <div className="collections-list">
              {collections.length === 0 ? (
                <p>No collections available</p>
              ) : (
                filteredCollections.map((coll, idx) => {
                  const name =
                    typeof coll === "string"
                      ? coll
                      : coll?.name || `Collection ${idx}`;
                  return (
                    <div key={name + idx} className="collection-item">
                      <label>
                        <input
                          type="checkbox"
                          checked={selectedCollections.includes(name)}
                          onChange={() => handleCollectionToggle(name)}
                        />
                        {name}
                      </label>
                    </div>
                  );
                })
              )}
            </div>
          </div>
 
          <p className="selection-hint">
            {selectedCollections.length === collections.length &&
            collections.length > 0
              ? "All collections selected"
              : `${selectedCollections.length} of ${collections.length} collections selected`}
          </p>
        </div>
      </div>
 
      {/* Migration Controls */}
      <div className="migration-controls">
        <button
          className="migrate-button"
          onClick={handleMigration}
          disabled={
            isMigrating ||
            !selectedDb ||
            !selectedBucket ||
            !selectedScope ||
            selectedTables.length === 0 ||
            selectedCollections.length === 0
          }
        >
          {isMigrating ? "Migrating..." : "Start Migration"}
        </button>
 
{progressMsg && (
  <div className="websocket-progress">
    <h3 style={{ textAlign: "center", marginBottom: "10px" }}>
      Migration Progress
    </h3>
 
    {!isMigrating && migrationResults.length > 0 && (
      <div className="migration-results">
        <ul>
          {migrationResults.map((res, idx) => (
            <li
              key={idx}
              style={{ color: res.success ? "green" : "red" }}
            >
              {res.success
                ? `Migrated table "${res.table}" to collection "${res.collection}"`
                : `Failed to migrate table "${res.table}" to collection "${res.collection}": ${
                    res.error || res.message
                  }`}
            </li>
          ))}
        </ul>
      </div>
    )}
 
    <div className="progress-bar-bg">
      <div
        className="progress-bar-fg"
        style={{
          width: `${Math.min(Number(progressMsg.progress ?? 0), 100).toFixed(2)}%`,
        }}
      />
    </div>
    <p style={{ textAlign: "center", fontWeight: "600" }}>
      {progressMsg.recordsProcessed ?? 0} /{" "}
      {progressMsg.totalRecords ?? 0} (
      {Math.min(Number(progressMsg.progress ?? 0), 100).toFixed(2)}%)
    </p>
 
    <div className="progress-stats">
      <div className="stat-card">
        <h4>Documents Transferred</h4>
        <p>{(progressMsg.documentsTransferred || progressMsg.recordsProcessed || 0).toLocaleString()}</p>
      </div>
      <div className="stat-card">
        <h4>Time Taken</h4>
        <p>
          {progressMsg.timeTaken != null
            ? (Number(progressMsg.timeTaken) / 1000).toFixed(2) + " sec"
            : "0.00 sec"}
        </p>
      </div>
      <div className="stat-card">
        <h4>Speed</h4>
        <p>
          {progressMsg.speed != null
            ? Number(progressMsg.speed).toFixed(2) + " docs/sec"
            : "0.00 docs/sec"}
        </p>
      </div>
    </div>
  </div>
)}
 
        {isMigrating && !progressMsg && (
          <div className="progress-container">
            <div className="progress-bar-background">
              <div
                className="progress-bar-fill"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p>{progress}% completed</p>
            <p>Documents Transferred: {docsTransferred}</p>
            <p>Time Taken: {timeTakenMs} ms</p>
            <p>Speed: {speed} docs/sec</p>
          </div>
        )}
      </div>
    </div>
  );
};
 
export default HiveMigrationAnalysis;