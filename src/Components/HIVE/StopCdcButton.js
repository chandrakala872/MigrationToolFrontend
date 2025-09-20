import React, { useState } from 'react';
import axios from 'axios';
import { useAuth0 } from '@auth0/auth0-react';
 
 
const StopCDCButton = ({
  apiBase = 'http://localhost:8080/api/migrate/cdc',
  params, // Required: migration parameters from Step 4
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
      if (!isAuthenticated) return {};
      const token = await getAccessTokenSilently();
      return { Authorization: `Bearer ${token}` };
    } catch {
      return {};
    }
  };
 
  const handleStopCDC = async () => {
    if (!params || Object.keys(params).length === 0) {
      setError('❌ Migration parameters are missing. Cannot stop CDC.');
      return;
    }
 
    setStopping(true);
    setError(null);
 
    try {
      const headers = await getAuthHeader();
 
      const response = await axios.post(`${apiBase}/stop`, {}, {
        headers: {
          ...headers,
          'Content-Type': 'application/json',
        },
        params, // Send Step 4 params to backend
        timeout: 10000,
      });
 
      setStopped(true);
      setStopping(false);
 
      if (onStopSuccess) onStopSuccess(response.data);
    } catch (e) {
      const errorMessage = e.response?.data?.message || e.message || 'Failed to stop CDC';
      setError(errorMessage);
      setStopping(false);
 
      if (onStopError) onStopError(errorMessage, e);
    }
  };
 
  const handleReset = () => {
    setStopped(false);
    setError(null);
  };
 
  return (
    <div className="stop-cdc-button-container">
      <button
        className={`stop-cdc-button ${stopped ? 'stopped' : ''} ${stopping ? 'stopping' : ''}`}
        onClick={stopped ? handleReset : handleStopCDC}
        disabled={stopping}
      >
        {stopping ? '⏳ Stopping CDC...' : stopped ? '✅ CDC Stopped' : '⏹️ Stop CDC Operations'}
      </button>
 
      {showStatusMessages && (
        <div className="cdc-status-message">
          {error && <p className="cdc-error">{error}</p>}
          {!error && stopped && <p className="cdc-success">✅ CDC stopped successfully</p>}
        </div>
      )}
    </div>
  );
};
 
export default StopCDCButton;