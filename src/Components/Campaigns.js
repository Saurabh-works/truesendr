// import React, { useEffect, useState } from "react";
// import {
//   Box,
//   Button,
//   Dialog,
//   DialogTitle,
//   DialogContent,
//   DialogActions,
//   TextField,
//   Typography,
//   MenuItem,
//   Select,
//   FormControl,
//   InputLabel,
//   Table,
//   TableHead,
//   TableRow,
//   TableCell,
//   TableBody,
//   CircularProgress,
// } from "@mui/material";
// import axios from "axios";
// import TemplateDropdown from "./TemplateDropdown";
// import TestMailDialog from "./TestMailDialog";

// export default function Campaigns() {
//   const [campaigns, setCampaigns] = useState([]);
//   const [listOptions, setListOptions] = useState([]);
//   const [open, setOpen] = useState(false);
//   const [campaignName, setCampaignName] = useState("");
//   const [selectedList, setSelectedList] = useState("");
//   const [subject, setSubject] = useState("");
//   const [body, setBody] = useState("");
//   const [dialogData, setDialogData] = useState([]);
//   const [analyticsOpen, setAnalyticsOpen] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [statusText, setStatusText] = useState("");
//   const [style, setStyle] = useState("");
//   const [testOpen, setTestOpen] = useState(false);

//   const BASE_URL = process.env.REACT_APP_API_URL;

//   const fetchCampaigns = async () => {
//     try {
//       const res = await axios.get(`${BASE_URL}/api/campaign/campaign-ids`, {
//         headers: { "ngrok-skip-browser-warning": "true" },
//       });
//       console.log("DEBUG campaign-ids response:", res.data); // 👈 check this!

//       const data = await Promise.all(
//         res.data.map(async (id) => {
//           const res2 = await axios.get(
//             `${BASE_URL}/api/campaign/campaign-analytics`,
//             {
//               params: { emailId: id },
//               headers: { "ngrok-skip-browser-warning": "true" },
//             }
//           );
//           return res2.data;
//         })
//       );
//       setCampaigns(data.flat());
//     } catch (err) {
//       console.error("❌ fetchCampaigns error:", err);
//     }
//   };

//   const fetchLists = async () => {
//     try {
//       const res = await axios.get(`${BASE_URL}/api/campaign/contact-lists`, {
//         headers: { "ngrok-skip-browser-warning": "true" },
//       });
//       console.log("Response from /contact-lists:", res.data);

//       // 🛡 Guard: Check if response is an array
//       if (Array.isArray(res.data)) {
//         const sorted = res.data.sort((a, b) => a.localeCompare(b));
//         setListOptions(sorted);
//       } else {
//         console.error("⚠️ contact-lists returned non-array:", res.data);
//         setListOptions([]); // fallback
//       }
//     } catch (err) {
//       console.error("❌ Error fetching contact lists:", err);
//     }
//   };

//   const pollCampaignUpdates = (interval = 5000, duration = 60000) => {
//     const start = Date.now();
//     const intervalId = setInterval(() => {
//       fetchCampaigns();
//       if (Date.now() - start > duration) clearInterval(intervalId);
//     }, interval);
//   };

//   const sendCampaign = async () => {
//     if (!campaignName || !subject || !body || !selectedList)
//       return alert("All fields are required");

//     try {
//       setLoading(true);
//       setStatusText("Checking bounce and sending emails...");

//       await axios.post(
//         `${BASE_URL}/api/campaign/send-campaign`,
//         {
//           emailId: campaignName,
//           subject,
//           body,
//           style,
//           listName: selectedList,
//         },
//         {
//           headers: { "ngrok-skip-browser-warning": "true" },
//         }
//       );

//       setStatusText("Emails sent successfully!");
//       pollCampaignUpdates(); // 👈 Real-time refresh
//       setLoading(false);
//       setOpen(false);
//       resetForm();
//       fetchCampaigns();
//     } catch (err) {
//       setLoading(false);
//       setStatusText("");
//       if (err.response?.status === 404) {
//         alert("No recipients found in selected list");
//       } else {
//         alert("Sending failed: " + err.message);
//       }
//     }
//   };

//   const resetForm = () => {
//     setCampaignName("");
//     setSelectedList("");
//     setSubject("");
//     setBody("");
//   };

//   const openAnalytics = async (emailId) => {
//     try {
//       const res = await axios.get(`${BASE_URL}/api/campaign/campaign-details`, {
//         params: { emailId },
//         headers: { "ngrok-skip-browser-warning": "true" },
//       });

//       if (!res.data || res.data.length === 0) {
//         alert("No data available for this campaign yet.");
//         return;
//       }

//       setDialogData(res.data);
//       setAnalyticsOpen(true);
//     } catch (err) {
//       console.error("Error fetching campaign details:", err);
//       alert("Failed to load campaign data.");
//     }
//   };

//   useEffect(() => {
//     fetchCampaigns();
//     fetchLists();
//   }, []);

//   useEffect(() => {
//     const interval = setInterval(() => {
//       fetchCampaigns();
//     }, 10000); // poll every 10 seconds

//     return () => clearInterval(interval); // clear when unmounted
//   }, []);

//   return (
//     <Box p={3}>
//       <Typography variant="h4" mb={3} sx={{ color: "black" }}>
//         Campaigns
//       </Typography>

//       {loading && (
//         <Box display="flex" alignItems="center" gap={2} mb={2}>
//           <CircularProgress size={24} />
//           <Typography>{statusText}</Typography>
//         </Box>
//       )}

//       <Button variant="contained" onClick={() => setOpen(true)}>
//         Create Campaign
//       </Button>

//       <Button
//         variant="contained"
//         sx={{ ml: 2 }}
//         onClick={() => setTestOpen(true)}
//       >
//         Send Test Mail
//       </Button>

//       <TestMailDialog open={testOpen} onClose={() => setTestOpen(false)} />

//       {/* Campaign Creation Dialog */}
//       <Dialog open={open} onClose={() => setOpen(false)} fullWidth>
//         <DialogTitle>Create New Campaign</DialogTitle>
//         <DialogContent>
//           <TextField
//             fullWidth
//             label="Campaign Name"
//             value={campaignName}
//             onChange={(e) => setCampaignName(e.target.value)}
//             margin="normal"
//           />

//           <FormControl fullWidth margin="normal">
//             <InputLabel>Receiver List</InputLabel>
//             <Select
//               value={selectedList}
//               onChange={(e) => setSelectedList(e.target.value)}
//             >
//               {listOptions.map((name) => (
//                 <MenuItem key={name} value={name}>
//                   {name}
//                 </MenuItem>
//               ))}
//             </Select>
//           </FormControl>

//           <TextField
//             fullWidth
//             label="Subject"
//             value={subject}
//             onChange={(e) => setSubject(e.target.value)}
//             margin="normal"
//           />
//           {/* <TextField
//             fullWidth
//             multiline
//             rows={4}
//             label="Body"
//             value={body}
//             onChange={(e) => setBody(e.target.value)}
//             margin="normal"
//           /> */}
//           <TemplateDropdown
//             onSelect={(template) => {
//               setBody(template?.html || "");
//               setStyle(template?.css || "");
//             }}
//           />
//         </DialogContent>
//         <DialogActions>
//           <Button onClick={() => setOpen(false)}>Cancel</Button>
//           <Button variant="contained" onClick={sendCampaign} disabled={loading}>
//             Send
//           </Button>
//         </DialogActions>
//       </Dialog>

//       {/* Campaign Table */}
//       <Box mt={4}>
//         <Table>
//           <TableHead>
//             <TableRow>
//               <TableCell>Campaign</TableCell>
//               <TableCell>Total Sent</TableCell>
//               <TableCell>Unique Opens</TableCell>
//               <TableCell>Total Opens</TableCell>
//               <TableCell>Open Rate</TableCell>
//               <TableCell>Unique Clicks</TableCell>
//               <TableCell>Total Clicks</TableCell>
//               <TableCell>Click Rate</TableCell>
//               <TableCell>Total Bounces</TableCell>
//               <TableCell>Bounce Rate</TableCell>
//               <TableCell>Total Unsubscribed</TableCell>
//               <TableCell>Launch Time</TableCell>
//               <TableCell>Show Data</TableCell>
//             </TableRow>
//           </TableHead>
//           <TableBody>
//             {campaigns.map((c, i) => (
//               <TableRow key={i}>
//                 <TableCell>{c.emailId}</TableCell>
//                 <TableCell>{c.totalSent}</TableCell>
//                 <TableCell>{c.uniqueOpens}</TableCell>
//                 <TableCell>{c.totalOpens}</TableCell>
//                 <TableCell>{c.openRate.toFixed(2)}%</TableCell>
//                 <TableCell>{c.uniqueClicks}</TableCell>
//                 <TableCell>{c.totalClicks}</TableCell>
//                 <TableCell>{c.clickRate.toFixed(2)}%</TableCell>
//                 <TableCell>
//                   {((c.totalSent * c.bounceRate) / 100).toFixed(0)}
//                 </TableCell>
//                 <TableCell>{c.bounceRate.toFixed(2)}%</TableCell>
//                 <TableCell>{c.unsubscribeCount || 0}</TableCell>
//                 <TableCell>
//                   {c.lastActivity
//                     ? new Date(c.lastActivity).toLocaleString()
//                     : "NA"}
//                 </TableCell>
//                 <TableCell>
//                   <Button
//                     size="small"
//                     onClick={() => openAnalytics(c.emailId)}
//                     disabled={c.totalSent === 0 || c.bounceRate === 100}
//                   >
//                     Show
//                   </Button>
//                 </TableCell>
//               </TableRow>
//             ))}
//           </TableBody>
//         </Table>
//       </Box>

//       {/* Analytics Dialog */}
//       <Dialog
//         open={analyticsOpen}
//         onClose={() => setAnalyticsOpen(false)}
//         fullWidth
//         maxWidth="xl"
//       >
//         <DialogTitle>Campaign Details</DialogTitle>
//         <DialogContent>
//           <Table>
//             <TableHead>
//               <TableRow>
//                 <TableCell>Campaign</TableCell>
//                 <TableCell>Recipient</TableCell>
//                 <TableCell>Bounced</TableCell>
//                 <TableCell>IP</TableCell>
//                 <TableCell>City</TableCell>
//                 <TableCell>Region</TableCell>
//                 <TableCell>Country</TableCell>
//                 <TableCell>Device</TableCell>
//                 <TableCell>Browser</TableCell>
//                 <TableCell>OS</TableCell>
//                 <TableCell>Total Click</TableCell>
//                 <TableCell>Total Open</TableCell>
//                 <TableCell>Last Click</TableCell>
//                 <TableCell>Unsubscribed</TableCell>
//               </TableRow>
//             </TableHead>
//             <TableBody>
//               {dialogData.map((row, i) => (
//                 <TableRow key={i}>
//                   <TableCell>{row.emailId}</TableCell>
//                   <TableCell>{row.recipient}</TableCell>
//                   <TableCell sx={{ color: row.bounceStatus ? "red" : "green" }}>
//                     {row.bounceStatus ? "Yes" : "No"}
//                   </TableCell>
//                   <TableCell>{row.ip}</TableCell>
//                   <TableCell>{row.city}</TableCell>
//                   <TableCell>{row.region}</TableCell>
//                   <TableCell>{row.country}</TableCell>
//                   <TableCell>{row.device}</TableCell>
//                   <TableCell>{row.browser}</TableCell>
//                   <TableCell>{row.os}</TableCell>
//                   <TableCell>{row.totalClick}</TableCell>
//                   <TableCell>{row.totalOpen}</TableCell>
//                   <TableCell>
//                     {row.lastClick
//                       ? new Date(row.lastClick).toLocaleString()
//                       : "NA"}
//                   </TableCell>
//                   <TableCell sx={{ color: row.unsubscribe ? "red" : "green" }}>
//                     {row.unsubscribe ? "Yes" : "No"}
//                   </TableCell>
//                 </TableRow>
//               ))}
//             </TableBody>
//           </Table>
//         </DialogContent>
//         <DialogActions>
//           <Button onClick={() => setAnalyticsOpen(false)}>Close</Button>
//         </DialogActions>
//       </Dialog>
//     </Box>
//   );
// }

// Full updated Campaigns.jsx with styled cards for each campaign (stacked vertically)
import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Typography,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Alert,
  AlertTitle,
  Grid,
  Paper,
  Stack,
} from "@mui/material";
import axios from "axios";
import TemplateDropdown from "./TemplateDropdown";
import TestMailDialog from "./TestMailDialog";

export default function Campaigns() {
  const [campaigns, setCampaigns] = useState([]);
  const [listOptions, setListOptions] = useState([]);
  const [open, setOpen] = useState(false);
  const [campaignName, setCampaignName] = useState("");
  const [selectedList, setSelectedList] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [style, setStyle] = useState("");
  const [loading, setLoading] = useState(false);
  const [statusText, setStatusText] = useState("");
  const [testOpen, setTestOpen] = useState(false);
  const [analyticsOpen, setAnalyticsOpen] = useState(false);
  const [dialogData, setDialogData] = useState([]);
  const [campaignSummary, setCampaignSummary] = useState(null);
  const [selectedEmailId, setSelectedEmailId] = useState(null);

  const BASE_URL = process.env.REACT_APP_API_URL;

  const fetchCampaigns = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/api/campaign/campaign-ids`, {
        headers: { "ngrok-skip-browser-warning": "true" },
      });
      const data = await Promise.all(
        res.data.map(async (id) => {
          const res2 = await axios.get(
            `${BASE_URL}/api/campaign/campaign-analytics`,
            {
              params: { emailId: id },
              headers: { "ngrok-skip-browser-warning": "true" },
            }
          );
          return res2.data;
        })
      );
      setCampaigns(data);
    } catch (err) {
      console.error("fetchCampaigns error:", err);
    }
  };

  const fetchLists = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/api/campaign/contact-lists`, {
        headers: { "ngrok-skip-browser-warning": "true" },
      });
      setListOptions(Array.isArray(res.data) ? res.data.sort() : []);
    } catch (err) {
      console.error("Error fetching contact lists:", err);
    }
  };

  const sendCampaign = async () => {
    if (!campaignName || !subject || !body || !selectedList)
      return alert("All fields are required");

    try {
      setLoading(true);
      setStatusText("Checking bounce and sending emails...");

      await axios.post(
        `${BASE_URL}/api/campaign/send-campaign`,
        { emailId: campaignName, subject, body, style, listName: selectedList },
        { headers: { "ngrok-skip-browser-warning": "true" } }
      );

      setStatusText("Emails sent successfully!");
      setLoading(false);
      setOpen(false);
      fetchCampaigns();
    } catch (err) {
      setLoading(false);
      alert("Sending failed: " + err.message);
    }
  };

  const openAnalytics = async (emailId) => {
    try {
      setSelectedEmailId(emailId);
      const [summaryRes, detailsRes] = await Promise.all([
        axios.get(`${BASE_URL}/api/campaign/campaign-analytics`, {
          params: { emailId },
          headers: { "ngrok-skip-browser-warning": "true" },
        }),
        axios.get(`${BASE_URL}/api/campaign/campaign-details`, {
          params: { emailId },
          headers: { "ngrok-skip-browser-warning": "true" },
        }),
      ]);
      setCampaignSummary(summaryRes.data);
      setDialogData(detailsRes.data);
      setAnalyticsOpen(true);
    } catch (err) {
      alert("Failed to load campaign data.");
    }
  };

  useEffect(() => {
    const interval = setInterval(fetchCampaigns, 5000);
    fetchCampaigns();
    fetchLists();
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!analyticsOpen || !selectedEmailId) return;

    const fetchDetails = async () => {
      try {
        const [summaryRes, detailsRes] = await Promise.all([
          axios.get(`${BASE_URL}/api/campaign/campaign-analytics`, {
            params: { emailId: selectedEmailId },
            headers: { "ngrok-skip-browser-warning": "true" },
          }),
          axios.get(`${BASE_URL}/api/campaign/campaign-details`, {
            params: { emailId: selectedEmailId },
            headers: { "ngrok-skip-browser-warning": "true" },
          }),
        ]);
        setCampaignSummary(summaryRes.data);
        setDialogData(detailsRes.data);
      } catch (err) {
        console.error("Error polling analytics dialog data:", err);
      }
    };

    fetchDetails(); // initial load
    const interval = setInterval(fetchDetails, 5000); // update every 5 seconds

    return () => clearInterval(interval); // clean up
  }, [analyticsOpen, selectedEmailId]);

  return (
    <Box p={3} bgcolor="#fff">
      <Typography variant="h4" mb={2} sx={{ color: "black" }}>
        Campaigns
      </Typography>

      {loading && (
        <Alert severity="info" sx={{ mb: 2 }}>
          <AlertTitle>Sending...</AlertTitle>
          {statusText}
        </Alert>
      )}

      <Box display="flex" gap={2} mb={2}>
        <Button variant="contained" onClick={() => setOpen(true)}>
          Create Campaign
        </Button>
        <Button variant="contained" onClick={() => setTestOpen(true)}>
          Send Test Mail
        </Button>
      </Box>

      <TestMailDialog open={testOpen} onClose={() => setTestOpen(false)} />

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth>
        <DialogTitle>Create New Campaign</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Campaign Name"
            value={campaignName}
            onChange={(e) => setCampaignName(e.target.value)}
            margin="normal"
          />
          <FormControl fullWidth margin="normal">
            <InputLabel>Receiver List</InputLabel>
            <Select
              value={selectedList}
              onChange={(e) => setSelectedList(e.target.value)}
            >
              {listOptions.map((name) => (
                <MenuItem key={name} value={name}>
                  {name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField
            fullWidth
            label="Subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            margin="normal"
          />
          <TemplateDropdown
            onSelect={(template) => {
              setBody(template?.html || "");
              setStyle(template?.css || "");
            }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={sendCampaign} disabled={loading}>
            Send
          </Button>
        </DialogActions>
      </Dialog>

      {/* <Stack spacing={3} mt={3}>
        {[...campaigns].reverse().map((campaign, index) => (
          <Paper key={index} sx={{ p: 2, border: 2, borderColor: 'grey.300' }}>
            <Typography variant="h6" gutterBottom>{campaign.emailId}</Typography>
            <Grid container spacing={2}>
              {["Total Sent", "Total Opens", "Total Clicks", "Total Bounces", "Total Unsubscribed", "Launch Time"].map((label, i) => (
                <Grid item key={i} xs={6} sm={4} md={2}>
                  <Paper sx={{ p: 1, textAlign: "center" }}>
                    <Typography variant="body2" fontWeight="bold">{label}</Typography>
                    <Typography variant="subtitle1">
                      {label === "Launch Time"
                        ? campaign.lastActivity ? new Date(campaign.lastActivity).toLocaleString() : "NA"
                        : label === "Total Bounces"
                          ? ((campaign.bounceRate / 100) * campaign.totalSent).toFixed(0)
                          : label === "Total Unsubscribed"
                            ? campaign.unsubscribeCount
                            : campaign[label.replace("Total ", "total")] || 0}
                    </Typography>
                  </Paper>
                </Grid>
              ))}
              <Grid item xs={12} textAlign="right">
                <Button variant="outlined" onClick={() => openAnalytics(campaign.emailId)}>Show Data</Button>
              </Grid>
            </Grid>
          </Paper>
        ))}
      </Stack> */}

      <Stack spacing={3} mt={3}>
        {[...campaigns].reverse().map((campaign, index) => (
          <Paper key={index} sx={{ p: 3, border: 2, borderColor: "grey.300" }}>
            <Typography variant="h5">{campaign.emailId}</Typography>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={4}>
                <Stack spacing={1} alignItems="flex-start">
                  <Typography variant="body1">
                    📅{" "}
                    {campaign.lastActivity
                      ? new Date(campaign.lastActivity).toLocaleString()
                      : "NA"}
                  </Typography>
                  <Typography variant="body2">⏱️ Real-time Updates</Typography>
                  <Button
                    variant="outlined"
                    onClick={() => openAnalytics(campaign.emailId)}
                  >
                    click here
                  </Button>
                </Stack>
              </Grid>
              <Grid item xs={12} md={8}>
                <Grid container spacing={2} justifyContent="flex-end">
                  {[
                    // ["📨 Total Sent", campaign.totalSent],
                    // ["📬 Total Opens", campaign.totalOpens],
                    // ["🖱️ Total Clicks", campaign.totalClicks],
                    ["📬 Total Opens", campaign.totalOpens ?? 0],
                    ["🖱️ Total Clicks", campaign.totalClicks ?? 0],
                    ["🚫 Unsubscribed", campaign.unsubscribeCount ?? 0],
                    [
                      "📛 Total Bounces",
                      (
                        (campaign.bounceRate / 100) *
                        campaign.totalSent
                      ).toFixed(0),
                    ],
                    ["🚫 Unsubscribed", campaign.unsubscribeCount],
                  ].map(([label, value], i) => (
                    <Grid item key={i}>
                      <Paper
                        elevation={3}
                        sx={{
                          p: 2,
                          minWidth: 120,
                          textAlign: "center",
                          bgcolor: "#f5f5f5",
                        }}
                      >
                        <Typography variant="body2" fontWeight="bold">
                          {label}
                        </Typography>
                        <Typography variant="h6">{value}</Typography>
                      </Paper>
                    </Grid>
                  ))}
                </Grid>
              </Grid>
            </Grid>
          </Paper>
        ))}
      </Stack>

      <Dialog
        open={analyticsOpen}
        onClose={() => setAnalyticsOpen(false)}
        fullWidth
        maxWidth="xl"
      >
        <DialogTitle>Campaign Analytics</DialogTitle>
        <DialogContent>
          {campaignSummary && (
            <Box mb={2}>
              <Grid container spacing={2}>
                {Object.entries({
                  Campaign: campaignSummary.emailId,
                  "Total Sent": campaignSummary.totalSent,
                  "Unique Opens": campaignSummary.uniqueOpens,
                  "Total Opens": campaignSummary.totalOpens,
                  "Open Rate": `${campaignSummary.openRate.toFixed(2)}%`,
                  "Unique Clicks": campaignSummary.uniqueClicks,
                  "Total Clicks": campaignSummary.totalClicks,
                  "Click Rate": `${campaignSummary.clickRate.toFixed(2)}%`,
                  "Total Bounces": (
                    (campaignSummary.bounceRate / 100) *
                    campaignSummary.totalSent
                  ).toFixed(0),
                  "Bounce Rate": `${campaignSummary.bounceRate.toFixed(2)}%`,
                  "Total Unsubscribed": campaignSummary.unsubscribeCount,
                  "Launch Time": new Date(
                    campaignSummary.lastActivity
                  ).toLocaleString(),
                }).map(([key, value], i) => (
                  <Grid item xs={6} sm={4} md={3} key={i}>
                    <Paper sx={{ p: 1, textAlign: "center" }}>
                      <Typography variant="body2" fontWeight="bold">
                        {key}
                      </Typography>
                      <Typography variant="subtitle1">{value}</Typography>
                    </Paper>
                  </Grid>
                ))}
              </Grid>
            </Box>
          )}
          <Box maxHeight="400px" overflow="auto">
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Campaign</TableCell>
                  <TableCell>Recipient</TableCell>
                  <TableCell>Bounced</TableCell>
                  <TableCell>IP</TableCell>
                  <TableCell>City</TableCell>
                  <TableCell>Region</TableCell>
                  <TableCell>Country</TableCell>
                  <TableCell>Device</TableCell>
                  <TableCell>Browser</TableCell>
                  <TableCell>OS</TableCell>
                  <TableCell>Total Click</TableCell>
                  <TableCell>Total Open</TableCell>
                  <TableCell>Last Click</TableCell>
                  <TableCell>Unsubscribed</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {dialogData.map((row, i) => (
                  <TableRow key={i}>
                    <TableCell>{row.emailId}</TableCell>
                    <TableCell>{row.recipient}</TableCell>
                    <TableCell
                      sx={{
                        color: row.bounceStatus ? "red" : "green",
                        fontWeight: "bold",
                      }}
                    >
                      {row.bounceStatus ? "Yes" : "No"}
                    </TableCell>
                    <TableCell>{row.ip}</TableCell>
                    <TableCell>{row.city}</TableCell>
                    <TableCell>{row.region}</TableCell>
                    <TableCell>{row.country}</TableCell>
                    <TableCell>{row.device}</TableCell>
                    <TableCell>{row.browser}</TableCell>
                    <TableCell>{row.os}</TableCell>
                    <TableCell>{row.totalClick}</TableCell>
                    <TableCell>{row.totalOpen}</TableCell>
                    <TableCell>
                      {row.lastClick
                        ? new Date(row.lastClick).toLocaleString()
                        : "NA"}
                    </TableCell>
                    <TableCell
                      sx={{
                        color: row.unsubscribe ? "red" : "green",
                        fontWeight: "bold",
                      }}
                    >
                      {row.unsubscribe ? "Yes" : "No"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAnalyticsOpen(false)}>Close</Button>
          {/* <Button
            variant="outlined"
            onClick={() => {
              const headers = [
                "Campaign",
                "Recipient",
                "Bounced",
                "IP",
                "City",
                "Region",
                "Country",
                "Device",
                "Browser",
                "OS",
                "Total Click",
                "Total Open",
                "Last Click",
                "Unsubscribed",
              ];
              const rows = dialogData.map((row) => [
                campaignSummary?.emailId || "",
                row.recipient,
                row.bounceStatus ? "Yes" : "No",
                row.ip || "NA",
                row.city || "NA",
                row.region || "NA",
                row.country || "NA",
                row.device || "NA",
                row.browser || "NA",
                row.os || "NA",
                row.totalClick,
                row.totalOpen,
                row.lastClick
                  ? new Date(row.lastClick).toLocaleString()
                  : "Invalid Date",
                row.unsubscribe ? "Yes" : "No",
              ]);

              const csv = [headers, ...rows].map((e) => e.join(",")).join("\n");
              const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
              const link = document.createElement("a");
              link.href = URL.createObjectURL(blob);
              link.download = `${campaignSummary?.emailId || "campaign"}.csv`;
              link.click();
            }}
          >
            Download CSV
          </Button> */}

          <Button
            variant="contained"
            onClick={async () => {
              const url = `${BASE_URL}/api/campaign/campaign-csv?emailId=${encodeURIComponent(
                campaignSummary.emailId
              )}`;

              try {
                const response = await fetch(url, {
                  headers: { "ngrok-skip-browser-warning": "true" },
                });
                const blob = await response.blob();

                const downloadUrl = window.URL.createObjectURL(blob);
                const link = document.createElement("a");
                link.href = downloadUrl;
                link.setAttribute(
                  "download",
                  `${campaignSummary.emailId}_data.csv`
                );
                document.body.appendChild(link);
                link.click();
                link.remove();
              } catch (err) {
                alert("Failed to download CSV: " + err.message);
              }
            }}
          >
            Download CSV
          </Button>
        </DialogActions>

        {/* <DialogActions>
          <Button onClick={() => setAnalyticsOpen(false)}>Close</Button>
        </DialogActions> */}
      </Dialog>
    </Box>
  );
}
