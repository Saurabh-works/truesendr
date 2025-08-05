import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
} from "recharts";

import {
  FaEnvelopeOpenText,
  FaCheckCircle,
  FaTimesCircle,
  FaQuestionCircle,
} from "react-icons/fa";
import "./Dashboard.css";
const BASE_URL = process.env.REACT_APP_API_URL;


const pieColors = ["#43a047", "#e53935", "#f2994a"];

const tooltipInfo = {
  "Total Checked Emails": "The total number of emails you've validated.",
  "Valid Emails": "Emails confirmed to exist and safe to send to.",
  "Invalid Emails": "Emails that bounced or do not exist.",
  "Unknown Emails": "Emails where the status could not be determined."
};

const Dashboard = () => {
  const [stats, setStats] = useState({ total: 0, valid: 0, invalid: 0, unknown: 0 });

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchStats = () => {
  axios.get(`${BASE_URL}/stats`, {
  headers: {
    "ngrok-skip-browser-warning": "true"
  }
})
.then(res => {
  console.log("✅ Stats response:", res.data);
  setStats(res.data);
})
.catch(err => {
  console.error("❌ Failed to fetch stats:", err);
});

};

  const statCards = [
    { label: "Total Checked Emails", value: stats.total, icon: <FaEnvelopeOpenText />, color: "#3f51b5" },
    { label: "Valid Emails", value: stats.valid, icon: <FaCheckCircle />, color: "#00674F" },
    { label: "Invalid Emails", value: stats.invalid, icon: <FaTimesCircle />, color: "#950606" },
    { label: "Unknown Emails", value: stats.unknown, icon: <FaQuestionCircle />, color: "#C76E00" },
  ];

  const pieData = [
    { name: "Valid", value: stats.valid, color: "#00674F" },
    { name: "Invalid", value: stats.invalid, color: "#950606" },
    { name: "Unknown", value: stats.unknown, color: "#C76E00" },
  ];

  return (
    <div className="dashboard">
      <div className="dashboard-content">
        <div className="stat-cards">
          {statCards.map((card, index) => (
            <div
              key={index}
              className="card"
              whilehover={{ scale: 1.05 }}
              whiletap={{ scale: 0.98 }}
              style={{ backgroundColor: card.color, color: "#fff" }}
            >
              <div style={{ fontSize: "1.75rem" }}>{card.icon}</div>
              <div className="card-value">{card.value}</div>
              <div className="card-label">
                <span>{card.label}</span>
                <div className="tooltip-container">
                  <span className="tooltip-icon">ℹ️</span>
                  <span className="tooltip-text">{tooltipInfo[card.label]}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="chart-container pie-side">
          <div className="dual-charts">
            <ResponsiveContainer width="50%" height={400}>
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={140}
                  innerRadius={60}
                  label
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>

            <ResponsiveContainer width="40%" height={300}>
              <BarChart data={pieData}>
                <Tooltip />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {pieData.map((entry, index) => (
                    <Cell key={`bar-${index}`} fill={entry.color} />
                  ))}
                </Bar>
                <XAxis dataKey="name" />
                <YAxis />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
