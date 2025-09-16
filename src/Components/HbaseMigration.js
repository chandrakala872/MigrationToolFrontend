// // it is working properly


// import React, { useState, useEffect } from 'react';
// import HBaseProgressbar from './HBaseProgressbar';
// import './HBaseMigration.css';

// const HBaseMigration = ({ onSettingsChange, onTableSelect, selectedTable }) => {
//   // State for HBase data
//   const [namespaces, setNamespaces] = useState([]);
//   const [tables, setTables] = useState([]);
//   const [selectedNamespace, setSelectedNamespace] = useState('');
  
//   // State for Couchbase data
//   const [buckets, setBuckets] = useState([]);
//   const [scopes, setScopes] = useState([]);
//   const [collections, setCollections] = useState([]);
//   const [selectedBucket, setSelectedBucket] = useState('');
//   const [selectedScope, setSelectedScope] = useState('');
//   const [selectedCollection, setSelectedCollection] = useState('');
  
//   // State for migration
//   const [isLoading, setIsLoading] = useState(false);
//   const [isMigrating, setIsMigrating] = useState(false);
//   const [migrationStatus, setMigrationStatus] = useState('');
//   const [error, setError] = useState('');
  
//   // State for progress tracking
//   const [showProgressBar, setShowProgressBar] = useState(false);
//   const [migrationId, setMigrationId] = useState(null);

//   // Fetch HBase namespaces
//   const fetchNamespaces = async () => {
//     setIsLoading(true);
//     try {
//       const response = await fetch('http://localhost:8080/api/migration/hbase/namespaces', {
//         method: 'GET',
//         headers: {
//           'Accept': 'application/json',
//         },
//       });
      
//       if (!response.ok) {
//         throw new Error(`HTTP error! status: ${response.status}`);
//       }
      
//       const data = await response.json();
//       setNamespaces(data);
//     } catch (err) {
//       setError('Failed to fetch namespaces');
//       console.error('Fetch error:', err);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   // Fetch HBase tables
//   const fetchTables = async () => {
//     if (!selectedNamespace) return;
    
//     setIsLoading(true);
//     try {
//       const response = await fetch(`http://localhost:8080/api/migration/hbase/tables?namespace=${selectedNamespace}`, {
//         method: 'GET',
//         headers: {
//           'Accept': 'application/json',
//         },
//       });
      
//       if (!response.ok) {
//         throw new Error(`HTTP error! status: ${response.status}`);
//       }
      
//       const data = await response.json();
//       setTables(data);
//     } catch (err) {
//       setError('Failed to fetch tables');
//       console.error('Fetch error:', err);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   // Fetch Couchbase buckets
//   const fetchBuckets = async () => {
//     setIsLoading(true);
//     try {
//       const response = await fetch('http://localhost:8080/api/couchbase/buckets', {
//         method: 'GET',
//         headers: {
//           'Accept': 'application/json',
//         },
//       });
      
//       if (!response.ok) {
//         throw new Error(`HTTP error! status: ${response.status}`);
//       }
      
//       const data = await response.json();
//       setBuckets(data);
//     } catch (err) {
//       setError('Failed to fetch buckets');
//       console.error('Fetch error:', err);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   // Fetch Couchbase scopes
//   const fetchScopes = async () => {
//     if (!selectedBucket) return;
    
//     setIsLoading(true);
//     try {
//       const response = await fetch(`http://localhost:8080/api/migration/couchbase/scopes/${selectedBucket}`, {
//         method: 'GET',
//         headers: {
//           'Accept': 'application/json',
//         },
//       });
      
//       if (!response.ok) {
//         throw new Error(`HTTP error! status: ${response.status}`);
//       }
      
//       const data = await response.json();
//       setScopes(data);
//       setSelectedScope('');
//       setCollections([]);
//       setSelectedCollection('');
//     } catch (err) {
//       setError('Failed to fetch scopes');
//       console.error('Fetch error:', err);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   // Fetch Couchbase collections
//   const fetchCollections = async () => {
//     if (!selectedBucket || !selectedScope) return;
    
//     setIsLoading(true);
//     try {
//       const response = await fetch(`http://localhost:8080/api/migration/couchbase/scopes/${selectedBucket}/collections/${selectedScope}`, {
//         method: 'GET',
//         headers: {
//           'Accept': 'application/json',
//         },
//       });
      
//       if (!response.ok) {
//         throw new Error(`HTTP error! status: ${response.status}`);
//       }
      
//       const data = await response.json();
//       setCollections(data);
//       setSelectedCollection('');
//     } catch (err) {
//       setError('Failed to fetch collections');
//       console.error('Fetch error:', err);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   // Start Migration process with proper error handling
//   const startMigration = async () => {
//     if (!selectedNamespace || !selectedTable || !selectedBucket || !selectedScope || !selectedCollection) {
//       setError('Please select all required fields before starting migration');
//       return;
//     }

//     setIsMigrating(true);
//     setError('');
//     setMigrationStatus('Starting migration process...');
    
//     // Show the progress bar and generate migration ID
//     setShowProgressBar(true);
//     setMigrationId(Date.now()); // Unique ID for this migration

//     try {
//       const tableName = selectedTable.includes(':') 
//         ? selectedTable.split(':')[1] 
//         : selectedTable;

//       const migrationData = {
//         hbaseNamespace: selectedNamespace,
//         hbaseTable: tableName,
//         couchbaseBucket: selectedBucket,
//         couchbaseScope: selectedScope,
//         couchbaseCollection: selectedCollection,
//         migrationId: Date.now() // Send migration ID to backend
//       };

//       console.log('Sending migration payload:', JSON.stringify(migrationData, null, 2));
//       setMigrationStatus('Sending migration request to server...');

//       const response = await fetch('http://localhost:8080/api/migration/migrate', {
//         method: 'POST',
//         headers: { 
//           'Content-Type': 'application/json',
//           'Accept': 'application/json'
//         },
//         body: JSON.stringify(migrationData)
//       });
      
//       const responseClone = response.clone();
      
//       if (!response.ok) {
//         let errorDetails = `Server returned HTTP ${response.status} ${response.statusText}`;
        
//         try {
//           const serverError = await responseClone.json();
//           console.error('Server error response (JSON):', serverError);
//           errorDetails = serverError.message || serverError.error || JSON.stringify(serverError);
//         } catch (jsonError) {
//           try {
//             const errorText = await responseClone.text();
//             console.error('Server error response (text):', errorText);
//             if (errorText && errorText.trim() !== '') {
//               errorDetails = errorText;
//             }
//           } catch (textError) {
//             console.error('Could not parse error response:', textError);
//           }
//         }
        
//         throw new Error(errorDetails);
//       }
      
//       const result = await response.json();
//       console.log('Migration successful! Result:', result);
      
//       setMigrationStatus('Migration completed successfully!');
      
//       if (onSettingsChange) {
//         onSettingsChange({
//           ...migrationData,
//           migrationStatus: 'completed',
//           result: result
//         });
//       }
      
//     } catch (err) {
//       let errorMsg = 'Migration failed: ';
      
//       if (err.name === 'TypeError' && err.message.includes('Failed to fetch')) {
//         errorMsg += 'Cannot connect to server. Please make sure the backend is running.';
//       } else if (err.message.includes('NetworkError')) {
//         errorMsg += 'Network error. Please check your connection.';
//       } else {
//         errorMsg += err.message;
//       }
      
//       setError(errorMsg);
//       setMigrationStatus('Migration failed');
//       console.error('Migration error details:', err);
      
//       // Hide the progress bar on error
//       setShowProgressBar(false);
      
//       if (onSettingsChange) {
//         onSettingsChange({
//           hbaseNamespace: selectedNamespace,
//           hbaseTable: selectedTable,
//           couchbaseBucket: selectedBucket,
//           couchbaseScope: selectedScope,
//           couchbaseCollection: selectedCollection,
//           migrationStatus: 'failed',
//           error: err.message
//         });
//       }
//     } finally {
//       setIsMigrating(false);
//     }
//   };

//   // Callback from progress bar when migration ends
//   const handleMigrationEnd = (status) => {
//     console.log('Migration ended with status:', status);
//     setShowProgressBar(false);
//     if (status === 'COMPLETED') {
//       setMigrationStatus('Migration completed successfully!');
//     } else if (status === 'ERROR') {
//       setMigrationStatus('Migration failed');
//       setError('Migration ended with error status.');
//     }
//   };

//   // Update parent component with settings
//   const updateMigrationSettings = () => {
//     if (selectedNamespace && selectedTable && selectedBucket && selectedScope && selectedCollection) {
//       const settings = {
//         hbaseNamespace: selectedNamespace,
//         hbaseTable: selectedTable,
//         couchbaseBucket: selectedBucket,
//         couchbaseScope: selectedScope,
//         couchbaseCollection: selectedCollection
//       };
      
//       if (onSettingsChange) {
//         onSettingsChange(settings);
//       }
//     }
//   };

//   // Load initial data
//   useEffect(() => {
//     fetchNamespaces();
//     fetchBuckets();
//   }, []);

//   // Fetch tables when namespace changes
//   useEffect(() => {
//     if (selectedNamespace) {
//       fetchTables();
//     }
//   }, [selectedNamespace]);

//   // Fetch scopes when bucket changes
//   useEffect(() => {
//     if (selectedBucket) {
//       fetchScopes();
//     }
//   }, [selectedBucket]);

//   // Fetch collections when scope changes
//   useEffect(() => {
//     if (selectedScope) {
//       fetchCollections();
//     }
//   }, [selectedScope]);

//   // Update settings when any selection changes
//   useEffect(() => {
//     updateMigrationSettings();
//   }, [selectedNamespace, selectedTable, selectedBucket, selectedScope, selectedCollection]);

//   // Handle namespace selection
//   const handleNamespaceChange = (e) => {
//     setSelectedNamespace(e.target.value);
//     // Clear table selection when namespace changes
//     if (onTableSelect) {
//       onTableSelect('');
//     }
//   };

//   // Handle table selection
//   const handleTableChange = (e) => {
//     const table = e.target.value;
//     if (onTableSelect) {
//       onTableSelect(table);
//     }
//   };

//   // Clear error message
//   const clearError = () => {
//     setError('');
//     setMigrationStatus('');
//   };

//   return (
//     <div className="migration-container">
//       <h2>Migration Configuration</h2>
      
//       {error && (
//         <div className="error-message">
//           {error}
//           <button onClick={clearError} className="clear-error-btn">
//             Dismiss
//           </button>
//         </div>
//       )}
      
//       {migrationStatus && !error && (
//         <div className={`migration-status ${migrationStatus.includes('failed') ? 'error' : 'success'}`}>
//           {migrationStatus}
//         </div>
//       )}
      
//       {isLoading && <div className="loading">Loading data...</div>}
      
//       <div className="migration-panels">
//         {/* Source: HBase Panel */}
//         <div className="panel source-panel">
//           <h3>Source: HBase</h3>
          
//           <div className="form-group">
//             <label htmlFor="namespace">Namespace:</label>
//             <select 
//               id="namespace"
//               value={selectedNamespace} 
//               onChange={handleNamespaceChange}
//               disabled={isLoading}
//             >
//               <option value="">Select Namespace</option>
//               {namespaces.map((ns) => (
//                 <option key={ns} value={ns}>{ns}</option>
//               ))}
//             </select>
//           </div>
          
//           <div className="form-group">
//             <label htmlFor="table">Table:</label>
//             <select 
//               id="table"
//               value={selectedTable} 
//               onChange={handleTableChange}
//               disabled={isLoading || !selectedNamespace}
//             >
//               <option value="">Select Table</option>
//               {tables.map((table) => (
//                 <option key={table} value={table}>{table}</option>
//               ))}
//             </select>
//           </div>
//         </div>
        
//         {/* Target: Couchbase Panel */}
//         <div className="panel target-panel">
//           <h3>Target: Couchbase</h3>
          
//           <div className="form-group">
//             <label htmlFor="bucket">Bucket:</label>
//             <select 
//               id="bucket"
//               value={selectedBucket} 
//               onChange={(e) => setSelectedBucket(e.target.value)}
//               disabled={isLoading}
//             >
//               <option value="">Select Bucket</option>
//               {buckets.map((bucket) => (
//                 <option key={bucket} value={bucket}>{bucket}</option>
//               ))}
//             </select>
//           </div>
          
//           <div className="form-group">
//             <label htmlFor="scope">Scope:</label>
//             <select 
//               id="scope"
//               value={selectedScope} 
//               onChange={(e) => setSelectedScope(e.target.value)}
//               disabled={isLoading || !selectedBucket}
//             >
//               <option value="">Select Scope</option>
//               {scopes.map((scope) => (
//                 <option key={scope} value={scope}>{scope}</option>
//               ))}
//             </select>
//           </div>
          
//           <div className="form-group">
//             <label htmlFor="collection">Collection:</label>
//             <select 
//               id="collection"
//               value={selectedCollection} 
//               onChange={(e) => setSelectedCollection(e.target.value)}
//               disabled={isLoading || !selectedScope}
//             >
//               <option value="">Select Collection</option>
//               {collections.map((collection) => (
//                 <option key={collection} value={collection}>{collection}</option>
//               ))}
//             </select>
//           </div>
//         </div>
//       </div>
      
//       {/* Start Migration Button */}
//       <div className="migration-controls">
//         <button 
//           onClick={startMigration} 
//           disabled={isMigrating || !selectedNamespace || !selectedTable || !selectedBucket || !selectedScope || !selectedCollection}
//           className="migration-button"
//         >
//           {isMigrating ? 'Migrating...' : 'Start Migration'}
//         </button>
//       </div>
      
//       {/* Progress Bar - Always render but let it handle its own visibility */}
//       <HBaseProgressbar 
//         showProgress={showProgressBar}
//         migrationStarted={isMigrating}
//         migrationId={migrationId}
//         namespace={selectedNamespace}
//         table={selectedTable}
//         bucket={selectedBucket}
//         scope={selectedScope}
//         collection={selectedCollection}
//         onMigrationEnd={handleMigrationEnd}
//       />
//     </div>
//   );
// };

// export default HBaseMigration;



import React, { useState, useEffect, useRef } from 'react';
import HBaseProgressbar from './HBaseProgressbar';
import './HBaseMigration.css';

const HBaseMigration = ({ onSettingsChange, onTableSelect, selectedTable }) => {
  // State for HBase data
  const [namespaces, setNamespaces] = useState([]);
  const [tables, setTables] = useState([]);
  const [selectedNamespace, setSelectedNamespace] = useState('');
  
  // State for Couchbase data
  const [buckets, setBuckets] = useState([]);
  const [scopes, setScopes] = useState([]);
  const [collections, setCollections] = useState([]);
  const [selectedBucket, setSelectedBucket] = useState('');
  const [selectedScope, setSelectedScope] = useState('');
  const [selectedCollection, setSelectedCollection] = useState('');
  
  // State for migration
  const [isLoading, setIsLoading] = useState(false);
  const [isMigrating, setIsMigrating] = useState(false);
  const [migrationStatus, setMigrationStatus] = useState('');
  const [error, setError] = useState('');
  
  // State for progress tracking
  const [showProgressBar, setShowProgressBar] = useState(false);
  const [migrationId, setMigrationId] = useState(null);

  // Refs to preserve selections during refresh
  const selectedNamespaceRef = useRef(selectedNamespace);
  const selectedTableRef = useRef(selectedTable);
  const selectedBucketRef = useRef(selectedBucket);
  const selectedScopeRef = useRef(selectedScope);
  const selectedCollectionRef = useRef(selectedCollection);

  // Update refs when selections change
  useEffect(() => {
    selectedNamespaceRef.current = selectedNamespace;
  }, [selectedNamespace]);

  useEffect(() => {
    selectedTableRef.current = selectedTable;
  }, [selectedTable]);

  useEffect(() => {
    selectedBucketRef.current = selectedBucket;
  }, [selectedBucket]);

  useEffect(() => {
    selectedScopeRef.current = selectedScope;
  }, [selectedScope]);

  useEffect(() => {
    selectedCollectionRef.current = selectedCollection;
  }, [selectedCollection]);

  // Fetch HBase namespaces
  const fetchNamespaces = async () => {
    try {
      const response = await fetch('http://localhost:8080/api/migration/hbase/namespaces', {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      setNamespaces(data);
      
      // Restore previous selection if it still exists
      if (selectedNamespaceRef.current && data.includes(selectedNamespaceRef.current)) {
        setSelectedNamespace(selectedNamespaceRef.current);
      }
    } catch (err) {
      console.error('Fetch error:', err);
    }
  };

  // Fetch HBase tables
  const fetchTables = async () => {
    if (!selectedNamespaceRef.current) return;
    
    try {
      const response = await fetch(`http://localhost:8080/api/migration/hbase/tables?namespace=${selectedNamespaceRef.current}`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      setTables(data);
      
      // Restore previous selection if it still exists
      if (selectedTableRef.current && data.includes(selectedTableRef.current)) {
        if (onTableSelect) {
          onTableSelect(selectedTableRef.current);
        }
      }
    } catch (err) {
      console.error('Fetch error:', err);
    }
  };

  // Fetch Couchbase buckets
  const fetchBuckets = async () => {
    try {
      const response = await fetch('http://localhost:8080/api/couchbase/buckets', {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      setBuckets(data);
      
      // Restore previous selection if it still exists
      if (selectedBucketRef.current && data.includes(selectedBucketRef.current)) {
        setSelectedBucket(selectedBucketRef.current);
      }
    } catch (err) {
      console.error('Fetch error:', err);
    }
  };

  // Fetch Couchbase scopes
  const fetchScopes = async () => {
    if (!selectedBucketRef.current) return;
    
    try {
      const response = await fetch(`http://localhost:8080/api/migration/couchbase/scopes/${selectedBucketRef.current}`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      setScopes(data);
      
      // Restore previous selection if it still exists
      if (selectedScopeRef.current && data.includes(selectedScopeRef.current)) {
        setSelectedScope(selectedScopeRef.current);
      } else {
        setSelectedScope('');
        setCollections([]);
        setSelectedCollection('');
      }
    } catch (err) {
      console.error('Fetch error:', err);
    }
  };

  // Fetch Couchbase collections
  const fetchCollections = async () => {
    if (!selectedBucketRef.current || !selectedScopeRef.current) return;
    
    try {
      const response = await fetch(`http://localhost:8080/api/migration/couchbase/scopes/${selectedBucketRef.current}/collections/${selectedScopeRef.current}`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      setCollections(data);
      
      // Restore previous selection if it still exists
      if (selectedCollectionRef.current && data.includes(selectedCollectionRef.current)) {
        setSelectedCollection(selectedCollectionRef.current);
      } else {
        setSelectedCollection('');
      }
    } catch (err) {
      console.error('Fetch error:', err);
    }
  };

  // Auto-refresh function
  const refreshAllData = () => {
    // Refresh namespaces and buckets (top-level data)
    fetchNamespaces();
    fetchBuckets();
    
    // Refresh tables if a namespace is selected
    if (selectedNamespaceRef.current) {
      fetchTables();
    }
    
    // Refresh scopes if a bucket is selected
    if (selectedBucketRef.current) {
      fetchScopes();
    }
    
    // Refresh collections if a scope is selected
    if (selectedBucketRef.current && selectedScopeRef.current) {
      fetchCollections();
    }
  };

  // Setup auto-refresh timer (every 5 seconds)
  useEffect(() => {
    const intervalId = setInterval(refreshAllData, 5000);
    
    // Initial data load
    refreshAllData();
    
    // Cleanup on unmount
    return () => {
      clearInterval(intervalId);
    };
  }, []);

  // Start Migration process with proper error handling
  const startMigration = async () => {
    if (!selectedNamespace || !selectedTable || !selectedBucket || !selectedScope || !selectedCollection) {
      setError('Please select all required fields before starting migration');
      return;
    }

    setIsMigrating(true);
    setError('');
    setMigrationStatus('Starting migration process...');
    
    // Show the progress bar and generate migration ID
    setShowProgressBar(true);
    setMigrationId(Date.now()); // Unique ID for this migration

    try {
      const tableName = selectedTable.includes(':') 
        ? selectedTable.split(':')[1] 
        : selectedTable;

      const migrationData = {
        hbaseNamespace: selectedNamespace,
        hbaseTable: tableName,
        couchbaseBucket: selectedBucket,
        couchbaseScope: selectedScope,
        couchbaseCollection: selectedCollection,
        migrationId: Date.now() // Send migration ID to backend
      };

      console.log('Sending migration payload:', JSON.stringify(migrationData, null, 2));
      setMigrationStatus('Sending migration request to server...');

      const response = await fetch('http://localhost:8080/api/migration/migrate', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(migrationData)
      });
      
      const responseClone = response.clone();
      
      if (!response.ok) {
        let errorDetails = `Server returned HTTP ${response.status} ${response.statusText}`;
        
        try {
          const serverError = await responseClone.json();
          console.error('Server error response (JSON):', serverError);
          errorDetails = serverError.message || serverError.error || JSON.stringify(serverError);
        } catch (jsonError) {
          try {
            const errorText = await responseClone.text();
            console.error('Server error response (text):', errorText);
            if (errorText && errorText.trim() !== '') {
              errorDetails = errorText;
            }
          } catch (textError) {
            console.error('Could not parse error response:', textError);
          }
        }
        
        throw new Error(errorDetails);
      }
      
      const result = await response.json();
      console.log('Migration successful! Result:', result);
      
      setMigrationStatus('Migration completed successfully!');
      
      if (onSettingsChange) {
        onSettingsChange({
          ...migrationData,
          migrationStatus: 'completed',
          result: result
        });
      }
      
    } catch (err) {
      let errorMsg = 'Migration failed: ';
      
      if (err.name === 'TypeError' && err.message.includes('Failed to fetch')) {
        errorMsg += 'Cannot connect to server. Please make sure the backend is running.';
      } else if (err.message.includes('NetworkError')) {
        errorMsg += 'Network error. Please check your connection.';
      } else {
        errorMsg += err.message;
      }
      
      setError(errorMsg);
      setMigrationStatus('Migration failed');
      console.error('Migration error details:', err);
      
      // Hide the progress bar on error
      setShowProgressBar(false);
      
      if (onSettingsChange) {
        onSettingsChange({
          hbaseNamespace: selectedNamespace,
          hbaseTable: selectedTable,
          couchbaseBucket: selectedBucket,
          couchbaseScope: selectedScope,
          couchbaseCollection: selectedCollection,
          migrationStatus: 'failed',
          error: err.message
        });
      }
    } finally {
      setIsMigrating(false);
    }
  };

  // Callback from progress bar when migration ends
  const handleMigrationEnd = (status) => {
    console.log('Migration ended with status:', status);
    setShowProgressBar(false);
    if (status === 'COMPLETED') {
      setMigrationStatus('Migration completed successfully!');
    } else if (status === 'ERROR') {
      setMigrationStatus('Migration failed');
      setError('Migration ended with error status.');
    }
  };

  // Update parent component with settings
  const updateMigrationSettings = () => {
    if (selectedNamespace && selectedTable && selectedBucket && selectedScope && selectedCollection) {
      const settings = {
        hbaseNamespace: selectedNamespace,
        hbaseTable: selectedTable,
        couchbaseBucket: selectedBucket,
        couchbaseScope: selectedScope,
        couchbaseCollection: selectedCollection
      };
      
      if (onSettingsChange) {
        onSettingsChange(settings);
      }
    }
  };

  // Handle namespace selection
  const handleNamespaceChange = (e) => {
    setSelectedNamespace(e.target.value);
    // Clear table selection when namespace changes
    if (onTableSelect) {
      onTableSelect('');
    }
  };

  // Handle table selection
  const handleTableChange = (e) => {
    const table = e.target.value;
    if (onTableSelect) {
      onTableSelect(table);
    }
  };

  // Clear error message
  const clearError = () => {
    setError('');
    setMigrationStatus('');
  };

  // Update settings when any selection changes
  useEffect(() => {
    updateMigrationSettings();
  }, [selectedNamespace, selectedTable, selectedBucket, selectedScope, selectedCollection]);

  return (
    <div className="migration-container">
      <h2>Migration Configuration</h2>
      
      <div className="refresh-info">
        Data auto-refreshes every 5 seconds
      </div>
      
      {error && (
        <div className="error-message">
          {error}
          <button onClick={clearError} className="clear-error-btn">
            Dismiss
          </button>
        </div>
      )}
      
      {migrationStatus && !error && (
        <div className={`migration-status ${migrationStatus.includes('failed') ? 'error' : 'success'}`}>
          {migrationStatus}
        </div>
      )}
      
      {isLoading && <div className="loading">Loading data...</div>}
      
      <div className="migration-panels">
        {/* Source: HBase Panel */}
        <div className="panel source-panel">
          <h3>Source: HBase</h3>
          
          <div className="form-group">
            <label htmlFor="namespace">Namespace:</label>
            <select 
              id="namespace"
              value={selectedNamespace} 
              onChange={handleNamespaceChange}
              disabled={isLoading || isMigrating}
            >
              <option value="">Select Namespace</option>
              {namespaces.map((ns) => (
                <option key={ns} value={ns}>{ns}</option>
              ))}
            </select>
          </div>
          
          <div className="form-group">
            <label htmlFor="table">Table:</label>
            <select 
              id="table"
              value={selectedTable} 
              onChange={handleTableChange}
              disabled={isLoading || !selectedNamespace || isMigrating}
            >
              <option value="">Select Table</option>
              {tables.map((table) => (
                <option key={table} value={table}>{table}</option>
              ))}
            </select>
          </div>
        </div>
        
        {/* Target: Couchbase Panel */}
        <div className="panel target-panel">
          <h3>Target: Couchbase</h3>
          
          <div className="form-group">
            <label htmlFor="bucket">Bucket:</label>
            <select 
              id="bucket"
              value={selectedBucket} 
              onChange={(e) => setSelectedBucket(e.target.value)}
              disabled={isLoading || isMigrating}
            >
              <option value="">Select Bucket</option>
              {buckets.map((bucket) => (
                <option key={bucket} value={bucket}>{bucket}</option>
              ))}
            </select>
          </div>
          
          <div className="form-group">
            <label htmlFor="scope">Scope:</label>
            <select 
              id="scope"
              value={selectedScope} 
              onChange={(e) => setSelectedScope(e.target.value)}
              disabled={isLoading || !selectedBucket || isMigrating}
            >
              <option value="">Select Scope</option>
              {scopes.map((scope) => (
                <option key={scope} value={scope}>{scope}</option>
              ))}
            </select>
          </div>
          
          <div className="form-group">
            <label htmlFor="collection">Collection:</label>
            <select 
              id="collection"
              value={selectedCollection} 
              onChange={(e) => setSelectedCollection(e.target.value)}
              disabled={isLoading || !selectedScope || isMigrating}
            >
              <option value="">Select Collection</option>
              {collections.map((collection) => (
                <option key={collection} value={collection}>{collection}</option>
              ))}
            </select>
          </div>
        </div>
      </div>
      
      {/* Start Migration Button */}
      <div className="migration-controls">
        <button 
          onClick={startMigration} 
          disabled={isMigrating || !selectedNamespace || !selectedTable || !selectedBucket || !selectedScope || !selectedCollection}
          className="migration-button"
        >
          {isMigrating ? 'Migrating...' : 'Start Migration'}
        </button>
      </div>
      
      {/* Progress Bar - Always render but let it handle its own visibility */}
      <HBaseProgressbar 
        showProgress={showProgressBar}
        migrationStarted={isMigrating}
        migrationId={migrationId}
        namespace={selectedNamespace}
        table={selectedTable}
        bucket={selectedBucket}
        scope={selectedScope}
        collection={selectedCollection}
        onMigrationEnd={handleMigrationEnd}
      />
    </div>
  );
};

export default HBaseMigration;