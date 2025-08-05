// import React from "react";
// import { useLocation } from "react-router-dom";
// import { FaUserCircle } from "react-icons/fa";
// import "./HeaderBar.css";

// const HeaderBar = () => {
//   const location = useLocation();

//   const getTitle = () => {
//     // if (location.pathname === "/dashboard") return "📊 Dashboard";
//     // if (location.pathname === "/bulk") return "📁 Bulk Validation";
//     // return "📧 Single Email Validation";
//   };

//   return (
//     <header className="header-bar sleek-header">
//       <div className="header-left">
//         <h2>{getTitle()}</h2>
//       </div>
//       <div className="header-right">
//         <span className="user-greeting">Hi, User</span>
//         <FaUserCircle className="user-icon" />
//       </div>
//     </header>
//   );
// };

// export default HeaderBar;


import React from "react";
import { useLocation } from "react-router-dom";
import { FaUserCircle } from "react-icons/fa";
import "./HeaderBar.css";

const HeaderBar = ({ onLogout, username }) => {
  const location = useLocation();

  const getTitle = () => {
    // if (location.pathname === "/dashboard") return "📊 Dashboard";
    // if (location.pathname === "/bulk") return "📁 Bulk Validation";
    // if (location.pathname === "/single") return "📧 Single Email Validation";
    // return "";
  };

  return (
    <header className="header-bar sleek-header">
      <div className="header-left">
        <h2>{getTitle()}</h2>
      </div>

      <div className="header-right">
  <FaUserCircle className="user-icon" />
  <span className="user-greeting">Hi, {username}</span>

  {/* Divider */}
  <div className="vertical-divider"></div>

  <button className="logout-btn" onClick={onLogout}>Logout</button>
</div>

    </header>
  );
};

export default HeaderBar;

