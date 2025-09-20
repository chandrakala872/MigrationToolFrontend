// import React, { useState, useEffect } from "react";
// import axios from "axios";
// import { useAuth0 } from "@auth0/auth0-react";
 
// const API_BASE = "http://localhost:8080/api/transfer";
 
// const fileToBase64 = (file) => {
//   return new Promise((resolve, reject) => {
//     const reader = new FileReader();
//     reader.onload = () => resolve(reader.result.split(",")[1]);
//     reader.onerror = reject;
//     reader.readAsDataURL(file);
//   });
// };
 
// const CouchbaseConnection1 = ({ onCouchConnected }) => {
//   const { getAccessTokenSilently } = useAuth0();
 
//   const [couchCert, setCouchCert] = useState(null);
//   const [couchUri, setCouchUri] = useState("");
//   const [username, setUsername] = useState("");
//   const [password, setPassword] = useState("");
//   const [bucketName, setBucketName] = useState("");
//   const [connected, setConnected] = useState(false);
//   const [error, setError] = useState("");
 
//   const getAuthHeader = async () => {
//     const token = await getAccessTokenSilently();
//     return { Authorization: `Bearer ${token}` };
//   };
 
//   const uploadCouchCert = async () => {
//     const headers = await getAuthHeader();
//     const formData = new FormData();
//     formData.append("certificate", couchCert);
//     await axios.post(`${API_BASE}/upload/couchbase-certificate`, formData, { headers });
//   };
 
//   const connectCouchbase = async () => {
//     const headers = await getAuthHeader();
//     await axios.post(
//       `${API_BASE}/connect-couchbase`,
//       { connectionString: couchUri, username, password, bucketName },
//       { headers }
//     );
//     setConnected(true);
//     onCouchConnected(); // notify parent
//   };
 
//   const handleConnect = async () => {
//     if (!couchCert || !couchUri || !username || !password || !bucketName) {
//       setError("⚠️ Please fill all fields and upload certificate.");
//       return;
//     }
 
//     try {
//       setError("");
//       await uploadCouchCert();
//       await connectCouchbase();
 
//       // Convert cert to base64 for storage
//       const couchCertBase64 = await fileToBase64(couchCert);
//       sessionStorage.setItem("couchUri", couchUri);
//       sessionStorage.setItem("couchCert", couchCertBase64);
//       sessionStorage.setItem("username", username);
//       sessionStorage.setItem("password", password);
//       sessionStorage.setItem("bucketName", bucketName);
//     } catch (err) {
//       setError("Failed to connect. Please check Couchbase details.");
//       setConnected(false);
//     }
//   };
 
//   // clear error on input change
//   useEffect(() => {
//     setError("");
//   }, [couchCert, couchUri, username, password, bucketName]);
 
//   return (
//   <div style={{ border: '1px solid #ccc', padding: 20, borderRadius: 8 }}>
//     {/* <h3>Connect to Couchbase</h3> */}
 
//     {/* Certificate File Input */}
//     <label htmlFor="couchCert"><strong>Choose Certificate File:</strong></label>
//     <input
//       id="couchCert"
//       type="file"
//       accept=".pem,.crt"
//       onChange={(e) => setCouchCert(e.target.files[0])}
//       disabled={connected}
//       style={{ display: 'block', marginTop: 4, marginBottom: 12 }}
//     />
 
//     {/* Couchbase Host */}
//     <label htmlFor="couchUri"><strong>Couchbase Host:</strong></label>
//     <input
//       id="couchUri"
//       type="text"
//       placeholder="e.g., couchbase://localhost"
//       value={couchUri}
//       onChange={(e) => setCouchUri(e.target.value)}
//       disabled={connected}
//       style={{ width: '100%', marginTop: 4, marginBottom: 12 }}
//     />
 
//     {/* Username */}
//     <label htmlFor="username"><strong>Username:</strong></label>
//     <input
//       id="username"
//       type="text"
//       placeholder="Enter Username"
//       value={username}
//       onChange={(e) => setUsername(e.target.value)}
//       disabled={connected}
//       style={{ width: '100%', marginTop: 4, marginBottom: 12 }}
//     />
 
//     {/* Password */}
//     <label htmlFor="password"><strong>Password:</strong></label>
//     <input
//       id="password"
//       type="password"
//       placeholder="Enter Password"
//       value={password}
//       onChange={(e) => setPassword(e.target.value)}
//       disabled={connected}
//       style={{ width: '100%', marginTop: 4, marginBottom: 12 }}
//     />
 
//     {/* Bucket Name */}
//     <label htmlFor="bucketName">Bucket Name:</label>
 
//     <input
//       id="bucketName"
//       type="text"
//       placeholder="Enter Bucket Name"
//       value={bucketName}
//       onChange={(e) => setBucketName(e.target.value)}
//       disabled={connected}
//       style={{ width: '100%', marginTop: 4, marginBottom: 12 }}
//     />
 
//     {/* Connect Button */}
//     <button onClick={handleConnect} disabled={connected} style={{ marginBottom: 8 }}>
//       {connected ? 'Connected' : 'Upload & Connect'}
//     </button>
 
//     {/* Error Message */}
//     {error && <div style={{ color: 'red', marginTop: 8 }}>{error}</div>}
//   </div>
// );
// };
 
// export default CouchbaseConnection1;



import React, { useState, useEffect } from "react";
import axios from "axios";
import { useAuth0 } from "@auth0/auth0-react";
 
const API_BASE = "http://localhost:8080/api/transfer";
 
const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};
 
const CouchbaseConnection1 = ({ onCouchConnected }) => {
  const { getAccessTokenSilently } = useAuth0();
 
  const [couchCert, setCouchCert] = useState(null);
  const [couchUri, setCouchUri] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [bucketName, setBucketName] = useState("");
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState("");
 
  const getAuthHeader = async () => {
    const token = await getAccessTokenSilently();
    return { Authorization: `Bearer ${token}` };
  };
 
  const uploadCouchCert = async () => {
    const headers = await getAuthHeader();
    const formData = new FormData();
    formData.append("certificate", couchCert);
    await axios.post(`${API_BASE}/upload/couchbase-certificate`, formData, { headers });
  };
 
  const connectCouchbase = async () => {
    const headers = await getAuthHeader();
    await axios.post(
      `${API_BASE}/connect-couchbase`,
      { connectionString: couchUri, username, password, bucketName },
      { headers }
    );
    setConnected(true);
    onCouchConnected(); // notify parent
  };
 
  const handleConnect = async () => {
    if (!couchCert || !couchUri || !username || !password || !bucketName) {
      setError("⚠️ Please fill all fields and upload certificate.");
      return;
    }
 
    try {
      setError("");
      await uploadCouchCert();
      await connectCouchbase();
 
      // Convert cert to base64 for storage
      const couchCertBase64 = await fileToBase64(couchCert);
      sessionStorage.setItem("couchUri", couchUri);
      sessionStorage.setItem("couchCert", couchCertBase64);
      sessionStorage.setItem("username", username);
      sessionStorage.setItem("password", password);
      sessionStorage.setItem("bucketName", bucketName);
    } catch (err) {
      setError("Failed to connect. Please check Couchbase details.");
      setConnected(false);
    }
  };
 
  // clear error on input change
  useEffect(() => {
    setError("");
  }, [couchCert, couchUri, username, password, bucketName]);
 
  return (
  <div style={{ border: '1px solid #ccc', padding: 20, borderRadius: 8 }}>
    {/* <h3>Connect to Couchbase</h3> */}
 
    {/* Certificate File Input */}
    <label htmlFor="couchCert"><strong>Choose Certificate File:</strong></label>
    <input
      id="couchCert"
      type="file"
      accept=".pem,.crt"
      onChange={(e) => setCouchCert(e.target.files[0])}
      disabled={connected}
      style={{ display: 'block', marginTop: 4, marginBottom: 12 }}
    />
 
    {/* Couchbase Host */}
    <label htmlFor="couchUri"><strong>Couchbase Host:</strong></label>
    <input
      id="couchUri"
      type="text"
      placeholder="e.g., couchbase://localhost"
      value={couchUri}
      onChange={(e) => setCouchUri(e.target.value)}
      disabled={connected}
      style={{ width: '100%', marginTop: 4, marginBottom: 12 }}
    />
 
    {/* Username */}
    <label htmlFor="username"><strong>Username:</strong></label>
    <input
      id="username"
      type="text"
      placeholder="Enter Username"
      value={username}
      onChange={(e) => setUsername(e.target.value)}
      disabled={connected}
      style={{ width: '100%', marginTop: 4, marginBottom: 12 }}
    />
 
    {/* Password */}
    <label htmlFor="password"><strong>Password:</strong></label>
    <input
      id="password"
      type="password"
      placeholder="Enter Password"
      value={password}
      onChange={(e) => setPassword(e.target.value)}
      disabled={connected}
      style={{ width: '100%', marginTop: 4, marginBottom: 12 }}
    />
 
    {/* Bucket Name */}
    <label htmlFor="bucketName">Bucket Name:</label>
 
    <input
      id="bucketName"
      type="text"
      placeholder="Enter Bucket Name"
      value={bucketName}
      onChange={(e) => setBucketName(e.target.value)}
      disabled={connected}
      style={{ width: '100%', marginTop: 4, marginBottom: 8 }}
    />
 
    {/* Connect Button */}
    <button onClick={handleConnect} disabled={connected} style={{ marginBottom: 8 }}>
      {connected ? 'Connected' : 'Upload & Connect'}
    </button>
 
    {/* Error Message */}
    {error && <div style={{ color: 'red', marginTop: 8 }}>{error}</div>}
  </div>
);
};
 
export default CouchbaseConnection1;
