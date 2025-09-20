

import React, { useState } from "react";
 const GemfireConnection = ({ onConnected }) => {
  const [locators, setLocators] = useState("");
  const [poolName, setPoolName] = useState("");
  const [message, setMessage] = useState("");
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(false);
 const connectToGemfire = async () => {
    setLoading(true);
    setMessage("Connecting....");
    try {
      const payload = {
        locators: locators
          .split(",")
          .map((l) => l.trim().replace(/\[|\]/g, ""))
          .filter(Boolean),
        poolName: poolName.trim(),
      };
 
      console.log("Request Payload:", payload);
 
      const res = await fetch("http://localhost:8080/api/geode/geode/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        credentials: "include",
      });
 
      const data = await res.json();
      console.log("Backend Response:", data);
 
      const success = data.connected === true;
      setConnected(success);
      setMessage(data.message || (success ? "Connected" : "Connection failed"));
 
      if (onConnected) onConnected(success);
    } catch (err) {
      console.error("Connection request failed:", err);
      setMessage("Connection request failed");
      setConnected(false);
      if (onConnected) onConnected(false);
    } finally {
      setLoading(false);
    }
  };
 
  return (
    <div>
      <div style={{ marginBottom: "10px" }}>
        <label><strong>Gemfire Locators (comma-separated):</strong></label>
        <input
          type="text"
          placeholder="locator port"
          value={locators}
          onChange={(e) => setLocators(e.target.value)}
          style={{ display: "block", width: "100%", marginTop: 6 }}
        />
      </div>
 
      <div style={{ marginBottom: "10px" }}>
        <label><strong>Pool Name:</strong></label>
        <input
          type="text"
          placeholder="pool name"
          value={poolName}
          onChange={(e) => setPoolName(e.target.value)}
          style={{ display: "block", width: "100%", marginTop: 6 }}
        />
      </div>
 
    <button
        onClick={connectToGemfire}
        disabled={loading || connected || !locators.trim() || !poolName.trim()}
    >
        {loading ? "Connecting..." : connected ? "Connected" : "Connect"}
    </button>
 
 
      {message && (
        <p style={{ marginTop: 12, color: connected ? "green" : "red" }}>
          {message}
        </p>
      )}
    </div>
  );
};
 
export default GemfireConnection;
 