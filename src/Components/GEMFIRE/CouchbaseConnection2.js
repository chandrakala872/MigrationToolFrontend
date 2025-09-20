

import React, { useState } from "react";
 
const CouchbaseConnection2 = ({ onConnected }) => {
  const [connectionString, setConnectionString] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [bucket, setBucket] = useState("");
  const [certificate, setCertificate] = useState(null);
  const [message, setMessage] = useState("");
  const [connected, setConnected] = useState(false);
 
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        // Convert file to Base64 → backend will decode to byte[]
        const base64String = reader.result.split(",")[1];
        setCertificate(base64String);
      };
      reader.readAsDataURL(file);
    }
  };
 
  const connectToCouchbase = async () => {
    setMessage("Connecting...");
    try {
      const body = {
        connectionString,
        username,
        password,
        bucket,
        certificate: certificate ? certificate : null,
      };
 
      const response = await fetch(
        "http://localhost:8080/api/geode/couchbase/connect",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
        }
      );
 
      const data = await response.json();
      console.log("Response from backend:", data);
 
      setMessage(data.message || "Unknown response");
      setConnected(data.connected || false);
 
      if (onConnected) {
        onConnected(data.connected || false);
      }
    } catch (error) {
      console.error("Connection error:", error);
      setMessage("Connection request failed");
      setConnected(false);
      if (onConnected) {
        onConnected(false);
      }
    }
  };
 
  return (
    <div>
      <div style={{ marginBottom: "10px" }}>
        <label><strong>Connection String:</strong></label>
        <input
          type="text"
          placeholder="couchbase://127.0.0.1 or couchbases://<cloud-endpoint>"
          value={connectionString}
          onChange={(e) => setConnectionString(e.target.value)}
          style={{ display: "block", marginTop: "0px" }}
        />
      </div>
 
      <div style={{ marginBottom: "10px" }}>
        <label><strong>Username:</strong></label>
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          style={{ display: "block", marginTop: "0px" }}
        />
      </div>
 
      <div style={{ marginBottom: "10px" }}>
        <label><strong>Password:</strong></label>
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{ display: "block", marginTop: "0px" }}
        />
      </div>
 
      <div style={{ marginBottom: "10px" }}>
        <label><strong>Bucket:</strong></label>
        <input
          type="text"
          placeholder="Bucket name"
          value={bucket}
          onChange={(e) => setBucket(e.target.value)}
          style={{ display: "block", marginTop: "0px" }}
        />
      </div>
 
      {/* <div style={{ marginBottom: "10px" }}>
        <label><strong>Certificate (optional):</strong></label>
        <input type="file" accept=".pem,.crt" onChange={handleFileChange} />
      </div> */}
 
      <button onClick={connectToCouchbase}>Connect</button>
 
      {message && (
        <p style={{ marginTop: "10px" }}>
          {message}
        </p>
      )}
    </div>
  );
};
 
export default CouchbaseConnection2;