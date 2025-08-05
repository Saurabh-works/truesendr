// import React, { useState } from "react";
// import axios from "axios";
// import "./Login.css"; // We'll write this next
// import { FaEnvelope, FaLock } from "react-icons/fa";
// import logo from "../assets/Mascot.png"

// const Login = ({ onLogin }) => {
//   const [username, setUsername] = useState("");
//   const [password, setPassword] = useState("");
//   const [error, setError] = useState("");

//   const handleLogin = async () => {
//     try {
//       const res = await axios.post("http://localhost:5000/login", {
//         username,
//         password,
//       });

//       if (res.data.success) {
//         onLogin(username);
//       } else {
//         setError("Invalid username or password");
//       }
//     } catch (err) {
//       setError("Invalid username or password");
//     }
//   };

//   return (
//     <div className="login-page">
//       <form className="login-box" onSubmit={(e) => { e.preventDefault(); handleLogin(); }}>
//   <img src={logo} alt="App Logo" className="login-logo" />
//   <h2>Sign in with email</h2>
//   <p className="subtitle">Enter your credentials to continue</p>

//   <div className="input-wrapper">
//     <FaEnvelope className="input-icon" />
//     <input
//       type="text"
//       placeholder="Username"
//       value={username}
//       onChange={(e) => setUsername(e.target.value)}
//     />
//   </div>

//   <div className="input-wrapper">
//     <FaLock className="input-icon" />
//     <input
//       type="password"
//       placeholder="Password"
//       value={password}
//       onChange={(e) => setPassword(e.target.value)}
//     />
//   </div>

//   {error && <p className="error-text">{error}</p>}

//   <button className="login-btn" type="submit">
//     Get Started
//   </button>
// </form>

//     </div>
//   );
// };

// export default Login;



import React, { useState } from "react";
import axios from "axios";
import "./Login.css";
import { FaEnvelope, FaLock } from "react-icons/fa";
import logo from "../assets/Mascot.png";

const Login = ({ onLogin }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const BASE_URL = process.env.REACT_APP_API_URL;


  const handleLogin = async () => {
    setIsSubmitting(true);
    setError("");

    try {
      const res = await axios.post(`${BASE_URL}/login`, {
        username,
        password,
        headers: { "ngrok-skip-browser-warning": "true" }
      });

      if (res.data.success) {
        const perms = res.data.permissions || [];
        // Keep the loading animation, then call onLogin with perms
        setTimeout(() => {
          onLogin(username, perms);
        }, 1200);
      } else {
        setIsSubmitting(false);
        setError("Invalid username or password. Please contact Admin.");
      }
    } catch (err) {
      setIsSubmitting(false);
      setError("Invalid username or password. Please contact Admin.");
    }
  };

  return (
    <div className="login-page">
      <form
        className={`login-box ${isSubmitting ? "login-animating" : ""}`}
        onSubmit={(e) => {
          e.preventDefault();
          handleLogin();
        }}
      >
        <img src={logo} alt="App Logo" className="login-logo" />
        <h1>TrueSendr</h1>
        <p className="subtitle">Enter your credentials to continue</p>

        <div className="input-wrapper">
          <FaEnvelope className="input-icon" />
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            disabled={isSubmitting}
          />
        </div>

        <div className="input-wrapper">
          <FaLock className="input-icon" />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isSubmitting}
          />
        </div>

        {error && <p className="error-text">{error}</p>}

        <button className="login-btn" type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Loading..." : "Get Started"}
        </button>
      </form>
    </div>
  );
};

export default Login;
