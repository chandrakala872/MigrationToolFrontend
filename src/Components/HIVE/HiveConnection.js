import React, { useState } from "react";
 
const HiveConnection = ({ onConnected }) => {
  const [url, setUrl] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(false); // 👈 new state
 
  const connectToHive = async () => {
    setMessage("");
    setLoading(true); // 👈 start loading
    try {
      const response = await fetch(
        `http://localhost:8080/api/hive/connect?url=${encodeURIComponent(
          url
        )}&username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`,
        { method: "POST" }
      );
 
      const text = await response.text();
      console.log("Backend Response:", text);
 
      const lowerText = text.toLowerCase();
 
      if (lowerText.includes("connection failed")) {
        setMessage("Hive connection failed");
        setConnected(false);
        if (onConnected) onConnected(false);
      } else {
        const success = lowerText.includes("connected successfully");
        setMessage(text);
        setConnected(success);
        if (onConnected) onConnected(success);
      }
    } catch (error) {
      console.error("Connection request failed:", error);
      setMessage("Hive connection failed");
      setConnected(false);
      if (onConnected) onConnected(false);
    } finally {
      setLoading(false); // 👈 stop loading
    }
  };
 
  return (
    <div>
      <div style={{ marginBottom: "10px" }}>
        <label htmlFor="hive-url"><strong>Hive URL:</strong></label>
        <input
          id="hive-url"
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          style={{ display: "block", width: "100%", marginTop: 6 }}
        />
      </div>
 
      <div style={{ marginBottom: "10px" }}>
        <label htmlFor="hive-username"><strong>Username:</strong></label>
        <input
          id="hive-username"
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          style={{ display: "block", width: "100%", marginTop: 6 }}
        />
      </div>
 
      <div style={{ marginBottom: "10px" }}>
        <label htmlFor="hive-password"><strong>Password:</strong></label>
        <input
          id="hive-password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{ display: "block", width: "100%", marginTop: 6 }}
        />
      </div>
 
      <button
        onClick={connectToHive}
        disabled={connected || loading || !url.trim() || !username.trim() || !password.trim()}
      >
        {connected ? "Connected" : loading ? "Connecting..." : "Connect"}
      </button>
 
      {message && (
        <p
          style={{
            color: connected ? "green" : "red",
            fontWeight: "bold",
            marginTop: "10px",
          }}
        >
          {message}
        </p>
      )}
    </div>
  );
};
 
export default HiveConnection;