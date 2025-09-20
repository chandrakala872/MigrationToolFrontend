
import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import "../Collection.css";
import GemfireProgress from "./GemfireProgress";
 
const COUCHBASE_API_BASE = "http://localhost:8080/api/geode/couchbase";
 
const GemfireMapping = () => {
  const [region, setRegion] = useState("");
 
  const [buckets, setBuckets] = useState([]);
  const [selectedBucket, setSelectedBucket] = useState("");
  const [scopes, setScopes] = useState([]);
  const [selectedScope, setSelectedScope] = useState("");
 
  const [migrationResults, setMigrationResults] = useState([]);
  const [isMigrating, setIsMigrating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [docsTransferred, setDocsTransferred] = useState(0);
  const [timeTakenMs, setTimeTakenMs] = useState(0);
  const migrationStartTimeRef = useRef(null);
 
  const [showProgress, setShowProgress] = useState(false);
  const [migrationId, setMigrationId] = useState(null);
 
  // Fetch buckets
  useEffect(() => {
    axios
      .get(`${COUCHBASE_API_BASE}/buckets`)
      .then((res) => setBuckets(res.data || []))
      .catch((err) => console.error("Failed to fetch Couchbase buckets:", err));
  }, []);
 
  // Fetch scopes
  useEffect(() => {
    if (!selectedBucket) {
      setScopes([]);
      setSelectedScope("");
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
      })
      .catch((err) => {
        console.error("Failed to fetch scopes:", err.response?.data || err.message);
        setScopes([]);
        setSelectedScope("");
      });
  }, [selectedBucket]);
 
  const handleScopeChange = (scopeName) => {
    setSelectedScope(scopeName);
  };
 
  const handleMigration = async () => {
    if (!region) {
      setMigrationResults([{ success: false, message: "Please enter a Gemfire region." }]);
      return;
    }
 
    // Start migration
    setProgress(0);
    setDocsTransferred(0);
    setTimeTakenMs(0);
    setShowProgress(true);
    setIsMigrating(true);
    setMigrationResults([]);
    migrationStartTimeRef.current = Date.now();
 
    const newMigrationId = `gemfire-${Date.now()}`;
    setMigrationId(newMigrationId);
 
    const results = [];
 
    try {
      const migrationRequest = {
        regionName: [region],
        bucketName: selectedBucket,
        scopeName: selectedScope,
        collectionName: "default_collection", // still required by backend
      };
 
      const res = await axios.post(
        "http://localhost:8080/api/geode/migrate",
        migrationRequest,
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );
 
      results.push({
        success: true,
        collection: "default_collection",
        data: res.data,
      });
    } catch (error) {
      results.push({
        success: false,
        collection: "default_collection",
        error: error.response?.data?.message || error.message || "Migration failed.",
      });
    }
 
    const elapsed = Date.now() - migrationStartTimeRef.current;
    setTimeTakenMs(elapsed);
    setMigrationResults(results);
    setIsMigrating(false);
  };
 
  const handleMigrationEnd = (status) => {
    console.log("Migration ended with status:", status);
  };
 
  return (
    <div className="migration-container">
      <div className="database-panels">
        {/* Gemfire Source Panel */}
        <div className="database-panel mongo-panel">
          <div className="panel-header">
            <h2>Source: Gemfire</h2>
          </div>
          <div className="form-group">
            <label>Region</label>
            <input
              type="text"
              placeholder="Enter Gemfire Region"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
            />
          </div>
        </div>
 
        {/* Couchbase Target Panel */}
        <div className="database-panel couchbase-panel">
          <div className="panel-header">
            <h2>Target: Couchbase</h2>
          </div>
          <div className="form-group">
            <label>Bucket</label>
            <select
              value={selectedBucket}
              onChange={(e) => setSelectedBucket(e.target.value)}
            >
              <option value="" disabled>Select a bucket</option>
              {buckets.map((bucket) => (
                <option key={bucket} value={bucket}>{bucket}</option>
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
              <option value="" disabled>Select a scope</option>
              {scopes.map((scope) => (
                <option key={scope} value={scope}>{scope}</option>
              ))}
            </select>
          </div>
        </div>
      </div>
 
      {/* Migration Controls */}
      <div className="migration-controls">
        <button
          className="migrate-button"
          onClick={handleMigration}
          disabled={isMigrating || !region || !selectedBucket || !selectedScope}
        >
          {isMigrating ? "Migrating..." : "Start Migration"}
        </button>
 
        {/* Progress Component */}
        {showProgress && (
          <GemfireProgress
            showProgress={showProgress}
            migrationStarted={isMigrating}
            migrationId={migrationId}
            region={region}
            bucket={selectedBucket}
            scope={selectedScope}
            collection={"default_collection"}
            onMigrationEnd={handleMigrationEnd}
          />
        )}
 
        {/* Migration Results */}
        {migrationResults.length > 0 && (
          <div className="migration-results">
            <h3>Migration Results</h3>
            <ul>
              {migrationResults.map((res, idx) => (
                <li key={idx} style={{ color: res.success ? "green" : "red" }}>
                  {res.success
                    ? `Migrated to collection "${res.collection}"`
                    : `Failed: ${res.error || res.message}`}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};
 
export default GemfireMapping;