const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { handlePoll } = require("./network/poll");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: "1mb" }));

// Main server information
app.get("/", (req, res) => {
  res.json({
    name: "FNF Online Revival",
    status: "online",
    protocol: 26
  });
});

// Health check
app.get("/health", (req, res) => {
  res.json({
    status: "healthy",
    uptime: process.uptime()
  });
});

// V-Slice networking
app.post("/poll", handlePoll);

// Start server
app.listen(PORT, "0.0.0.0", () => {
  console.log(`FNF Online Revival running on port ${PORT}`);
});
