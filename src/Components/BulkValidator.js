import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { v4 as uuidv4 } from "uuid";
import "./BulkValidator.css";

const BulkValidator = () => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState("");
  const [progress, setProgress] = useState(null);
  const sessionId = useRef(uuidv4());
  const [summary, setSummary] = useState({
    valid: 0,
    invalid: 0,
    risky: 0,
    unknown: 0,
  });
  const dropRef = useRef(null);
  const protocol = window.location.protocol === "https:" ? "wss" : "ws";
  const BASE_URL = process.env.REACT_APP_API_URL;


  useEffect(() => {
    const socket = new WebSocket(`${protocol}://truenotsendr.com`);

    socket.onopen = () => {
      socket.send(JSON.stringify({ sessionId: sessionId.current }));
    };

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);

      if (data.type === "progress") {
        setProgress(`${data.current} / ${data.total} validated`);
        return;
      }

      // Avoid toasts on every message
      if (data.status) {
        if (data.status.includes("Valid")) {
          setSummary((prev) => ({ ...prev, valid: prev.valid + 1 }));
        } else if (data.status.includes("Invalid")) {
          setSummary((prev) => ({ ...prev, invalid: prev.invalid + 1 }));
        } else if (data.status.includes("Risky")) {
          setSummary((prev) => ({ ...prev, risky: prev.risky + 1 }));
        } else if (data.status.includes("Unknown")) {
          setSummary((prev) => ({ ...prev, unknown: prev.unknown + 1 }));
        }
      }
    };
    return () => socket.close();
  }, []);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setDownloadUrl("");
    setProgress(null);
    setSummary({
      valid: 0,
      invalid: 0,
      risky: 0,
      unknown: 0,
    });
  };

  const handleUpload = async () => {
    if (!file) return toast.warn("⚠️ Please select an Excel file (.xlsx)");
    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("sessionId", sessionId.current);


    try {
      const response = await axios.post(`${BASE_URL}/upload-excel`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          "ngrok-skip-browser-warning": "true"
        },
        responseType: "blob",
      });

      const contentType = response.headers["content-type"];

      if (contentType.includes("application/json")) {
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const json = JSON.parse(reader.result);
            toast.error("❌ Server error: " + json.error);
          } catch {
            toast.error("❌ Failed to parse server response");
          }
        };
        reader.readAsText(response.data);
      } else {
        const blob = new Blob([response.data], { type: contentType });
        const url = URL.createObjectURL(blob);
        setDownloadUrl(url);

        toast.success("✅ Bulk validation complete!");
      }
    } catch (err) {
      toast.error("❌ Upload failed: " + err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.name.endsWith(".xlsx")) {
      setFile(droppedFile);
      setDownloadUrl("");
      setProgress(null);
      setSummary({
        valid: 0,
        invalid: 0,
        risky: 0,
        unknown: 0,
      });
    } else {
      toast.error("❌ Please drop a valid .xlsx Excel file");
    }
  };

  const handleDragOver = (e) => e.preventDefault();

  return (
    <div className="bulk-validator">
      <h2>Bulk Email Validator</h2>

      <a
        href="http://localhost:5000/download-template"
        className="download-btn"
        style={{ marginBottom: "10px", display: "inline-block" }}
      >
        📄 Download Template
      </a>

      <div
        className="drop-zone"
        ref={dropRef}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
      >
        {file ? (
          <p>
            📄 Selected file: <strong>{file.name}</strong>
          </p>
        ) : (
          <p>📂 Drag & drop your Excel file here, or click to browse</p>
        )}
        <input
          type="file"
          accept=".xlsx"
          onChange={handleFileChange}
          style={{
            opacity: 0,
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            cursor: "pointer",
          }}
        />
      </div>

      <button onClick={handleUpload} disabled={uploading || !file}>
        {uploading ? "Validating..." : "Upload & Validate"}
      </button>

      {progress && <p className="progress-info">📊 {progress}</p>}

      {/* Summary stats
      {(summary.valid > 0 ||
        summary.invalid > 0 ||
        summary.risky > 0 ||
        summary.unknown > 0) && (
        <div className="summary-box">
          <h4>📈 Summary</h4>
          <p>✅ Valid: {summary.valid}</p>
          <p>❌ Invalid: {summary.invalid}</p>
          <p>⚠️ Risky: {summary.risky}</p>
          <p>❔ Unknown: {summary.unknown}</p>
        </div>
      )} */}

      {downloadUrl && (
        <a
          href={downloadUrl}
          download={`results_${Date.now()}.xlsx`}
          className="download-btn"
        >
          ⬇️ Download Result File
        </a>
      )}
    </div>
  );
};

export default BulkValidator;
