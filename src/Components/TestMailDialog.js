import React, { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
} from "@mui/material";
import TemplateDropdown from "./TemplateDropdown";
import axios from "axios";

export default function TestMailDialog({ open, onClose }) {
  const [sender, setSender] = useState("");
  const [receiver, setReceiver] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [style, setStyle] = useState("");
  const [status, setStatus] = useState("");

  const handleSend = async () => {
    if (!sender || !receiver || !subject || !body) {
      alert("All fields are required");
      return;
    }

    try {
      const res = await axios.post(
        `${process.env.REACT_APP_API_URL}/api/campaign/send-test-mail`,
        { sender, receiver, subject, body, style }
      );

      setStatus("✅ Test mail sent!");
      alert("✅ Test mail sent!");
      onClose();
    } catch (err) {
      console.error(err);
      setStatus("❌ Test mail failed");
      alert("❌ Test mail failed");
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth>
      <DialogTitle>Send Test Mail</DialogTitle>
      <DialogContent>
        <TextField
          label="Sender Email"
          fullWidth
          margin="dense"
          value={sender}
          onChange={(e) => setSender(e.target.value)}
        />
        <TextField
          label="Receiver Email"
          fullWidth
          margin="dense"
          value={receiver}
          onChange={(e) => setReceiver(e.target.value)}
        />
        <TextField
          label="Subject"
          fullWidth
          margin="dense"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
        />
        <TemplateDropdown
          onSelect={(template) => {
            setBody(template.html || "");
            setStyle(template.css || "");
          }}
        />
        <Typography variant="body2" color="gray" mt={1}>
          {status}
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={handleSend} variant="contained">
          Send Test
        </Button>
      </DialogActions>
    </Dialog>
  );
}
