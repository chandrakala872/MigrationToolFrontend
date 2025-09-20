
 
 
import React, { useState } from "react";
 
const CouchbaseConnection = ({ onConnected }) => {
  const [url, setUrl] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(false);
 
  const connectToCouchbase = async () => {
    if (!url || !username || !password) {
      setMessage("❌ Please fill all Couchbase fields");
      setConnected(false);
      onConnected(false);
      return;
    }
 
    setLoading(true); // 👈 show "Connecting..."
    setMessage("");
 
    try {
      const response = await fetch(
        `http://localhost:8080/api/couchbase/connect?url=${encodeURIComponent(url)}&username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`,
        { method: "POST" }
      );
 
      const text = await response.text();
      console.log("Couchbase Backend Response:", text);
 
      const lowerText = text.toLowerCase();
 
      let isSuccess = lowerText.includes("connected") && lowerText.includes("successfully");
      let isAuthError = lowerText.includes("authentication failure") || lowerText.includes("invalid credentials");
      let isTimeout = lowerText.includes("waituntilready") || lowerText.includes("timed out");
      let isOffline = lowerText.includes("offline") || lowerText.includes("unreachable");
 
      if (isSuccess) {
        setMessage(" Connected to Couchbase successfully.");
        setConnected(true);
        onConnected(true);
      } else if (isAuthError) {
        setMessage(" Invalid username or password.");
        setConnected(false);
        onConnected(false);
      } else if (isTimeout || isOffline) {
        setMessage(" Unable to connect to Couchbase.");
        setConnected(false);
        onConnected(false);
      } else {
        setMessage(text); // unknown response
        setConnected(false);
        onConnected(false);
      }
    } catch (error) {
      console.error("Error connecting to Couchbase:", error);
      setMessage("Connection error: Server is unreachable or down.");
      setConnected(false);
      onConnected(false);
    } finally {
      setLoading(false); // 👈 stop loading
    }
  };
 
  return (
    <div>
      <div style={{ marginBottom: "10px" }}>
        <label><strong>Couchbase URL:</strong></label>
        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Couchbase URL"
          style={{ display: "block", width: "100%", marginTop: 6 }}
        />
      </div>
 
      <div style={{ marginBottom: "10px" }}>
        <label><strong>Username:</strong></label>
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Username"
          style={{ display: "block", width: "100%", marginTop: 6 }}
        />
      </div>
 
      <div style={{ marginBottom: "10px" }}>
        <label><strong>Password:</strong></label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          style={{ display: "block", width: "100%", marginTop: 6 }}
        />
      </div>
 
      <button onClick={connectToCouchbase} disabled={connected || loading}>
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
 
export default CouchbaseConnection;
 
 