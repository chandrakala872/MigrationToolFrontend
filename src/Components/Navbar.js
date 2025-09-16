


// // this navbar is working
// import React, { useState } from "react";
// import { Link, useLocation } from "react-router-dom";
// import { useAuth0 } from "@auth0/auth0-react";
// import "./Navbar.css";

// const Navbar = () => {
//   const location = useLocation();
//   const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
//   const { loginWithRedirect, logout, isAuthenticated, user, getAccessTokenSilently } = useAuth0();

//   const handleLogin = () => {
//     loginWithRedirect({
//       authorizationParams: {
//         redirect_uri: "http://localhost:3000",  // Redirect back to the home page after login
//       },
//       appState: {
//         returnTo: location.pathname, // Return to the current page after login
//       },
//     });
//   };

//   const handleLogout = () => {
//     logout({
//       logoutParams: {
//         returnTo: window.location.origin,  // Redirect back to the home page after logout
//       },
//     });
//   };

//   const handleProfile = async () => {
//     try {
//       const token = await getAccessTokenSilently();  // Get the Auth0 access token
//       console.log("Access Token:", token);
//       alert("Access Token: " + token);  // Display the access token (can be used for making secure API calls)
//     } catch (error) {
//       console.error("Error fetching token:", error);
//     }
//   };

//   return (
//     <nav className="navbar">
//       <div className="navbar-left">
//         <img
//           src="https://cdn.prod.website-files.com/6393835bb435c428e5b6a54a/6393841f01ab88522a2396b9_Techstar%20Logo%20(1)%20(1).png"
//           alt="Logo"
//           className="navbar-logo"
//         />
//         <h1 className="navbar-title">NoSQL Database Migration</h1>
//       </div>

//       <div className={`navbar-menu ${isMobileMenuOpen ? "active" : ""}`}>
//         {/* Main navigation links */}
//         {/* <Link
//           to="/"
//           className={`navbar-item ${location.pathname === "/" ? "active-link" : ""}`}
//           onClick={() => setMobileMenuOpen(false)}
//         >
//           Dashboard
//         </Link> */}
//         <Link
//           to="/migration-wizard"
//           className={`navbar-item ${location.pathname === "/migration-wizard" ? "active-link" : ""}`}
//           onClick={() => setMobileMenuOpen(false)}
//         >
//           Migration
//         </Link>
//         <Link
//           to="/settings"
//           className={`navbar-item ${location.pathname === "/settings" ? "active-link" : ""}`}
//           onClick={() => setMobileMenuOpen(false)}
//         >
//           Settings
//         </Link>

//         {/* Auth links (Login, Profile, Logout) */}
//         {isAuthenticated ? (
//           <>
//             <Link
//               to="/profile"
//               className={`navbar-item ${location.pathname === "/profile" ? "active-link" : ""}`}
//               onClick={() => setMobileMenuOpen(false)}
//             >
//               Profile
//             </Link>
//             <span
//               className="navbar-item logout-link"
//               onClick={handleLogout}
//             >
//               Logout
//             </span>
//             <span
//               className="navbar-item"
//               onClick={handleProfile}
//             >
//               Get Token
//             </span>
//           </>
//         ) : (
//           <span
//             className="navbar-item login-link"
//             onClick={handleLogin}
//           >
//             Login
//           </span>
//         )}
//       </div>

//       <div className="mobile-menu-icon" onClick={() => setMobileMenuOpen(!isMobileMenuOpen)}>
//         <div className={`bar ${isMobileMenuOpen ? "change" : ""}`}></div>
//         <div className={`bar ${isMobileMenuOpen ? "change" : ""}`}></div>
//         <div className={`bar ${isMobileMenuOpen ? "change" : ""}`}></div>
//       </div>
//     </nav>
//   );
// };

// export default Navbar;



// // import React, { useState } from "react";
// // import { Link, useLocation } from "react-router-dom";
// // import { useAuth0 } from "@auth0/auth0-react";
// // import "./Navbar.css";
 
// // const Navbar = () => {
// //   const location = useLocation();
// //   const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
// //   const { loginWithRedirect, logout, isAuthenticated, getAccessTokenSilently } = useAuth0();
 
// //   const handleLogin = () => {
// //     loginWithRedirect({
// //       authorizationParams: {
// //         redirect_uri: "http://localhost:3000",
// //       },
// //       appState: {
// //         returnTo: location.pathname,
// //       },
// //     });
// //   };
 
// //   const handleLogout = () => {
// //     logout({
// //       logoutParams: {
// //         returnTo: window.location.origin,
// //       },
// //     });
// //   };
 
// //   const handleProfile = async () => {
// //     try {
// //       const token = await getAccessTokenSilently();
// //       console.log("Access Token:", token);
// //       alert("Access Token: " + token);
// //     } catch (error) {
// //       console.error("Error fetching token:", error);
// //     }
// //   };
 
// //   return (
// //     <nav className="navbar">
// //       <div className="navbar-left">
// //         <img
// //           src="https://cdn.prod.website-files.com/6393835bb435c428e5b6a54a/6393841f01ab88522a2396b9_Techstar%20Logo%20(1)%20(1).png"
// //           alt="Logo"
// //           className="navbar-logo"
// //         />
// //         <h1 className="navbar-title">NoSQL Database Migration</h1>
// //       </div>
 
// //       <div className={`navbar-menu ${isMobileMenuOpen ? "active" : ""}`}>
// //         {/* Dropdown for Migration */}
// //         <div className="navbar-item dropdown">
// //           <span className="dropdown-title">Migration ▾</span>
// //           <div className="dropdown-content">
// //             <Link
// //               to="/migration/mongodb"
// //               className={`dropdown-item ${location.pathname === "/migration/mongodb" ? "active-link" : ""}`}
// //               onClick={() => setMobileMenuOpen(false)}
// //             >
// //               MongoDB
// //             </Link>
// //             <Link
// //               to="/migration/hive"
// //               className={`dropdown-item ${location.pathname === "/migration/hive" ? "active-link" : ""}`}
// //               onClick={() => setMobileMenuOpen(false)}
// //             >
// //               Hive
// //             </Link>
// //           </div>
// //         </div>
 
// //         <Link
// //           to="/settings"
// //           className={`navbar-item ${location.pathname === "/settings" ? "active-link" : ""}`}
// //           onClick={() => setMobileMenuOpen(false)}
// //         >
// //           Settings
// //         </Link>
 
// //         {/* Auth links */}
// //         {isAuthenticated ? (
// //           <>
// //             <Link
// //               to="/profile"
// //               className={`navbar-item ${location.pathname === "/profile" ? "active-link" : ""}`}
// //               onClick={() => setMobileMenuOpen(false)}
// //             >
// //               Profile
// //             </Link>
// //             <span className="navbar-item logout-link" onClick={handleLogout}>
// //               Logout
// //             </span>
// //             <span className="navbar-item" onClick={handleProfile}>
// //               Get Token
// //             </span>
// //           </>
// //         ) : (
// //           <span className="navbar-item login-link" onClick={handleLogin}>
// //             Login
// //           </span>
// //         )}
// //       </div>
 
// //       <div
// //         className="mobile-menu-icon"
// //         onClick={() => setMobileMenuOpen(!isMobileMenuOpen)}
// //       >
// //         <div className={`bar ${isMobileMenuOpen ? "change" : ""}`}></div>
// //         <div className={`bar ${isMobileMenuOpen ? "change" : ""}`}></div>
// //         <div className={`bar ${isMobileMenuOpen ? "change" : ""}`}></div>
// //       </div>
// //     </nav>
// //   );
// // };
 
// // export default Navbar;






 
// // src/Components/Navbar.js
// import React, { useState } from "react";
// import { Link, useLocation } from "react-router-dom";
// import { useAuth0 } from "@auth0/auth0-react";
// import "./Navbar.css";
 
// const Navbar = () => {
//   const location = useLocation();
//   const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
//   const { loginWithRedirect, logout, isAuthenticated } = useAuth0();
 
//   const handleLogin = () => {
//     loginWithRedirect({
//       authorizationParams: {
//         redirect_uri: window.location.origin,
//       },
//       appState: {
//         returnTo: location.pathname, // Return to current page after login
//       },
//     });
//   };
 
//   const handleLogout = () => {
//     logout({
//       logoutParams: {
//         returnTo: window.location.origin,
//       },
//     });
//   };
 
//   return (
//     <nav className="navbar">
//       <div className="navbar-left">
//         <img
//           src="https://cdn.prod.website-files.com/6393835bb435c428e5b6a54a/6393841f01ab88522a2396b9_Techstar%20Logo%20(1)%20(1).png"
//           alt="Logo"
//           className="navbar-logo"
//         />
//         <h1 className="navbar-title">NoSQL Database Migration</h1>
//       </div>
 
//       <div className={`navbar-menu ${isMobileMenuOpen ? "active" : ""}`}>
//         {/* Main navigation links */}
//         <Link
//           to="/"
//           className={`navbar-item ${
//             location.pathname === "/" ? "active-link" : ""
//           }`}
//           onClick={() => setMobileMenuOpen(false)}
//         >
//           Dashboard
//         </Link>
//         <Link
//           to="/migration-wizard"
//           className={`navbar-item ${
//             location.pathname === "/migration-wizard" ? "active-link" : ""
//           }`}
//           onClick={() => setMobileMenuOpen(false)}
//         >
//           Migration
//         </Link>
//         <Link
//           to="/settings"
//           className={`navbar-item ${
//             location.pathname === "/settings" ? "active-link" : ""
//           }`}
//           onClick={() => setMobileMenuOpen(false)}
//         >
//           Settings
//         </Link>
 
//         {/* Auth links */}
//         {isAuthenticated ? (
//           <>
//             <Link
//               to="/profile"
//               className={`navbar-item ${
//                 location.pathname === "/profile" ? "active-link" : ""
//               }`}
//               onClick={() => setMobileMenuOpen(false)}
//             >
//               Profile
//             </Link>
//             <span
//               className="navbar-item logout-link"
//               onClick={handleLogout}
//             >
//               Logout
//             </span>
//           </>
//         ) : (
//           <span
//             className="navbar-item login-link"
//             onClick={handleLogin}
//           >
//             Login
//           </span>
//         )}
//       </div>
 
//       <div className="mobile-menu-icon" onClick={() => setMobileMenuOpen(!isMobileMenuOpen)}>
//         <div className={`bar ${isMobileMenuOpen ? "change" : ""}`}></div>
//         <div className={`bar ${isMobileMenuOpen ? "change" : ""}`}></div>
//         <div className={`bar ${isMobileMenuOpen ? "change" : ""}`}></div>
//       </div>
//     </nav>
//   );
// };
 
// export default Navbar;
 
//  these code should working with the hive 
 
// import React, { useState } from "react";
// import { Link, useLocation } from "react-router-dom";
// import { useAuth0 } from "@auth0/auth0-react";
// import "./Navbar.css";
// import MongoDBLogo from "./assets/MongoDB-Logo.png";
// import HiveLogo from "./assets/Hive_logo.png";
 
 

 
// const Navbar = () => {
//   const location = useLocation();
//   const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
//   const { loginWithRedirect, logout, isAuthenticated, getAccessTokenSilently } =
//     useAuth0();
 
//   const handleLogin = () => {
//     loginWithRedirect({
//       authorizationParams: { redirect_uri: "http://localhost:3000" },
//       appState: { returnTo: location.pathname },
//     });
//   };
 
//   const handleLogout = () => {
//     logout({ logoutParams: { returnTo: window.location.origin } });
//   };
 
//   const handleProfile = async () => {
//     try {
//       const token = await getAccessTokenSilently();
//       console.log("Access Token:", token);
//       alert("Access Token: " + token);
//     } catch (error) {
//       console.error("Error fetching token:", error);
//     }
//   };
 
//   return (
//     <nav className="navbar">
//       {/* LEFT SIDE - Always Visible */}
//       <div className="navbar-left">
//         <img
//           src="https://cdn.prod.website-files.com/6393835bb435c428e5b6a54a/6393841f01ab88522a2396b9_Techstar%20Logo%20(1)%20(1).png"
//           alt="Logo"
//           className="navbar-logo"
//         />
//         <h1 className="navbar-title">NoSQL Database Migration</h1>
//       </div>
 
//       {/* RIGHT SIDE - Conditionally Rendered */}
//       <div className={`navbar-menu ${isMobileMenuOpen ? "active" : ""}`}>
//         {isAuthenticated ? (
//           <>
//             {/* Dashboard button removed */}
 
//             {/* Migration dropdown */}
//             <div className="dropdown">
//               <span className="nav-link dropbtn">
//                 Migration <span className="arrow">▼</span>
//               </span>
//               <div className="dropdown-content">
//                 {/* MongoDB link */}
//                 <Link to="/migration/mongodb" className="dropdown-item">
//                   <img
//                     src={MongoDBLogo}
//                     alt="MongoDB"
//                     className="dropdown-icon"
//                   />
//                   MongoDB
//                 </Link>
 
//                 {/* Hive link */}
//                 <Link to="/migration/hive" className="dropdown-item">
//                   <img src={HiveLogo} alt="Hive" className="dropdown-icon" />
//                   Hive
//                 </Link>
//               </div>
//             </div>
 
//             <Link to="/settings" className="nav-link">
//               Settings
//             </Link>
//             <Link to="/profile" className="nav-link">
//               Profile
//             </Link>
//             <span className="nav-link" onClick={handleLogout}>
//               Logout
//             </span>
//             <span className="nav-link" onClick={handleProfile}>
//               Get Token
//             </span>
//           </>
//         ) : (
//           <span className="nav-link" onClick={handleLogin}>
//             Login
//           </span>
//         )}
//       </div>
 
//       {/* Mobile menu icon */}
//       <div
//         className="mobile-menu-icon"
//         onClick={() => setMobileMenuOpen(!isMobileMenuOpen)}
//       >
//         <div className={`bar ${isMobileMenuOpen ? "change" : ""}`}></div>
//         <div className={`bar ${isMobileMenuOpen ? "change" : ""}`}></div>
//         <div className={`bar ${isMobileMenuOpen ? "change" : ""}`}></div>
//       </div>
//     </nav>
//   );
// };
 
// export default Navbar;



import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";
import "./Navbar.css";
import MongoDBLogo from "./assets/MongoDB-Logo.png";
import HiveLogo from "./assets/Hive_logo.png";
import GemFireLogo from "./assets/Gemfire_logo.png";  // 🔹 Add GemFire logo
import HBaseLogo from "./assets/Hbase_logo.png";      // 🔹 Add HBase logo
 
const Navbar = () => {
  const location = useLocation();
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { loginWithRedirect, logout, isAuthenticated, getAccessTokenSilently } =
    useAuth0();
 
  const handleLogin = () => {
    loginWithRedirect({
      authorizationParams: { redirect_uri: "http://localhost:3000" },
      appState: { returnTo: location.pathname },
    });
  };
 
  const handleLogout = () => {
    logout({ logoutParams: { returnTo: window.location.origin } });
  };
 
  const handleProfile = async () => {
    try {
      const token = await getAccessTokenSilently();
      console.log("Access Token:", token);
      alert("Access Token: " + token);
    } catch (error) {
      console.error("Error fetching token:", error);
    }
  };
 
  return (
    <nav className="navbar">
      {/* LEFT SIDE - Always Visible */}
      <div className="navbar-left">
        <img
          src="https://cdn.prod.website-files.com/6393835bb435c428e5b6a54a/6393841f01ab88522a2396b9_Techstar%20Logo%20(1)%20(1).png"
          alt="Logo"
          className="navbar-logo"
        />
        <h1 className="navbar-title">NoSQL Database Migration</h1>
      </div>
 
      {/* RIGHT SIDE - Conditionally Rendered */}
      <div className={`navbar-menu ${isMobileMenuOpen ? "active" : ""}`}>
        {isAuthenticated ? (
          <>
            {/* Migration dropdown */}
            <div className="dropdown">
              <span className="nav-link dropbtn">
                Migration <span className="arrow">▼</span>
              </span>
              <div className="dropdown-content">
                     {/* GemFire link */}
                <Link to="/migration/gemfire" className="dropdown-item">
                  <img
                    src={GemFireLogo}
                    alt="GemFire"
                    className="dropdown-icon"
                  />
                  GemFire
                </Link>
 
                  {/* HBase link */}
                <Link to="/migration/hbase" className="dropdown-item">
                  <img
                    src={HBaseLogo}
                    alt="HBase"
                    className="dropdown-icon"
                  />
                  HBase
                </Link>
 
                 {/* Hive link */}
                <Link to="/migration/hive" className="dropdown-item">
                  <img src={HiveLogo} alt="Hive" className="dropdown-icon" />
                  Hive
                </Link>
 
                {/* MongoDB link */}
                <Link to="/migration/mongodb" className="dropdown-item">
                  <img
                    src={MongoDBLogo}
                    alt="MongoDB"
                    className="dropdown-icon"
                  />
                  MongoDB
                </Link>
              </div>
            </div>
 
            <Link to="/settings" className="nav-link">
              Settings
            </Link>
            <Link to="/profile" className="nav-link">
              Profile
            </Link>
            <span className="nav-link" onClick={handleLogout}>
              Logout
            </span>
            <span className="nav-link" onClick={handleProfile}>
              Get Token
            </span>
          </>
        ) : (
          <span className="nav-link" onClick={handleLogin}>
            Login
          </span>
        )}
      </div>
 
      {/* Mobile menu icon */}
      <div
        className="mobile-menu-icon"
        onClick={() => setMobileMenuOpen(!isMobileMenuOpen)}
      >
        <div className={`bar ${isMobileMenuOpen ? "change" : ""}`}></div>
        <div className={`bar ${isMobileMenuOpen ? "change" : ""}`}></div>
        <div className={`bar ${isMobileMenuOpen ? "change" : ""}`}></div>
      </div>
    </nav>
  );
};
 
export default Navbar
 
