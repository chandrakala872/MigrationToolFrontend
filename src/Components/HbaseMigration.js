





// // this is working perfectly upto migration 
// import React, { useState, useEffect } from 'react';
// import HBaseProgressbar from './HBaseProgressbar'; // Import the progress bar component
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
  
//   // State to control progress bar visibility
//   const [showProgressBar, setShowProgressBar] = useState(false);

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
//       const response = await fetch('http://localhost:8080/api/migration/hbase/tables', {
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
    
//     // Show the progress bar
//     setShowProgressBar(true);

//     try {
//       // Remove namespace from table name if present (backend might expect just the table name)
//       const tableName = selectedTable.includes(':') 
//         ? selectedTable.split(':')[1] 
//         : selectedTable;

//       const migrationData = {
//         hbaseNamespace: selectedNamespace,
//         hbaseTable: tableName, // Use just the table name without namespace
//         couchbaseBucket: selectedBucket,
//         couchbaseScope: selectedScope,
//         couchbaseCollection: selectedCollection
//       };

//       // Log the exact payload being sent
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
      
//       // Store the response clone for error reading
//       const responseClone = response.clone();
      
//       // Check if response is OK
//       if (!response.ok) {
//         // Try to get detailed error information from the response clone
//         let errorDetails = `Server returned HTTP ${response.status} ${response.statusText}`;
        
//         try {
//           // Try to parse the error response as JSON
//           const serverError = await responseClone.json();
//           console.error('Server error response (JSON):', serverError);
//           errorDetails = serverError.message || serverError.error || JSON.stringify(serverError);
//         } catch (jsonError) {
//           try {
//             // If JSON parsing fails, try to get text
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
      
//       // Parse successful response
//       const result = await response.json();
//       console.log('Migration successful! Result:', result);
//       setMigrationStatus('Migration completed successfully!');
      
//       // Notify parent component about successful migration
//       if (onSettingsChange) {
//         onSettingsChange({
//           ...migrationData,
//           migrationStatus: 'completed',
//           result: result
//         });
//       }
//     } catch (err) {
//       // Handle different types of errors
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
      
//       // Notify parent component about failed migration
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
      
//       {/* Progress Bar - shown only when migration starts */}
//       {showProgressBar && <HBaseProgressbar />}
//     </div>
//   );
// };

// export default HBaseMigration;


// new code before api changing 
// import React, { useState, useEffect } from 'react';
// import HBaseProgressbar from './HBaseProgressbar'; // Import the progress bar component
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
//       const response = await fetch('http://localhost:8080/api/migration/hbase/tables', {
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
//       // Remove namespace from table name if present (backend might expect just the table name)
//       const tableName = selectedTable.includes(':') 
//         ? selectedTable.split(':')[1] 
//         : selectedTable;

//       const migrationData = {
//         hbaseNamespace: selectedNamespace,
//         hbaseTable: tableName, // Use just the table name without namespace
//         couchbaseBucket: selectedBucket,
//         couchbaseScope: selectedScope,
//         couchbaseCollection: selectedCollection,
//         migrationId: Date.now() // Send migration ID to backend
//       };

//       // Log the exact payload being sent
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
      
//       // Store the response clone for error reading
//       const responseClone = response.clone();
      
//       // Check if response is OK
//       if (!response.ok) {
//         // Try to get detailed error information from the response clone
//         let errorDetails = `Server returned HTTP ${response.status} ${response.statusText}`;
        
//         try {
//           // Try to parse the error response as JSON
//           const serverError = await responseClone.json();
//           console.error('Server error response (JSON):', serverError);
//           errorDetails = serverError.message || serverError.error || JSON.stringify(serverError);
//         } catch (jsonError) {
//           try {
//             // If JSON parsing fails, try to get text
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
      
//       // Parse successful response
//       const result = await response.json();
//       console.log('Migration successful! Result:', result);
//       setMigrationStatus('Migration completed successfully!');
      
//       // Notify parent component about successful migration
//       if (onSettingsChange) {
//         onSettingsChange({
//           ...migrationData,
//           migrationStatus: 'completed',
//           result: result
//         });
//       }
//     } catch (err) {
//       // Handle different types of errors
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
      
//       // Notify parent component about failed migration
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
      
//       {/* Progress Bar - shown only when migration starts */}
//       {showProgressBar && (
//         <HBaseProgressbar 
//           showProgress={showProgressBar}
//           migrationStarted={isMigrating}
//           migrationId={migrationId}
//           namespace={selectedNamespace}
//           table={selectedTable}
//           bucket={selectedBucket}
//           scope={selectedScope}
//           collection={selectedCollection}
//           onMigrationEnd={handleMigrationEnd}
//         />
//       )}
//     </div>
//   );
// };

// export default HBaseMigration;




// // new apis after new apis
import React, { useState, useEffect } from 'react';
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

  // API base URL
  const API_BASE_URL = 'http://localhost:8080';

  // Fetch HBase namespaces
  const fetchNamespaces = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/migration/hbase/namespaces`, {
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
    } catch (err) {
      setError('Failed to fetch namespaces');
      console.error('Fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch HBase tables
  const fetchTables = async () => {
    if (!selectedNamespace) return;
    
    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/migration/hbase/tables`, {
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
    } catch (err) {
      setError('Failed to fetch tables');
      console.error('Fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch Couchbase buckets
  const fetchBuckets = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/couchbase/buckets`, {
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
    } catch (err) {
      setError('Failed to fetch buckets');
      console.error('Fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch Couchbase scopes - UPDATED to use query parameters
  const fetchScopes = async () => {
    if (!selectedBucket) return;
    
    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/couchbase/scopes?bucket=${encodeURIComponent(selectedBucket)}`, {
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
      setSelectedScope('');
      setCollections([]);
      setSelectedCollection('');
    } catch (err) {
      setError('Failed to fetch scopes');
      console.error('Fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch Couchbase collections - UPDATED to use query parameters
  const fetchCollections = async () => {
    if (!selectedBucket || !selectedScope) return;
    
    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/couchbase/collections?bucket=${encodeURIComponent(selectedBucket)}&scope=${encodeURIComponent(selectedScope)}`, {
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
      setSelectedCollection('');
    } catch (err) {
      setError('Failed to fetch collections');
      console.error('Fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  };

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
      // Remove namespace from table name if present (backend might expect just the table name)
      const tableName = selectedTable.includes(':') 
        ? selectedTable.split(':')[1] 
        : selectedTable;

      const migrationData = {
        hbaseNamespace: selectedNamespace,
        hbaseTable: tableName, // Use just the table name without namespace
        couchbaseBucket: selectedBucket,
        couchbaseScope: selectedScope,
        couchbaseCollection: selectedCollection,
        migrationId: Date.now() // Send migration ID to backend
      };

      // Log the exact payload being sent
      console.log('Sending migration payload:', JSON.stringify(migrationData, null, 2));
      setMigrationStatus('Sending migration request to server...');

      const response = await fetch(`${API_BASE_URL}/api/migration/migrate`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(migrationData)
      });
      
      // Store the response clone for error reading
      const responseClone = response.clone();
      
      // Check if response is OK
      if (!response.ok) {
        // Try to get detailed error information from the response clone
        let errorDetails = `Server returned HTTP ${response.status} ${response.statusText}`;
        
        try {
          // Try to parse the error response as JSON
          const serverError = await responseClone.json();
          console.error('Server error response (JSON):', serverError);
          errorDetails = serverError.message || serverError.error || JSON.stringify(serverError);
        } catch (jsonError) {
          try {
            // If JSON parsing fails, try to get text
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
      
      // Parse successful response
      const result = await response.json();
      console.log('Migration successful! Result:', result);
      setMigrationStatus('Migration completed successfully!');
      
      // Notify parent component about successful migration
      if (onSettingsChange) {
        onSettingsChange({
          ...migrationData,
          migrationStatus: 'completed',
          result: result
        });
      }
    } catch (err) {
      // Handle different types of errors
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
      
      // Notify parent component about failed migration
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

  // Load initial data
  useEffect(() => {
    fetchNamespaces();
    fetchBuckets();
  }, []);

  // Fetch tables when namespace changes
  useEffect(() => {
    if (selectedNamespace) {
      fetchTables();
    }
  }, [selectedNamespace]);

  // Fetch scopes when bucket changes
  useEffect(() => {
    if (selectedBucket) {
      fetchScopes();
    }
  }, [selectedBucket]);

  // Fetch collections when scope changes
  useEffect(() => {
    if (selectedScope) {
      fetchCollections();
    }
  }, [selectedScope]);

  // Update settings when any selection changes
  useEffect(() => {
    updateMigrationSettings();
  }, [selectedNamespace, selectedTable, selectedBucket, selectedScope, selectedCollection]);

  // Handle namespace selection
  const handleNamespaceChange = (e) => {
    setSelectedNamespace(e.target.value);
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

  return (
    <div className="migration-container">
      <h2>Migration Configuration</h2>
      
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
              disabled={isLoading}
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
              disabled={isLoading || !selectedNamespace}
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
              disabled={isLoading}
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
              disabled={isLoading || !selectedBucket}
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
              disabled={isLoading || !selectedScope}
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
      
      {/* Progress Bar - shown only when migration starts */}
      {showProgressBar && (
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
      )}
    </div>
  );
};

export default HBaseMigration;