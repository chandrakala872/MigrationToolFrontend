// progressbar is coming correctly 
// import React, { useState, useEffect, useRef } from 'react';
// import SockJS from 'sockjs-client';
// import { Client } from '@stomp/stompjs';

// const HBaseMigration = () => {
//   const [migrationStatus, setMigrationStatus] = useState('');
//   const [showProgress, setShowProgress] = useState(false);
//   const [migrationError, setMigrationError] = useState(null);

//   // Function to call migration start REST API
//   const startMigration = async () => {
//     setMigrationError(null);
//     setMigrationStatus('Starting migration...');
//     setShowProgress(true);

//     try {
//       const response = await fetch('http://localhost:8080/api/migration/migrate', {
//         method: 'POST',
//         headers: {'Content-Type': 'application/json'},
//         body: JSON.stringify({
//           hbaseNamespace: 'default',
//           hbaseTable: 'myTable',
//           couchbaseBucket: 'myBucket',
//           couchbaseScope: '_default',
//           couchbaseCollection: '_default'
//         }),
//       });

//       if (!response.ok) {
//         throw new Error('Failed to start migration');
//       }

//       const data = await response.json();
//       setMigrationStatus(data.message || 'Migration started');
//     } catch (error) {
//       setMigrationError(error.message);
//       setMigrationStatus('Migration failed');
//       setShowProgress(false);
//     }
//   };

//   return (
//     <div>
//       <button onClick={startMigration}>Start Migration</button>
//       {migrationStatus && <p>{migrationStatus}</p>}
//       {migrationError && <p style={{color: 'red'}}>{migrationError}</p>}
//       {showProgress && <HBaseProgressbar />}
//     </div>
//   );
// };

// const HBaseProgressbar = () => {
//   const [progress, setProgress] = useState({ transferred: 0, total: 0, speed: 0, status: '' });
//   const [connected, setConnected] = useState(false);
//   const clientRef = useRef(null);

//   useEffect(() => {
//     const client = new Client({
//       webSocketFactory: () => new SockJS('http://localhost:8080/ws-migration'),
//       reconnectDelay: 5000,
//       onConnect: () => {
//         setConnected(true);
//         client.subscribe('/topic/migration-progress', (message) => {
//           const data = JSON.parse(message.body);
//           setProgress(data);

//           if (data.status === 'COMPLETED') {
//             client.deactivate();
//             setConnected(false);
//           }
//         });
//       },
//       onDisconnect: () => setConnected(false),
//       onWebSocketError: () => setConnected(false),
//       onStompError: () => setConnected(false),
//     });

//     client.activate();
//     clientRef.current = client;

//     return () => {
//       if (clientRef.current && clientRef.current.connected) {
//         clientRef.current.deactivate();
//       }
//     };
//   }, []);

//   const progressPercent = progress.total > 0 ? (progress.transferred / progress.total) * 100 : 0;

//   return (
//     <div>
//       <p>Status: {progress.status}</p>
//       <p>Transferred: {progress.transferred} / {progress.total}</p>
//       <p>Speed: {progress.speed} docs/sec</p>
//       <div style={{width: '100%', backgroundColor: '#eee', height: '20px', borderRadius: '10px'}}>
//         <div style={{width: `${progressPercent}%`, backgroundColor: '#4caf50', height: '100%', borderRadius: '10px'}} />
//       </div>
//       <p>WebSocket: {connected ? 'Connected' : 'Disconnected'}</p>
//     </div>
//   );
// };

// export default HBaseMigration;

// correct progressbar 
import React, { useState, useEffect, useRef } from 'react';
import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';

const HBaseProgressbar = ({
  showProgress,
  migrationStarted,
  migrationId,
  namespace,
  table,
  bucket,
  scope,
  collection,
  onMigrationEnd
}) => {
  const [progressData, setProgressData] = useState({
    transferred: 0,
    total: 0,
    status: 'NOT_STARTED',
    speed: 0,
    durationMs: 0,
    database: '',
    collection: ''
  });
  const [connected, setConnected] = useState(false);
  const [messages, setMessages] = useState([]);
  const clientRef = useRef(null);
  const progressRef = useRef(progressData);
  
  // Keep a ref to the latest progress data
  useEffect(() => {
    progressRef.current = progressData;
  }, [progressData]);

  useEffect(() => {
    if (!showProgress || !migrationStarted) {
      console.log('Progress bar not shown or migration not started');
      if (clientRef.current && clientRef.current.connected) {
        clientRef.current.deactivate();
      }
      return;
    }

    console.log('Connecting to WebSocket for progress updates...');
    console.log('Migration ID:', migrationId);

    // Parse the backend message format
    const parseProgressMessage = (message) => {
      try {
        console.log('Raw WebSocket message:', message);
        
        // Parse format: "transferred/total status=status speed=speed/s"
        const progressMatch = message.match(/(\d+)\/(\d+)/);
        const statusMatch = message.match(/status=(\w+)/);
        const speedMatch = message.match(/speed=(\d+)/);
        
        if (!progressMatch) {
          console.log('No progress match found in message');
          return null;
        }
        
        const parsedData = {
          transferred: parseInt(progressMatch[1], 10),
          total: parseInt(progressMatch[2], 10),
          status: statusMatch ? statusMatch[1] : 'UNKNOWN',
          speed: speedMatch ? parseInt(speedMatch[1], 10) : 0
        };
        
        console.log('Parsed progress data:', parsedData);
        return parsedData;
      } catch (error) {
        console.error('Error parsing progress message:', error);
        return null;
      }
    };

    // Create STOMP client with SockJS
    const stompClient = new Client({
      webSocketFactory: () => new SockJS('http://localhost:8080/ws-migration'),
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      
      onConnect: (frame) => {
        console.log('Connected to WebSocket:', frame);
        setConnected(true);
        
        // Subscribe to progress updates
        stompClient.subscribe('/topic/migration-progress', (message) => {
          try {
            const progressMessage = message.body;
            console.log('Received progress message:', progressMessage);
            
            // Add to messages list for debugging
            setMessages(prev => [...prev.slice(-9), progressMessage]);
            
            // Parse the message
            const parsedData = parseProgressMessage(progressMessage);
            
            if (parsedData) {
              setProgressData(prev => {
                const durationMs = prev.transferred > 0 && parsedData.speed > 0
                  ? (parsedData.transferred / parsedData.speed) * 1000
                  : prev.durationMs;
                  
                return {
                  ...prev,
                  transferred: parsedData.transferred,
                  total: parsedData.total,
                  status: parsedData.status,
                  speed: parsedData.speed,
                  durationMs: durationMs,
                  database: `${namespace}:${table}`,
                  collection: `${bucket}.${scope}.${collection}`
                };
              });
            }
          } catch (error) {
            console.error('Error processing message:', error);
          }
        });
        
        // Send migration ID to identify this session
        if (migrationId) {
          stompClient.publish({
            destination: '/app/identify',
            body: JSON.stringify({ migrationId })
          });
        }
      },
      
      onStompError: (frame) => {
        console.error('STOMP error:', frame);
        setConnected(false);
      },
      
      onWebSocketError: (error) => {
        console.error('WebSocket error:', error);
        setConnected(false);
      },
      
      onDisconnect: (frame) => {
        console.log('WebSocket disconnected:', frame);
        setConnected(false);
      }
    });

    // Activate the connection
    stompClient.activate();
    clientRef.current = stompClient;

    return () => {
      if (clientRef.current && clientRef.current.connected) {
        console.log('Closing WebSocket connection');
        clientRef.current.deactivate();
      }
    };
  }, [showProgress, migrationStarted, migrationId, namespace, table, bucket, scope, collection]);

  useEffect(() => {
    // Notify parent when migration ends
    if (progressData.status === 'COMPLETED' || progressData.status === 'ERROR') {
      console.log('Migration ended with status:', progressData.status);
      if (typeof onMigrationEnd === 'function') {
        onMigrationEnd(progressData.status);
      }
    }
  }, [progressData.status, onMigrationEnd]);

  // Don't render anything if showProgress is false
  if (!showProgress) {
    return null;
  }

  const progressPercentage = progressData.total > 0
    ? Math.min((progressData.transferred / progressData.total) * 100, 100)
    : 0;

  const formatTime = (ms) => {
    if (!ms || ms <= 0) return '0s';

    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (hours > 0) return `${hours}h ${minutes % 60}m ${seconds % 60}s`;
    else if (minutes > 0) return `${minutes}m ${seconds % 60}s`;
    else return `${seconds}s`;
  };

  const estimatedTimeRemaining = progressData.speed > 0 && progressData.total > progressData.transferred
    ? formatTime(((progressData.total - progressData.transferred) / progressData.speed) * 1000)
    : 'Calculating...';

  return (
    <div style={styles.container}>
      {/* <h2 style={styles.title}>Data Migration Progress</h2> */}
      
      {/* <div style={styles.connectionStatus(connected)}>
         {connected ? '🟢 Connected to Live Updates' : '🔴 Disconnected - No live updates'} 
      </div> */}
      
      {/* <div style={styles.sourceInfo}>
        <div><strong>Source:</strong> HBase {namespace}:{table}</div>//
        <div><strong>Target:</strong> Couchbase {bucket}.{scope}.{collection}</div>
        <div><strong>Migration ID:</strong> {migrationId}</div>
        <div><strong>Connection:</strong> WebSocket (STOMP)</div>
      </div> */}
      
      <div style={styles.progressBarContainer}>
        <div style={styles.progressBarFill(progressPercentage)}>
          {Math.round(progressPercentage)}%
        </div>
      </div>
      
      <div style={styles.progressStats}>
        <div style={styles.statCard}>
          <div style={styles.statNumber}>
            {progressData.transferred.toLocaleString()} / {progressData.total.toLocaleString()}
          </div>
          <div style={styles.statLabel}>Documents</div>
        </div>
        
        <div style={styles.statCard}>
          <div style={styles.statNumber}>
            {progressData.speed.toLocaleString()}/s
          </div>
          <div style={styles.statLabel}>Transfer Speed</div>
        </div>
        
        <div style={styles.statCard}>
          <div style={styles.statNumber}>
            {formatTime(progressData.durationMs)}
          </div>
          <div style={styles.statLabel}>Elapsed Time</div>
        </div>
        
        {/* <div style={styles.statCard}>
          <div style={styles.statNumber}>
            {estimatedTimeRemaining}
          </div>
          <div style={styles.statLabel}>Estimated Time Left</div>
        </div> */}
      </div>
      
      {/* <div style={styles.statusContainer(progressData.status)}>
        <strong>Status:</strong> {progressData.status}
      </div> */}
      
      {/* Debug section */}
      {/* <details style={styles.debugSection}>
        <summary>Debug: Recent WebSocket Messages (Last 10)</summary>
        <div style={styles.messagesList}>
          {messages.length === 0 ? (
            <div style={styles.messageItem}>No messages received yet...</div>
          ) : (
            messages.map((msg, index) => (
              <div key={index} style={styles.messageItem}>
                [{new Date().toLocaleTimeString()}] {msg}
              </div>
            ))
          )}
        </div>
      </details> */}
    </div>
  );
};

// Inline styles
const styles = {
  container: {
    marginTop: '30px',
    padding: '20px',
    fontFamily: 'Arial, sans-serif',
    maxWidth: '800px',
    marginLeft: 'auto',
    marginRight: 'auto',
    border: '1px solid #ddd',
    borderRadius: '8px',
    backgroundColor: '#fafafa',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  title: {
    color: '#333',
    marginBottom: '15px',
    textAlign: 'center'
  },
  connectionStatus: (connected) => ({
    marginTop: '10px',
    color: connected ? '#4CAF50' : '#f44336',
    fontWeight: 'bold',
    textAlign: 'center',
    padding: '8px',
    backgroundColor: connected ? '#e8f5e8' : '#ffebee',
    borderRadius: '4px'
  }),
  sourceInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    marginBottom: '20px',
    padding: '15px',
    backgroundColor: 'white',
    borderRadius: '6px',
    border: '1px solid #eee'
  },
  progressBarContainer: {
    width: '100%',
    backgroundColor: '#e0e0e0',
    borderRadius: '8px',
    marginBottom: '20px',
    height: '30px',
    position: 'relative',
    overflow: 'hidden'
  },
  progressBarFill: (percentage) => ({
    height: '100%',
    borderRadius: '8px',
    transition: 'width 0.5s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'white',
    fontWeight: 'bold',
    fontSize: '14px',
    backgroundColor: percentage >= 100 ? '#4CAF50' : '#2196F3',
    width: `${percentage}%`,
    minWidth: '50px'
  }),
  progressStats: {
    display: 'flex',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    marginTop: '20px',
    gap: '10px'
  },
  statCard: {
    flex: '1',
    minWidth: '150px',
    padding: '15px',
    backgroundColor: 'white',
    borderRadius: '6px',
    textAlign: 'center',
    boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
    border: '1px solid #eee'
  },
  statNumber: {
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#2196F3',
    marginBottom: '5px'
  },
  statLabel: {
    color: '#666',
    fontSize: '14px'
  },
  statusContainer: (status) => ({
    marginTop: '20px',
    padding: '15px',
    backgroundColor: 'white',
    borderRadius: '6px',
    textAlign: 'center',
    boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
    border: '1px solid #eee',
    fontWeight: 'bold',
    color: status === 'COMPLETED' ? '#4CAF50' : 
           status === 'ERROR' ? '#f44336' : '#2196F3',
    fontSize: '16px'
  }),
  debugSection: {
    marginTop: '20px',
    padding: '10px',
    backgroundColor: '#f5f5f5',
    borderRadius: '6px',
    border: '1px dashed #ccc',
    fontSize: '14px'
  },
  messagesList: {
    marginTop: '10px',
    maxHeight: '200px',
    overflowY: 'auto',
    backgroundColor: '#fff',
    padding: '10px',
    borderRadius: '4px',
    border: '1px solid #ddd'
  },
  messageItem: {
    padding: '5px',
    borderBottom: '1px solid #eee',
    fontFamily: 'monospace',
    fontSize: '12px',
    wordBreak: 'break-all'
  }
};

export default HBaseProgressbar;






