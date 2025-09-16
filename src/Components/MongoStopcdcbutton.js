import React, { useState } from 'react';
import axios from 'axios';
import { useAuth0 } from '@auth0/auth0-react';
import './MongoStopcdcbutton.css';

const StopCDCButton = ({ 
  apiBase = 'http://localhost:8080/api/transfer',
  onStopSuccess,
  onStopError,
  initialStopped = false,
  showStatusMessages = true
}) => {
  const { getAccessTokenSilently, isAuthenticated } = useAuth0();
  const [stopping, setStopping] = useState(false);
  const [stopped, setStopped] = useState(initialStopped);
  const [error, setError] = useState(null);

  const getAuthHeader = async () => {
    try {
      if (!isAuthenticated) {
        console.warn('User not authenticated, making request without token');
        return {};
      }
      
      const token = await getAccessTokenSilently();
      return { Authorization: `Bearer ${token}` };
    } catch (e) {
      console.error('Failed to get token', e);
      return {};
    }
  };

  const handleStopCDC = async () => {
    setStopping(true);
    setError(null);

    try {
      const headers = await getAuthHeader();
      
      const response = await axios.post(`${apiBase}/stop`, {}, {
        headers: {
          ...headers,
          'Content-Type': 'application/json',
        },
        timeout: 10000,
      });

      // Successful stop
      setStopped(true);
      setStopping(false);
      
      if (onStopSuccess) {
        onStopSuccess(response.data);
      }

    } catch (e) {
      const errorMessage = e.response?.data?.message || 
                           e.response?.data?.error || 
                           e.message || 
                           'Failed to stop CDC operations';
      setError(errorMessage);
      setStopping(false);
      
      if (onStopError) {
        onStopError(errorMessage, e);
      }
      
      console.error('Stop CDC error:', e);
    }
  };

  const handleReset = () => {
    setStopped(false);
    setError(null);
  };

  const handleRetry = () => {
    handleStopCDC();
  };

  return (
    <div className="stop-cdc-button-container">
      <button
        className={`stop-cdc-button ${stopped ? 'stopped' : ''} ${stopping ? 'stopping' : ''}`}
        onClick={stopped ? handleReset : handleStopCDC}
        disabled={stopping}
        title={stopped ? 'CDC operations already stopped' : 'Stop ongoing CDC operations'}
      >
        {stopping ? (
          <>
            <span className="button-spinner">⏳</span>
            Stopping CDC...
          </>
        ) : stopped ? (
          <>
            <span className="button-icon">✅</span>
            CDC Stopped
          </>
        ) : (
          <>
            <span className="button-icon">⏹️</span>
            Stop CDC Operations and Migration
          </>
        )}
      </button>

      {showStatusMessages && (
        <>
          {/* {stopping && (
            <div className="stopping-message">
              Stopping CDC operations, please wait...
            </div>
          )} */}

          {/* {error && (
            <div className="error-message">
              <strong>Error:</strong> {error}
              <button 
                className="retry-button"
                onClick={handleRetry}
                disabled={stopping}
              >
                Retry
              </button>
            </div>
          )} */}

          {/* {stopped && (
            <div className="success-message">
              CDC operations stopped successfully
              <button 
                className="reset-button"
                onClick={handleReset}
              >
                Reset
              </button>
            </div>
          )} */}
        </>
      )}
    </div>
  );
};

StopCDCButton.defaultProps = {
  apiBase: 'http://localhost:8080/api/transfer',
  initialStopped: false,
  onStopSuccess: () => {},
  onStopError: () => {},
  showStatusMessages: true
};

export default StopCDCButton;