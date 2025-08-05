// // src/Components/Loader.js
// import React from "react";
// import "./Loader.css";

// const Loader = () => (
//   <div className="loader-overlay">
//     <div className="loader-dots">
//       <div className="dot dot1" />
//       <div className="dot dot2" />
//       <div className="dot dot3" />
//     </div>
//   </div>
// );

// export default Loader;

import React from "react";
import "./Loader.css";

const Loader = () => (
  <div className="bars-overlay">
    <div className="bars-loader">
      {[...Array(5)].map((_, i) => <div key={i} className={`bar bar${i+1}`} />)}
    </div>
  </div>
);

export default Loader;



