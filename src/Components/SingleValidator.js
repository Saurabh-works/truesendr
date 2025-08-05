//----------------------------------------------------working--------------------------------------------------------------------
/** Updated SingleValidator.js to align with full-width layout and improved structure **/
//Working - final
// import React, { useState, useEffect, useRef } from "react";
// import Confetti from "react-confetti";
// import { toast } from "react-toastify";
// import "./SingleValidator.css";

// const SingleValidator = () => {
//   const [email, setEmail] = useState("");
//   const [statusUpdate, setStatusUpdate] = useState(null);
//   const [loading, setLoading] = useState(false);
//   const [showConfetti, setShowConfetti] = useState(false);
//   const [statusIcon, setStatusIcon] = useState(null);
//   const [statusMessage, setStatusMessage] = useState("");
//   const [statusColor, setStatusColor] = useState("#27ae60");
//   const statusConfirmedRef = useRef(false);

//   useEffect(() => {
//     const socket = new WebSocket("ws://localhost:5000/");
//     socket.onmessage = (event) => {
//       const data = JSON.parse(event.data);
//       if (data.email === email) {
//         const update = {
//           email: data.email,
//           status: data.status,
//           timestamp: data.timestamp,
//           domain: data.domain,
//           domainProvider: data.domainProvider,
//           isDisposable: data.isDisposable,
//           isFree: data.isFree,
//           isRoleBased: data.isRoleBased,
//           score: data.score,
//         };
//         setStatusUpdate(update);
//         setLoading(false);
//         statusConfirmedRef.current = true;

//         if (data.status.includes("Valid")) {
//           toast.success("✅ Email is valid");
//           setShowConfetti(true);
//           setTimeout(() => setShowConfetti(false), 5000);
//           setStatusIcon("✔️");
//           setStatusColor("#27ae60");
//           setStatusMessage("You can safely send emails to this address, we have confirmation that the address does exist.");
//         } else if (data.status.includes("Invalid")) {
//           toast.error("❌ Email is invalid");
//           setStatusIcon("❌");
//           setStatusColor("#e74c3c");
//           setStatusMessage("You should not send emails to this address, the email does not exist.");
//         } else {
//           toast.warning("❔ Email status is unknown");
//           setStatusIcon("❔");
//           setStatusColor("#e67e22");
//           setStatusMessage("Depending on the score, you might decide to send or not emails to this address but chances are it might not exist.");
//         }
//       }
//     };
//     return () => socket.close();
//   }, [email]);

//   const validateEmail = async () => {
//     if (!email) {
//       toast.warn("⚠️ Please enter an email");
//       return;
//     }
//     setLoading(true);
//     setStatusUpdate(null);
//     setShowConfetti(false);
//     statusConfirmedRef.current = false;

//     try {
//       const response = await fetch("http://localhost:5000/send-email", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ email }),
//       });
//       const data = await response.json();
//       if (data.error) throw new Error(data.error);
//       setTimeout(() => {
//         if (!statusConfirmedRef.current) {
//           setLoading(false);
//           const fallback = {
//             email,
//             status: "❔ Unknown",
//             timestamp: null,
//             domain: "N/A",
//             domainProvider: "N/A",
//             isDisposable: false,
//             isFree: false,
//             isRoleBased: false,
//             score: 50,
//           };
//           setStatusUpdate(fallback);
//           toast.info("❔ No response — marked as Unknown");
//           setStatusIcon("❔");
//           setStatusColor("#e67e22");
//           setStatusMessage("Depending on the score, you might decide to send or not emails to this address but chances are it might not exist.");
//         }
//       }, 12500);
//     } catch (error) {
//       toast.error("❌ Error: " + error.message);
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="single-validator-wrapper">
//       <div className="single-validator-content">
//         <h1 className="single-header">Verify Single Email</h1>

//         <div className="input-bar">
//           <input
//             type="email"
//             placeholder="Email"
//             value={email}
//             onChange={(e) => setEmail(e.target.value)}
//           />
//           <button onClick={validateEmail} disabled={loading}>
//             {loading ? "Validating..." : "Verify"}
//           </button>
//         </div>

//         {statusUpdate && (
//           <div className="validation-summary">
//             <span className="icon" style={{ color: statusColor }}>{statusIcon}</span>
//             <div className="info">
//               <h2>{statusUpdate.email}</h2>
//               <p>{statusMessage}</p>
//             </div>
//           </div>
//         )}

//         {statusUpdate && (
//           <div className="card-grid">
//             <div className="card">
//               <h4>Domain</h4>
//               <p>Name</p>
//               <strong>{statusUpdate.domain}</strong>
//               <p>Free</p>
//               <strong>{statusUpdate.isFree ? "yes" : "no"}</strong>
//             </div>
//             <div className="card">
//               <h4>Account</h4>
//               <p>Role</p>
//               <strong>{statusUpdate.isRoleBased ? "yes" : "no"}</strong>
//             </div>
//             <div className="card">
//               <h4>Provider</h4>
//               <p>Domain</p>
//               <strong>{statusUpdate.domainProvider}</strong>
//             </div>
//             <div className="card">
//               <h4>Score</h4>
//               <p>Score</p>
//               <strong>{statusUpdate.score}</strong>
//             </div>
//           </div>
//         )}
//       </div>
//       {showConfetti && <Confetti />}
//     </div>
//   );
// };

// export default SingleValidator;




//Testing (introducing Risky)
import React, { useState, useEffect, useRef } from "react";
import Confetti from "react-confetti";
import { toast } from "react-toastify";
import { v4 as uuidv4 } from "uuid";
import "./SingleValidator.css";

const SingleValidator = () => {
  const [email, setEmail] = useState("");
  const [statusUpdate, setStatusUpdate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [statusIcon, setStatusIcon] = useState(null);
  const [statusMessage, setStatusMessage] = useState("");
  const [statusColor, setStatusColor] = useState("#27ae60");
  const statusConfirmedRef = useRef(false);
  const sessionId = useRef(uuidv4());
  const protocol = window.location.protocol === "https:" ? "wss" : "ws"; // saurabh change
  const BASE_URL = process.env.REACT_APP_API_URL;


  useEffect(() => {
    console.log("Current session ID:", sessionId.current);
    // const socket = new WebSocket(`${protocol}://93abb4863e90.ngrok-free.app`);
    const socket = new WebSocket(`wss://truenotsendr.com`);
    socket.onopen = () => {
      // Register the sessionId when WebSocket connects
      socket.send(JSON.stringify({ sessionId: sessionId.current }));
    };

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.email === email) {
      // if (data.sessionId === sessionId.current) {
        const update = {
          email: data.email,
          status: data.status,
          timestamp: data.timestamp,
          domain: data.domain,
          domainProvider: data.domainProvider,
          isDisposable: data.isDisposable,
          isFree: data.isFree,
          isRoleBased: data.isRoleBased,
          score: data.score,
        };
        setStatusUpdate(update);
        setLoading(false);
        statusConfirmedRef.current = true;

        if (data.status.includes("Valid")) {
          toast.success("✅ Email is valid");
          setShowConfetti(true);
          setTimeout(() => setShowConfetti(false), 5000);
          setStatusIcon("✔️");
          setStatusColor("#27ae60");
          setStatusMessage("You can safely send emails to this address, we have confirmation that the address does exist.");
        } else if (data.status.includes("Invalid")) {
          toast.error("❌ Email is invalid");
          setStatusIcon("❌");
          setStatusColor("#e74c3c");
          setStatusMessage("You should not send emails to this address, the email does not exist.");
        } else if (data.status.includes("Risky")) {
          toast.warning("⚠️ Email is risky");
          setStatusIcon("⚠️");
          setStatusColor("#f1c40f");
          setStatusMessage("This domain accepts all emails (catch-all). The email may not exist.");
        } else {
          toast.warning("❔ Email status is unknown");
          setStatusIcon("❔");
          setStatusColor("#e67e22");
          setStatusMessage("Depending on the score, you might decide to send or not emails to this address but chances are it might not exist.");
        }
      }
    };
    return () => socket.close();
  }, [email]);

  const validateEmail = async () => {
    if (!email) {
      toast.warn("⚠️ Please enter an email");
      return;
    }
    setLoading(true);
    setStatusUpdate(null);
    setShowConfetti(false);
    statusConfirmedRef.current = false;

    try {
      const response = await fetch(`${BASE_URL}/send-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, sessionId: sessionId.current }),

      });
      const data = await response.json();
      if (data.error) throw new Error(data.error);
      setTimeout(() => {
        if (!statusConfirmedRef.current) {
          setLoading(false);
          const fallback = {
            email,
            status: "❔ Unknown",
            timestamp: null,
            domain: "N/A",
            domainProvider: "N/A",
            isDisposable: false,
            isFree: false,
            isRoleBased: false,
            score: 50,
          };
          setStatusUpdate(fallback);
          toast.info("❔ No response — marked as Unknown");
          setStatusIcon("❔");
          setStatusColor("#e67e22");
          setStatusMessage("Depending on the score, you might decide to send or not emails to this address but chances are it might not exist.");
        }
      }, 10000);
    } catch (error) {
      toast.error("❌ Error: " + error.message);
      setLoading(false);
    }
  };

  return (
    <div className="single-validator-wrapper">
      <div className="single-validator-content">
        <h1 className="single-header">Verify Single Email</h1>

        <div className="input-bar">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <button onClick={validateEmail} disabled={loading}>
            {loading ? "Validating..." : "Verify"}
          </button>
        </div>

        {statusUpdate && (
          <div className="validation-summary">
            <span className="icon" style={{ color: statusColor }}>{statusIcon}</span>
            <div className="info">
              <h2>{statusUpdate.email}</h2>
              <p>{statusMessage}</p>
            </div>
          </div>
        )}

        {statusUpdate && (
          <div className="card-grid">
            <div className="card">
              <h4>Domain</h4>
              <p>Name</p>
              <strong>{statusUpdate.domain}</strong>
              <p>Free</p>
              <strong>{statusUpdate.isFree ? "yes" : "no"}</strong>
            </div>
            <div className="card">
              <h4>Account</h4>
              <p>Role</p>
              <strong>{statusUpdate.isRoleBased ? "yes" : "no"}</strong>
            </div>
            <div className="card">
              <h4>Provider</h4>
              <p>Domain</p>
              <strong>{statusUpdate.domainProvider}</strong>
            </div>
            <div className="card">
              <h4>Score</h4>
              <p>Score</p>
              <strong>{statusUpdate.score}</strong>
            </div>
          </div>
        )}
      </div>
      {showConfetti && <Confetti />}
    </div>
  );
};

export default SingleValidator;


































