// new code
// contact.js
import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  CircularProgress,
} from "@mui/material";
import { Delete } from "@mui/icons-material";
import axios from "axios"; 



// const BASE_URL = process.env.REACT_APP_API_URL;
const BASE_URL = process.env.REACT_APP_API_URL;


export default function Contact() {
  const [open, setOpen] = useState(false);
  const [listName, setListName] = useState("");
  const [file, setFile] = useState(null);
  const [lists, setLists] = useState([]);
  const [loading, setLoading] = useState(false);
  const [viewData, setViewData] = useState([]);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [viewTitle, setViewTitle] = useState("");

  const fetchLists = async () => {
    setLoading(true);
    const res = await axios.get(`${BASE_URL}/api/contact/lists`,{
      headers: { "ngrok-skip-browser-warning": "true" }
    });
    setLists(res.data);
    setLoading(false);
  };

  useEffect(() => {
    fetchLists();
  }, []);

  const handleSubmit = async () => {
    if (!listName || !file) return alert("All fields are required");
    const formData = new FormData();
    formData.append("listName", listName);
    formData.append("file", file);
    try {
      await axios.post(`${BASE_URL}/api/contact/upload-contact`, formData, {
  headers: { "ngrok-skip-browser-warning": "true" }
  });
      await fetchLists();
      setOpen(false);
      setListName("");
      setFile(null);
    } catch (err) {
      alert("Upload failed");
    }
  };

  const handleDelete = async (list) => {
    if (window.confirm("Are you sure to delete this list?")) {
      await axios.delete(`${BASE_URL}/api/contact/delete-list`, {
        data: { listName: list },
        headers: { "ngrok-skip-browser-warning": "true" }
      });
      await fetchLists();
    }
  };

  const handleView = async (list) => {
    try {
      const res = await axios.get(`${BASE_URL}/api/contact/view-list-data`, {
        params: { listName: list },
        headers: { "ngrok-skip-browser-warning": "true" }
      });
      setViewTitle(list);
      setViewData(res.data);
      setViewDialogOpen(true);
    } catch (err) {
      alert("Failed to fetch list data");
    }
  };

  return (
    <Box p={3}>
      <Typography variant="h4" mb={3} sx={{color:"black"}}>Contact Lists</Typography>
      <Button variant="contained" onClick={() => setOpen(true)}>Create Contact</Button>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth>
        <DialogTitle>Create Contact List</DialogTitle>
        <DialogContent>
          <TextField
            label="List Name"
            fullWidth
            margin="normal"
            value={listName}
            onChange={(e) => setListName(e.target.value)}
          />
          <Button component="label" variant="outlined" fullWidth sx={{ my: 2 }}>
            {file ? file.name : "Upload Excel File"}
            <input
              type="file"
              hidden
              accept=".xlsx,.xls"
              onChange={(e) => setFile(e.target.files[0])}
            />
          </Button>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">Submit</Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={viewDialogOpen}
        onClose={() => setViewDialogOpen(false)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>List Name: {viewTitle}</DialogTitle>
        <DialogContent dividers>
          {viewData.length === 0 ? (
            <Typography>No data found</Typography>
          ) : (
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Sr. No.</TableCell>
                  <TableCell>FirstName</TableCell>
                  <TableCell>LastName</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>ContactNo</TableCell>
                  <TableCell>JobTitle</TableCell>
                  <TableCell>LinkdinLink</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {viewData.map((row, index) => (
                  <TableRow key={index}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{row.FirstName || "-"}</TableCell>
                    <TableCell>{row.LastName || "-"}</TableCell>
                    <TableCell>{row.Email || "-"}</TableCell>
                    <TableCell>{row.ContactNo || "-"}</TableCell>
                    <TableCell>{row.JobTitle || "-"}</TableCell>
                    <TableCell>{row.LinkdinLink || "-"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewDialogOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      <Box mt={4}>
        {loading ? (
          <CircularProgress />
        ) : (
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>List Name</TableCell>
                  <TableCell>No. of Contacts</TableCell>
                  <TableCell>Created At</TableCell>
                  <TableCell>Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {lists.map((row, idx) => (
                  <TableRow key={idx}>
                    <TableCell>{row.listName}</TableCell>
                    <TableCell>{row.count}</TableCell>
                    <TableCell>{row.createdAt}</TableCell>
                    <TableCell>
                      <Box display="flex" gap={1}>
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => handleView(row.listName)}
                        >
                          Show Data
                        </Button>
                        <IconButton
                          color="error"
                          onClick={() => handleDelete(row.listName)}
                        >
                          <Delete />
                        </IconButton>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Box>


    </Box>
  );
}
