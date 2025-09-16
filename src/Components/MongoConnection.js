
// import React, { useState, useEffect } from 'react';
// import axios from 'axios';
// import { useAuth0 } from '@auth0/auth0-react';
// import './Conectiondb.css'; // reuse your existing styles
 
// const API_BASE = 'http://localhost:8080/api/transfer';
 
// const fileToBase64 = (file) => {
//   return new Promise((resolve, reject) => {
//     const reader = new FileReader();
//     reader.onload = () => resolve(reader.result.split(',')[1]);
//     reader.onerror = reject;
//     reader.readAsDataURL(file);
//   });
// };
 
// const MongoConnection = ({ onMongoConnected }) => {
//   const { getAccessTokenSilently } = useAuth0();
 
//   const [mongoCert, setMongoCert] = useState(null);
//   const [mongoUri, setMongoUri] = useState('');
//   const [mongoConnected, setMongoConnected] = useState(false);
//   const [mongoError, setMongoError] = useState(null);
 
//   const getAuthHeader = async () => {
//     const token = await getAccessTokenSilently();
//     return { Authorization: `Bearer ${token}` };
//   };
 
//   const uploadMongoCert = async () => {
//     if (!mongoCert) return;
//     const headers = await getAuthHeader();
//     const formData = new FormData();
//     formData.append('certificate', mongoCert);
//     await axios.post(`${API_BASE}/upload/mongo-certificate`, formData, { headers });
//   };
 
//   const connectMongo = async () => {
//     const headers = await getAuthHeader();
//     await axios.post(`${API_BASE}/connect-mongo`, { uri: mongoUri }, { headers });
//     setMongoConnected(true);
//     if (onMongoConnected) onMongoConnected(); // notify parent
//   };
 
//   const handleMongoSetup = async () => {
//     if (!mongoCert || !mongoUri) {
//       setMongoError('MongoDB certificate and URI are required');
//       return;
//     }
 
//     try {
//       setMongoError(null);
//       await uploadMongoCert();
//       await connectMongo();
 
//       // Convert cert to base64 and save in session storage
//       const mongoCertBase64 = await fileToBase64(mongoCert);
//       sessionStorage.setItem('mongoUri', mongoUri);
//       sessionStorage.setItem('mongoCert', mongoCertBase64);
 
//       console.log('MongoDB Details Saved:', { mongoUri, mongoCertBase64 });
//     } catch (error) {
//       setMongoError('Please check your MongoDB connection details');
//       setMongoConnected(false);
//     }
//   };
 
//   // Clear error on input change
//   useEffect(() => {
//     setMongoError(null);
//   }, [mongoUri, mongoCert]);
 
//   return (
//     <div style={{ border: '1px solid #ccc', padding: 20, borderRadius: 8 }}>
 
//       <input
//         type="file"
//         accept=".pem,.crt"
//         onChange={(e) => setMongoCert(e.target.files[0])}
//         disabled={mongoConnected}
//       />
//       <input
//         type="text"
//         placeholder="MongoDB URI"
//         value={mongoUri}
//         onChange={(e) => setMongoUri(e.target.value)}
//         disabled={mongoConnected}
//         style={{ width: '100%', marginTop: 8 }}
//       />
 
//       <button onClick={handleMongoSetup} disabled={mongoConnected} style={{ marginTop: 8 }}>
//         {mongoConnected ? 'Connected' : 'Upload & Connect'}
//       </button>
 
//       {mongoError && <div style={{ color: 'red', marginTop: 8 }}>{mongoError}</div>}
//     </div>
//   );
// };
 
// export default MongoConnection;






import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth0 } from '@auth0/auth0-react';
import './Conectiondb.css'; // reuse your existing styles

const API_BASE = 'http://localhost:8080/api/transfer';

const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

const MongoConnection = ({ onMongoConnected }) => {
  const { getAccessTokenSilently } = useAuth0();

  const [mongoCert, setMongoCert] = useState(null);
  const [mongoUri, setMongoUri] = useState('');
  const [mongoConnected, setMongoConnected] = useState(false);
  const [mongoError, setMongoError] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});

  const getAuthHeader = async () => {
    const token = await getAccessTokenSilently();
    return { Authorization: `Bearer ${token}` };
  };

  // Validate certificate file
  const validateCertificate = (file) => {
    if (!file) return "Certificate file is required";
    
    // Check file type
    const validExtensions = [".pem", ".crt", ".cert", ".cer", ".der"];
    const fileExtension = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();
    
    if (!validExtensions.includes(fileExtension)) {
      return "Invalid certificate file type. Please upload a .pem, .crt, .cert, .cer, or .der file";
    }
    
    // Check file size (max 1MB)
    if (file.size > 1024 * 1024) {
      return "Certificate file is too large. Maximum size is 1MB";
    }
    
    // Check if it's an image file by reading the first few bytes
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const arr = new Uint8Array(e.target.result).subarray(0, 4);
        let header = '';
        for (let i = 0; i < arr.length; i++) {
          header += arr[i].toString(16);
        }
        
        // Check for common image file signatures
        const imageSignatures = [
          '89504e47', // PNG
          'ffd8ffe0', // JPEG
          'ffd8ffe1', // JPEG
          'ffd8ffe2', // JPEG
          'ffd8ffe3', // JPEG
          'ffd8ffe8', // JPEG
          '47494638', // GIF
          '52494646', // WEBP
          '49492a00', // TIFF
          '4d4d002a'  // TIFF
        ];
        
        if (imageSignatures.includes(header)) {
          resolve("This appears to be an image file, not a certificate. Please upload a valid certificate file.");
        } else {
          resolve(""); // No error
        }
      };
      reader.readAsArrayBuffer(file.slice(0, 4)); // Only read first 4 bytes
    });
  };

  // Validate MongoDB URI
  const validateUri = (uri) => {
    if (!uri) return "MongoDB URI is required";
    
    // Basic MongoDB URI validation
    const mongoUriPattern = /^mongodb(\+srv)?:\/\/.+/;
    if (!mongoUriPattern.test(uri)) {
      return "Invalid MongoDB URI format. Should start with mongodb:// or mongodb+srv://";
    }
    
    return "";
  };

  const validateForm = async () => {
    const errors = {};
    
    // Validate certificate
    const certError = await validateCertificate(mongoCert);
    if (certError) errors.mongoCert = certError;
    
    // Validate URI
    const uriError = validateUri(mongoUri);
    if (uriError) errors.mongoUri = uriError;
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const uploadMongoCert = async () => {
    if (!mongoCert) return;
    const headers = await getAuthHeader();
    const formData = new FormData();
    formData.append('certificate', mongoCert);
    await axios.post(`${API_BASE}/upload/mongo-certificate`, formData, { headers });
  };

  const connectMongo = async () => {
    const headers = await getAuthHeader();
    await axios.post(`${API_BASE}/connect-mongo`, { uri: mongoUri }, { headers });
    setMongoConnected(true);
    if (onMongoConnected) onMongoConnected(); // notify parent
  };

  const handleMongoSetup = async () => {
    // Validate form before proceeding
    const isValid = await validateForm();
    if (!isValid) {
      setMongoError("Please fix the validation errors below");
      return;
    }

    try {
      setMongoError(null);
      await uploadMongoCert();
      await connectMongo();

      // Convert cert to base64 and save in session storage
      const mongoCertBase64 = await fileToBase64(mongoCert);
      sessionStorage.setItem('mongoUri', mongoUri);
      sessionStorage.setItem('mongoCert', mongoCertBase64);

      console.log('MongoDB Details Saved:', { mongoUri, mongoCertBase64 });
    } catch (error) {
      setMongoError('Failed to connect. Please check your MongoDB connection details');
      setMongoConnected(false);
    }
  };

  // Clear errors on input change
  useEffect(() => {
    setMongoError(null);
    setValidationErrors({});
  }, [mongoUri, mongoCert]);

  return (
    <div style={{ border: '1px solid #ccc', padding: 20, borderRadius: 8 }}>
      {/* Certificate File Input */}
      <label htmlFor="mongoCert"><strong>Choose Certificate File:</strong></label>
      <input
        id="mongoCert"
        type="file"
        accept=".pem,.crt,.cert,.cer,.der"
        onChange={(e) => setMongoCert(e.target.files[0])}
        disabled={mongoConnected}
        style={{ display: 'block', marginTop: 4, marginBottom: 4 }}
      />
      {validationErrors.mongoCert && (
        <div style={{ color: 'red', fontSize: '0.8rem', marginBottom: 8 }}>
          {validationErrors.mongoCert}
        </div>
      )}

      {/* MongoDB URI Input */}
      <label htmlFor="mongoUri"><strong>MongoDB URL:</strong></label>
      <input
        id="mongoUri"
        type="text"
        placeholder="mongodb://..."
        value={mongoUri}
        onChange={(e) => setMongoUri(e.target.value)}
        disabled={mongoConnected}
        style={{ width: '100%', marginTop: 4, marginBottom: 4 }}
      />
      {validationErrors.mongoUri && (
        <div style={{ color: 'red', fontSize: '0.8rem', marginBottom: 8 }}>
          {validationErrors.mongoUri}
        </div>
      )}

      {/* Connect Button */}
      <button onClick={handleMongoSetup} disabled={mongoConnected} style={{ marginBottom: 8 }}>
        {mongoConnected ? 'Connected' : 'Upload & Connect'}
      </button>

      {/* Error Message */}
      {mongoError && <div style={{ color: 'red', marginTop: 8 }}>{mongoError}</div>}
    </div>
  );
};

export default MongoConnection;