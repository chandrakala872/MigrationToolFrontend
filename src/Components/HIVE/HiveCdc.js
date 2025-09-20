
// HiveCdc.js
import React, { useState, useEffect } from "react";
import axios from "axios";
import './HiveCdc.css';
 
const HiveCdc = ({ migrationData, cdcStatus, setCdcStatus }) => {
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isStopping, setIsStopping] = useState(false);
 
  const MIGRATION_API_BASE = "http://localhost:8080/api/migrate";
 
  // Fetch CDC status on component mount
  useEffect(() => {
    fetchCdcStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
 
  const fetchCdcStatus = async () => {
    try {
      const response = await axios.get(`${MIGRATION_API_BASE}/cdc/status`);
      setCdcStatus(response.data);
    } catch (error) {
      console.error("Failed to fetch CDC status:", error);
    }
  };
 
  const stopCdcMonitoring = async () => {
    if (!migrationData) {
      setErrorMessage("Migration data is missing. Cannot stop CDC.");
      return;
    }
 
    setIsStopping(true);
    setErrorMessage("");
    setStatusMessage("");
 
    try {
      await axios.post(`${MIGRATION_API_BASE}/cdc/stop`, null, {
        params: {
          database: migrationData.database,
          table: migrationData.table,
          bucket: migrationData.bucket,
          scope: migrationData.scope,
          collection: migrationData.collection
        }
      });
 
      setStatusMessage("CDC monitoring stopped successfully");
      // Refresh CDC status after a short delay
      setTimeout(fetchCdcStatus, 1000);
    } catch (error) {
      setErrorMessage(error.response?.data?.message || error.message || "Failed to stop CDC monitoring");
    } finally {
      setIsStopping(false);
    }
  };
 
  // Check if this table is being monitored
  const isTableMonitored = () => {
    if (!cdcStatus || !cdcStatus.tables || !migrationData) return false;
   
    return cdcStatus.tables.some(table =>
      table.database === migrationData.database &&
      table.table === migrationData.table &&
      table.bucket === migrationData.bucket &&
      table.scope === migrationData.scope &&
      table.collection === migrationData.collection
    );
  };
 
  return (
    <div className="hive-cdc-container">
      <h2>CDC Monitoring</h2>
     
      <div className="cdc-info">
        <h3>Current Status</h3>
        {cdcStatus ? (
          <div>
            {/* <p>CDC Enabled: {cdcStatus.enabled ? "Yes" : "No"}</p>
            <p>Monitored Tables: {cdcStatus.monitoredTables || 0}</p> */}
 
            {/* Show monitoring block (button always present when migrationData exists).
                Only show the "is being monitored" text if the server reports it. */}
            {migrationData && (
              <div className="monitoring-active">
                {isTableMonitored() && (
                  <p>{migrationData.database}.{migrationData.table} is being monitored</p>
                )}
 
                <p>Target: {migrationData.bucket}.{migrationData.scope}.{migrationData.collection}</p>
               
                <button
                  onClick={stopCdcMonitoring}
                  disabled={isStopping}
                  className="stop-cdc-button"
                >
                  {isStopping ? "Stopping..." : "Stop CDC Monitoring"}
                </button>
              </div>
            )}
          </div>
        ) : (
          <p>Loading CDC status...</p>
        )}
      </div>
 
      {/* Status messages */}
      {statusMessage && (
        <div className="status-message success">
          {statusMessage}
        </div>
      )}
     
      {errorMessage && (
        <div className="status-message error">
          {errorMessage}
        </div>
      )}
 
      {/* Show all monitored tables */}
      {/* {cdcStatus && cdcStatus.tables && cdcStatus.tables.length > 0 && (
        <div className="monitored-tables">
          <h3>All Monitored Tables</h3>
          <ul>
            {cdcStatus.tables.map((table, index) => (
              <li key={index}>
                {table.database}.{table.table} → {table.bucket}.{table.scope}.{table.collection}
              </li>
            ))}
          </ul>
        </div>
      )} */}
    </div>
  );
};
 
 
export default HiveCdc;
 
 