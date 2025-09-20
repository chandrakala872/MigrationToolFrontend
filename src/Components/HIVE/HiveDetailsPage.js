

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import AnimatedNumber from './AnimatedNumber';
import './Analysispage1.css';
 
const HIVE_API_BASE = 'http://localhost:8080/api/hive';
 
const HiveDetailsPage = () => {
  const navigate = useNavigate();
 
  const [databasesCount, setDatabasesCount] = useState(0);
  const [tablesCount, setTablesCount] = useState(0);
  const [sizeMB, setSizeMB] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState('');
 
  // Fetch Hive cluster summary from backend
  const fetchHiveSummary = async () => {
    try {
      setLoading(true);
 
      const res = await axios.get(`${HIVE_API_BASE}/summary`);
      const summary = res.data;
 
      setDatabasesCount(summary.databaseCount || 0);
      setTablesCount(summary.tableCount || 0);
      setSizeMB(summary.totalSizeMB || 0);
 
      setLastUpdated(new Date().toLocaleTimeString());
      setError(null);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch Hive summary');
    } finally {
      setLoading(false);
    }
  };
 
  // Fetch summary once on component mount
  useEffect(() => {
    fetchHiveSummary();
  }, []);
 
  if (loading) return <div className="loading-container">Loading Hive metadata...</div>;
  if (error) return <div className="error-container">{error}</div>;
 
  return (
    <div className="analysis-container">
      <div className="summary-row">
        <div className="summary-card">
          <h3>Databases</h3>
          <p><AnimatedNumber value={databasesCount} /></p>
        </div>
 
        <div className="summary-card">
          <h3>Tables</h3>
          <p><AnimatedNumber value={tablesCount} /></p>
        </div>
 
        <div className="summary-card">
          <h3>Total Size (MB)</h3>
          <p><AnimatedNumber value={sizeMB.toFixed(2)} /></p>
        </div>
      </div>
 
 
      <div className="last-updated">Last Updated: {lastUpdated}</div>
    </div>
  );
};
 
export default HiveDetailsPage;