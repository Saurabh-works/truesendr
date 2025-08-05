
import React, { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  NavLink,
  Navigate
} from "react-router-dom";
import SingleValidator from "./Components/SingleValidator";
import BulkValidator from "./Components/BulkValidator";
import Dashboard from "./Components/Dashboard";
import Contacts from "./Components/Contacts";
import Campaigns from "./Components/Campaigns";
import Login from "./Components/Login";
import Loader from "./Components/Loader";           
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./App.css";
import HeaderBar from "./Components/HeaderBar";
import mascot from "./assets/Mascot.png";
import MailPreview from "./Components/MailPreview";

const App = () => {
  const [collapsed]     = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loggedInUser, setLoggedInUser] = useState("");
  const [perms, setPerms] = useState([]);
  const [showLoader, setShowLoader] = useState(false); 

  // clear on refresh & confirm exit
  // useEffect(() => {
  //   localStorage.removeItem("isLoggedIn");
  //   localStorage.removeItem("loggedInUser");
  //   setIsLoggedIn(false);

  //   const handleBeforeUnload = (e) => {
  //     e.preventDefault();
  //     e.returnValue = "Do you really wanna exit?";
  //   };
  //   window.addEventListener("beforeunload", handleBeforeUnload);
  //   return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  // }, []);


  // to stop clear on refresh & confirm exit
  useEffect(() => {
  const savedLogin = localStorage.getItem("isLoggedIn");
  const savedUser = localStorage.getItem("loggedInUser");
  const savedPerms = JSON.parse(localStorage.getItem("userPerms") || "[]");

  if (savedLogin === "true" && savedUser) {
    setIsLoggedIn(true);
    setLoggedInUser(savedUser);
    setPerms(savedPerms);
    // You can optionally set permissions if stored too
  }

  const handleBeforeUnload = (e) => {
    e.preventDefault();
    e.returnValue = "Do you really wanna exit?";
  };
  window.addEventListener("beforeunload", handleBeforeUnload);
  return () => window.removeEventListener("beforeunload", handleBeforeUnload);
}, []);

//....................................................................................................

  // theme toggle
  useEffect(() => {
    document.documentElement.setAttribute(
      "data-theme",
      darkMode ? "dark" : "light"
    );
  }, [darkMode]);

  const handleLogin = (username, permissions) => {
    setLoggedInUser(username);
    setPerms(permissions);
    setIsLoggedIn(true);
    setShowLoader(true);                             // ← start loader
    localStorage.setItem("isLoggedIn", "true");
    localStorage.setItem("loggedInUser", username);
    localStorage.setItem("userPerms", JSON.stringify(permissions));      // this line add by saurabh, for saving perams

    setTimeout(() => {
      setShowLoader(false);                          // ← hide loader after delay
    }, 1500);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setLoggedInUser("");
    setPerms([]);
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("loggedInUser");
    localStorage.removeItem("userPerms");           // this line is add by saurabh for log out params
  };

  // show login until authenticated
  if (!isLoggedIn) {
    return <Login onLogin={handleLogin} />;
  }

  // show loader overlay immediately after login
  if (showLoader) {
    return <Loader />;
  }

  return (
    <Router>
      <div className="app-container">
        {/* Sidebar */}
        <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
          <div className="sidebar-title vertical-title">
            <img src={mascot} alt="Mascot" className="mascot-logo" />
            <span className="title-text">TrueSendr</span>
          </div>
          <nav className="nav-links">
            <NavLink to="/dashboard" className={({ isActive }) => isActive ? "active" : ""}>
              📊 Dashboard
            </NavLink>
            {perms.includes("single") && (
              <NavLink to="/single" className={({ isActive }) => isActive ? "active" : ""}>
                📩 Single Validation
              </NavLink>
            )}
            {perms.includes("bulk") && (
              <NavLink to="/bulk" className={({ isActive }) => isActive ? "active" : ""}>
                📁 Bulk Validation
              </NavLink>
            )}
            <NavLink to="/contacts" className={({ isActive }) => isActive ? "active" : ""}>
              📇 Contacts
            </NavLink>
            <NavLink to="/campaigns" className={({ isActive }) => isActive ? "active" : ""}>
              📢 Campaigns
            </NavLink>
            <NavLink to="/previews" className={({ isActive }) => isActive ? "active" : ""}>
          💌 Templates
            </NavLink>
          </nav>
        </aside>
    
        {/* Content Area */}
        <div className="content-area">
          <HeaderBar onLogout={handleLogout} username={loggedInUser} />

          <main className="main-content">
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route
                path="/single"
                element={
                  perms.includes("single") ? <SingleValidator /> : <Navigate to="/dashboard" replace />
                }
              />
              <Route
                path="/bulk"
                element={
                  perms.includes("bulk") ? <BulkValidator /> : <Navigate to="/dashboard" replace />
                }
              />
              <Route path="/contacts" element={<Contacts />} />
              <Route path="/campaigns" element={<Campaigns />} />
              <Route path="/previews" element={<MailPreview />} />
            </Routes>
          </main>
        </div>
      </div>

      <ToastContainer
        position="top-right"
        autoClose={4000}
        pauseOnHover
        hideProgressBar={false}
        newestOnTop={false}
        theme={darkMode ? "dark" : "light"}
      />
    </Router>
  );
};

export default App;
