
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: "1mb" }));

// Health check
app.get("/", (req, res) => {
  res.json({
    name: "FNF Online Revival",
    status: "online",
    protocol: 26
  });
});

// Server health endpoint
app.get("/health", (req, res) => {
  res.json({
    status: "healthy",
    uptime: process.uptime()
  });
});

// Initial polling endpoint
app.post("/poll", (req, res) => {
  res.status(503).json({
    error: "server_initializing",
    message: "Multiplayer networking is not ready yet."
  });
});

// Start server
app.listen(PORT, "0.0.0.0", () => {
  console.log(
    `FNF Online Revival running on port ${PORT}`
  );
});
