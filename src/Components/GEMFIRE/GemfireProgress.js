import React, { useEffect, useState, useRef } from 'react';
import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';
import './GemfireProgress.css';
 
const GemfireProgress = ({ migrationId, regionName, onMigrationComplete }) => {
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');
  const [message, setMessage] = useState('');
  const [recordsProcessed, setRecordsProcessed] = useState(0);
  const [isConnected, setIsConnected] = useState(false);
  const [isMigrationStarted, setIsMigrationStarted] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(null);
  const stompClientRef = useRef(null);
 
  // WebSocket setup
  useEffect(() => {
    console.log('Connecting to WebSocket for progress updates...');
    console.log('Migration ID:', migrationId);
 
    const socket = new SockJS('http://localhost:8080/ws');
    const client = new Client({
      webSocketFactory: () => socket,
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
     
      onConnect: () => {
        console.log('Connected to WebSocket successfully');
        setIsConnected(true);
       
        client.subscribe('/topic/migration-progress', (msg) => {
          try {
            const progressData = JSON.parse(msg.body);
            console.log('Received progress message:', progressData);
           
            // Update state from WebSocket message
            if (progressData.progress !== undefined) {
              setProgress(progressData.progress);
            }
            if (progressData.status) {
              setStatus(progressData.status);
            }
            if (progressData.message) {
              setMessage(progressData.message);
            }
            if (progressData.recordsProcessed !== undefined) {
              setRecordsProcessed(progressData.recordsProcessed);
            }
            if (progressData.timestamp) {
              setLastUpdate(new Date(progressData.timestamp));
            }
           
            // Mark migration as started when we get first progress
            if (!isMigrationStarted && progressData.progress > 0) {
              setIsMigrationStarted(true);
            }
           
            // Check if migration is completed
            if (progressData.status === 'COMPLETED' || progressData.status === 'FAILED') {
              if (onMigrationComplete) {
                onMigrationComplete(progressData);
              }
            }
           
          } catch (e) {
            console.error('Error parsing WebSocket message:', e);
            console.log('Raw message:', msg.body);
          }
        });
      },
     
      onStompError: (frame) => {
        console.error('STOMP error:', frame.headers['message']);
        setIsConnected(false);
      },
     
      onWebSocketError: (error) => {
        console.error('WebSocket connection error:', error);
        setIsConnected(false);
      },
     
      onDisconnect: () => {
        console.log('WebSocket disconnected');
        setIsConnected(false);
      }
    });
   
    client.activate();
    stompClientRef.current = client;
 
    return () => {
      console.log('Cleaning up WebSocket connection');
      if (stompClientRef.current) {
        stompClientRef.current.deactivate();
      }
    };
  }, [migrationId, onMigrationComplete, isMigrationStarted]);
 
  const getStatusColor = () => {
    switch (status) {
      case 'COMPLETED':
        return '#4caf50';
      case 'FAILED':
        return '#f44336';
      case 'STARTING':
      case 'VALIDATING':
      case 'PREPARING':
      case 'INITIALIZING':
        return '#2196f3';
      case 'EXTRACTING':
      case 'LOADING':
      case 'FINALIZING':
        return '#ff9800';
      default:
        return '#666';
    }
  };
 
  const formatTime = (date) => {
    if (!date) return 'N/A';
    return date.toLocaleTimeString();
  };
 
  if (!isMigrationStarted && progress === 0) {
    return (
      <div className="gemfire-progress-container">
        <div className="progress-waiting">
          <p>Waiting for migration to start...</p>
          <p>Connection: {isConnected ? 'Connected' : 'Disconnected'}</p>
          {migrationId && <p>Migration ID: {migrationId}</p>}
          {regionName && <p>Region: {regionName}</p>}
        </div>
      </div>
    );
  }
 
  return (
    <div className="gemfire-progress-container">
      <div className="progress-header">
        <h3>Migration Progress</h3>
        <div className="connection-status">
          <span className={`status-dot ${isConnected ? 'connected' : 'disconnected'}`}></span>
          {isConnected ? 'Connected' : 'Disconnected'}
        </div>
      </div>
 
      {/* Progress Bar */}
      <div className="progress-bar-container">
        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{ width: `${progress}%`, backgroundColor: getStatusColor() }}
          ></div>
        </div>
        <div className="progress-text">{progress}%</div>
      </div>
 
      {/* Status Information */}
      <div className="status-info">
        <div className="status-item">
          <span className="status-label">Status:</span>
          <span className="status-value" style={{ color: getStatusColor() }}>
            {status || 'Unknown'}
          </span>
        </div>
       
        <div className="status-item">
          <span className="status-label">Message:</span>
          <span className="status-value">{message || 'No message'}</span>
        </div>
       
        <div className="status-item">
          <span className="status-label">Records Processed:</span>
          <span className="status-value">{recordsProcessed.toLocaleString()}</span>
        </div>
       
        <div className="status-item">
          <span className="status-label">Last Update:</span>
          <span className="status-value">{formatTime(lastUpdate)}</span>
        </div>
       
        {migrationId && (
          <div className="status-item">
            <span className="status-label">Migration ID:</span>
            <span className="status-value">{migrationId}</span>
          </div>
        )}
      </div>
 
      {/* Additional Info for Completed/Failed */}
      {(status === 'COMPLETED' || status === 'FAILED') && (
        <div className={`result-message ${status.toLowerCase()}`}>
          <h4>{status === 'COMPLETED' ? '✅ Migration Completed' : '❌ Migration Failed'}</h4>
          <p>{message}</p>
          {status === 'COMPLETED' && (
            <p><strong>Total Records Migrated:</strong> {recordsProcessed.toLocaleString()}</p>
          )}
        </div>
      )}
    </div>
  );
};
 
export default GemfireProgress;