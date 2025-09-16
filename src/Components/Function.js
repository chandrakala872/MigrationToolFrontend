import React, { useEffect, useState, useCallback, useRef } from 'react';
import axios from 'axios';
import { useAuth0 } from '@auth0/auth0-react';
import './Function.css';
import FunctionProgressBar from './FunctionProgressbar';

const API_BASE = 'http://localhost:8080/api/transfer';

export default function UnifiedFunctionTransfer() {
  const { getAccessTokenSilently } = useAuth0();

  // Connection & selection state
  const [mongoDatabase, setMongoDatabase] = useState('');
  const [mongoDatabases, setMongoDatabases] = useState([]);
  const [mongoCollections, setMongoCollections] = useState([]);
  const [selectedCollection, setSelectedCollection] = useState('');

  const [couchbaseBucket, setCouchbaseBucket] = useState(
    () => sessionStorage.getItem('couchbaseBucket') || ''
  );
  const [couchbaseBuckets, setCouchbaseBuckets] = useState([]);
  const [couchbaseScope, setCouchbaseScope] = useState(
    () => sessionStorage.getItem('couchbaseScope') || ''
  );
  const [couchbaseScopes, setCouchbaseScopes] = useState([]);

  const [functions, setFunctions] = useState([]);
  const [selectedFunction, setSelectedFunction] = useState('');
  const [selectedFunctions, setSelectedFunctions] = useState([]);

  // UI feedback
  const [statusMessage, setStatusMessage] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);
  const [loading, setLoading] = useState({
    mongoDBs: false,
    mongoColls: false,
    mongoFuncs: false,
    cbBuckets: false,
    cbScopes: false,
    transferSingle: false,
    transferAll: false,
  });

  // Progress state
  const [showProgress, setShowProgress] = useState(false);
  const [transferStatus, setTransferStatus] = useState('idle'); // idle, in-progress, completed, error

  // Set up axios instance with auth header injection
  const axiosInstance = useCallback(async () => {
    const token = await getAccessTokenSilently();
    const instance = axios.create();
    instance.defaults.headers.common.Authorization = `Bearer ${token}`;
    return instance;
  }, [getAccessTokenSilently]);

  // Persist couchbase selections
  useEffect(() => {
    if (couchbaseBucket) sessionStorage.setItem('couchbaseBucket', couchbaseBucket);
  }, [couchbaseBucket]);

  useEffect(() => {
    if (couchbaseScope) sessionStorage.setItem('couchbaseScope', couchbaseScope);
  }, [couchbaseScope]);

  // Fetch MongoDB databases
  const fetchMongoDatabases = useCallback(async () => {
    setErrorMessage(null);
    setLoading((l) => ({ ...l, mongoDBs: true }));
    try {
      const ax = await axiosInstance();
      const resp = await ax.get(`${API_BASE}/databases`);
      if (Array.isArray(resp.data)) {
        setMongoDatabases(resp.data);
        
        // If current database no longer exists, clear it
        if (mongoDatabase && !resp.data.includes(mongoDatabase)) {
          setMongoDatabase('');
          setMongoCollections([]);
          setSelectedCollection('');
        }
      } else {
        setMongoDatabases([]);
        setMongoDatabase('');
        setMongoCollections([]);
        setSelectedCollection('');
      }
    } catch (err) {
      console.warn('Failed to fetch MongoDB databases', err);
      setErrorMessage('Failed to fetch MongoDB databases.');
      setMongoDatabases([]);
      setMongoDatabase('');
      setMongoCollections([]);
      setSelectedCollection('');
    } finally {
      setLoading((l) => ({ ...l, mongoDBs: false }));
    }
  }, [axiosInstance, mongoDatabase]);

  // Fetch MongoDB collections when database changes
  const fetchMongoCollections = useCallback(async () => {
    setErrorMessage(null);
    setLoading((l) => ({ ...l, mongoColls: true }));
    if (!mongoDatabase) {
      setMongoCollections([]);
      setSelectedCollection('');
      setLoading((l) => ({ ...l, mongoColls: false }));
      return;
    }
    try {
      const ax = await axiosInstance();
      const resp = await ax.get(
        `${API_BASE}/databases/${encodeURIComponent(mongoDatabase)}/collections`
      );
      if (Array.isArray(resp.data)) {
        setMongoCollections(resp.data);
        setSelectedCollection((prev) => (prev && resp.data.includes(prev) ? prev : resp.data[0] || ''));
      } else {
        setMongoCollections([]);
        setSelectedCollection('');
      }
    } catch (err) {
      console.warn('Failed to fetch MongoDB collections', err);
      setErrorMessage('Failed to fetch MongoDB collections.');
      setMongoCollections([]);
      setSelectedCollection('');
    } finally {
      setLoading((l) => ({ ...l, mongoColls: false }));
    }
  }, [mongoDatabase, axiosInstance]);

  // Fetch Couchbase buckets
  const fetchCouchbaseBuckets = useCallback(async () => {
    setErrorMessage(null);
    setLoading((l) => ({ ...l, cbBuckets: true }));
    try {
      const ax = await axiosInstance();
      const resp = await ax.get(`${API_BASE}/buckets`);
      const bucketList = Array.isArray(resp.data)
        ? resp.data
        : Array.isArray(resp.data?.buckets)
        ? resp.data.buckets
        : [];
      setCouchbaseBuckets(bucketList);
      
      // If current bucket no longer exists, clear it
      if (couchbaseBucket && !bucketList.includes(couchbaseBucket)) {
        setCouchbaseBucket('');
        setCouchbaseScopes([]);
        setCouchbaseScope('');
      } else if (!couchbaseBucket && bucketList.length) {
        setCouchbaseBucket(bucketList[0]);
      }
    } catch (err) {
      console.warn('Failed to fetch Couchbase buckets', err);
      setErrorMessage('Failed to fetch Couchbase buckets.');
      setCouchbaseBuckets([]);
      setCouchbaseBucket('');
      setCouchbaseScopes([]);
      setCouchbaseScope('');
    } finally {
      setLoading((l) => ({ ...l, cbBuckets: false }));
    }
  }, [axiosInstance, couchbaseBucket]);

  // Fetch Couchbase scopes
  const fetchCouchbaseScopes = useCallback(async () => {
    setErrorMessage(null);
    setLoading((l) => ({ ...l, cbScopes: true }));
    if (!couchbaseBucket) {
      setCouchbaseScopes([]);
      setCouchbaseScope('');
      setLoading((l) => ({ ...l, cbScopes: false }));
      return;
    }
    try {
      const ax = await axiosInstance();
      // Notify backend about bucket selection
      await ax.post(`${API_BASE}/select-bucket?bucketName=${encodeURIComponent(couchbaseBucket)}`, null);
      // Then fetch scopes / collections mapping
      const res = await ax.get(`${API_BASE}/couchbase-collections`, {
        params: { bucketName: couchbaseBucket },
      });
      if (res.data && typeof res.data === 'object') {
        const mapping = res.data;
        const scopeList = Object.keys(mapping);
        setCouchbaseScopes(scopeList);
        
        // If current scope no longer exists, clear it
        if (couchbaseScope && !scopeList.includes(couchbaseScope)) {
          setCouchbaseScope(scopeList[0] || '');
        } else if (!couchbaseScope && scopeList.length) {
          setCouchbaseScope(scopeList[0] || '');
        }
      } else {
        setCouchbaseScopes([]);
        setCouchbaseScope('');
      }
    } catch (err) {
      console.warn('Failed to fetch Couchbase scopes', err);
      setErrorMessage('Failed to fetch Couchbase scopes.');
      setCouchbaseScopes([]);
      setCouchbaseScope('');
    } finally {
      setLoading((l) => ({ ...l, cbScopes: false }));
    }
  }, [couchbaseBucket, couchbaseScope, axiosInstance]);

  // Fetch MongoDB functions when database changes - MAIN FUNCTION
  const fetchFunctions = useCallback(async () => {
    if (!mongoDatabase) {
      setFunctions([]);
      setSelectedFunction('');
      setSelectedFunctions([]);
      return;
    }
    
    try {
      const ax = await axiosInstance();
      const resp = await ax.get(
        `${API_BASE}/mongo-functions?database=${encodeURIComponent(mongoDatabase)}`
      );
      if (Array.isArray(resp.data)) {
        const funcNames = resp.data
          .map((fn) => fn.name || fn._id || '')
          .filter(Boolean);
        setFunctions(funcNames);
        
        // Preserve selected functions if they still exist
        setSelectedFunctions(prev => 
          prev.filter(fn => funcNames.includes(fn))
        );
        
        // Preserve or set selected function
        if (funcNames.includes(selectedFunction)) {
          // Keep current selection
        } else if (funcNames.length > 0) {
          setSelectedFunction(funcNames[0]);
        } else {
          setSelectedFunction('');
        }
      } else {
        setFunctions([]);
        setSelectedFunction('');
        setSelectedFunctions([]);
      }
    } catch (err) {
      console.warn('Failed to fetch functions', err);
    }
  }, [mongoDatabase, axiosInstance, selectedFunction]);

  // Auto-refresh for MongoDB databases (every 15 seconds)
  useEffect(() => {
    const intervalId = setInterval(() => {
      fetchMongoDatabases();
    }, 15000);
    
    return () => clearInterval(intervalId);
  }, [fetchMongoDatabases]);

  // Auto-refresh for MongoDB collections (every 15 seconds) when database is selected
  useEffect(() => {
    if (!mongoDatabase) return;
    
    const intervalId = setInterval(() => {
      fetchMongoCollections();
    }, 15000);
    
    return () => clearInterval(intervalId);
  }, [mongoDatabase, fetchMongoCollections]);

  // Auto-refresh for Couchbase buckets (every 15 seconds)
  useEffect(() => {
    const intervalId = setInterval(() => {
      fetchCouchbaseBuckets();
    }, 15000);
    
    return () => clearInterval(intervalId);
  }, [fetchCouchbaseBuckets]);

  // Auto-refresh for Couchbase scopes (every 15 seconds) when bucket is selected
  useEffect(() => {
    if (!couchbaseBucket) return;
    
    const intervalId = setInterval(() => {
      fetchCouchbaseScopes();
    }, 15000);
    
    return () => clearInterval(intervalId);
  }, [couchbaseBucket, fetchCouchbaseScopes]);

  // Auto-refresh timer for functions (every 10 seconds) - SILENT BACKGROUND REFRESH
  useEffect(() => {
    if (!mongoDatabase) return;
    
    const intervalId = setInterval(() => {
      fetchFunctions();
    }, 10000);
    
    return () => clearInterval(intervalId);
  }, [mongoDatabase, fetchFunctions]);

  // Initial load
  useEffect(() => {
    fetchMongoDatabases();
    fetchCouchbaseBuckets();
  }, [fetchMongoDatabases, fetchCouchbaseBuckets]);

  // Fetch collections when database changes
  useEffect(() => {
    fetchMongoCollections();
  }, [mongoDatabase, fetchMongoCollections]);

  // Fetch scopes when bucket changes
  useEffect(() => {
    fetchCouchbaseScopes();
  }, [couchbaseBucket, fetchCouchbaseScopes]);

  // Fetch functions when database changes
  useEffect(() => {
    setErrorMessage(null);
    setLoading((l) => ({ ...l, mongoFuncs: true }));
    
    const fetchFunctionsWithLoading = async () => {
      await fetchFunctions();
      setLoading((l) => ({ ...l, mongoFuncs: false }));
    };
    
    fetchFunctionsWithLoading();
  }, [mongoDatabase, fetchFunctions]);

  const toggleFunctionSelection = (fnName) => {
    setSelectedFunctions((prev) =>
      prev.includes(fnName) ? prev.filter((f) => f !== fnName) : [...prev, fnName]
    );
  };

  const handleTransferAll = async () => {
    setStatusMessage(null);
    setErrorMessage(null);
    setTransferStatus('in-progress');
    setShowProgress(true);
    
    if (!mongoDatabase || !couchbaseBucket) {
      setErrorMessage('MongoDB database and Couchbase bucket are required.');
      setTransferStatus('error');
      return;
    }
    if (selectedFunctions.length === 0) {
      setErrorMessage('Please select at least one function to transfer.');
      setTransferStatus('error');
      return;
    }
    try {
      setLoading((l) => ({ ...l, transferAll: true }));
      setStatusMessage('Transferring all selected functions...');
      const ax = await axiosInstance();
      const payload = {
        mongoDatabase,
        couchbaseBucket,
        couchbaseScope: couchbaseScope || null,
        functionNames: selectedFunctions,
      };
      const resp = await ax.post(`${API_BASE}/transfer-functions`, payload);
      setStatusMessage(resp.data || 'All functions transferred successfully.');
      setTransferStatus('completed');
      
      // Hide progress bar after a delay
      setTimeout(() => {
        setShowProgress(false);
      }, 3000);
    } catch (err) {
      console.warn('Transfer all failed', err);
      setErrorMessage(
        (err?.response?.data?.message || err?.message) || 'Transfer failed'
      );
      setTransferStatus('error');
      setShowProgress(false);
    } finally {
      setLoading((l) => ({ ...l, transferAll: false }));
    }
  };

  const handleTransferSingle = async () => {
    setStatusMessage(null);
    setErrorMessage(null);
    setTransferStatus('in-progress');
    setShowProgress(true);
    
    const cleanedFunction = (selectedFunction || '').trim();
    if (!mongoDatabase || !cleanedFunction || !couchbaseBucket) {
      setErrorMessage('MongoDB database, function, and Couchbase bucket are required.');
      setTransferStatus('error');
      return;
    }
    try {
      setLoading((l) => ({ ...l, transferSingle: true }));
      setStatusMessage('Transferring single function...');
      const ax = await axiosInstance();
      const payload = {
        mongoDatabase,
        functionName: cleanedFunction,
        couchbaseScope: couchbaseScope || null,
      };
      const resp = await ax.post(`${API_BASE}/transfer-function`, payload);
      setStatusMessage(resp.data || 'Function transferred successfully.');
      setTransferStatus('completed');
      
      // Hide progress bar after a delay
      setTimeout(() => {
        setShowProgress(false);
      }, 3000);
    } catch (err) {
      console.warn('Transfer single failed', err);
      setErrorMessage(
        (err?.response?.data?.message || err?.message) || 'Transfer failed'
      );
      setTransferStatus('error');
      setShowProgress(false);
    } finally {
      setLoading((l) => ({ ...l, transferSingle: false }));
    }
  };

  return (
    <div className="function-transfer-container">
      <div className="database-panels-container">
        {/* MongoDB Panel */}
        <div className="database-panel mongo-panel">
          <div className="panel-header">
            <h3>MongoDB Source</h3>
          </div>

          <div className="form-group">
            <label>Database</label>
            <div className="select-row">
              <select
                value={mongoDatabase}
                onChange={(e) => setMongoDatabase(e.target.value)}
                disabled={loading.mongoDBs}
              >
                <option value="">-- Select database --</option>
                {mongoDatabases.map((db) => (
                  <option key={db} value={db}>
                    {db}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Collection</label>
            <select
              value={selectedCollection}
              onChange={(e) => setSelectedCollection(e.target.value)}
              disabled={mongoCollections.length === 0 || loading.mongoColls}
            >
              <option value="">-- Select collection --</option>
              {mongoCollections.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Couchbase Panel */}
        <div className="database-panel couchbase-panel">
          <div className="panel-header">
            <h3>Couchbase Target</h3>
          </div>

          <div className="form-group">
            <label>Bucket</label>
            <div className="select-row">
              <select
                value={couchbaseBucket}
                onChange={(e) => setCouchbaseBucket(e.target.value)}
                disabled={loading.cbBuckets}
              >
                <option value="">-- Select bucket --</option>
                {couchbaseBuckets.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Scope</label>
            <select
              value={couchbaseScope}
              onChange={(e) => setCouchbaseScope(e.target.value)}
              disabled={couchbaseScopes.length === 0 || loading.cbScopes}
            >
              <option value="">-- Select scope --</option>
              {couchbaseScopes.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Functions Section */}
      <div className="functions-section">
        <div className="functions-list-container">
          <h3>Available Functions</h3>
          <div className="functions-list">
            {functions.length === 0 ? (
              <div className="no-functions">No functions found</div>
            ) : (
              <>
                <div className="select-all-functions">
                  <label>
                    <input
                      type="checkbox"
                      checked={selectedFunctions.length === functions.length}
                      onChange={() => {
                        if (selectedFunctions.length === functions.length) {
                          setSelectedFunctions([]);
                        } else {
                          setSelectedFunctions([...functions]);
                        }
                      }}
                    />
                    All Functions
                  </label>
                </div>
                {functions.map((fnName) => (
                  <div key={fnName} className="function-item">
                    <label>
                      <input
                        type="checkbox"
                        checked={selectedFunctions.includes(fnName)}
                        onChange={() => toggleFunctionSelection(fnName)}
                      />
                      {fnName}
                    </label>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>

        <div className="transfer-actions">
          <div className="single-transfer">
            <label>Transfer Single Function</label>
            <div className="single-transfer-row">
              <select
                value={selectedFunction}
                onChange={(e) => setSelectedFunction(e.target.value)}
                disabled={functions.length === 0}
              >
                <option value="">-- Select function --</option>
                {functions.map((fn) => (
                  <option key={fn} value={fn}>
                    {fn}
                  </option>
                ))}
              </select>
              <button
                className="transfer-button secondary"
                onClick={handleTransferSingle}
                disabled={
                  !mongoDatabase || !selectedFunction || !couchbaseBucket || loading.transferSingle
                }
              >
                {loading.transferSingle ? 'Transferring...' : 'Transfer Single'}
              </button>
            </div>
          </div>

          <div className="bulk-transfer">
            <button
              className="transfer-button primary"
              onClick={handleTransferAll}
              disabled={
                !mongoDatabase ||
                !couchbaseBucket ||
                selectedFunctions.length === 0 ||
                loading.transferAll
              }
            >
              {loading.transferAll
                ? `Transferring (${selectedFunctions.length})...`
                : `Transfer All Selected (${selectedFunctions.length})`}
            </button>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      {showProgress && <FunctionProgressBar />}

      {/* Status Messages */}
      <div className="status-messages">
        {statusMessage && <div className="status-message success">{statusMessage}</div>}
        {errorMessage && <div className="status-message error">{errorMessage}</div>}
      </div>
    </div>
  );
}






