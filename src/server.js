const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { handlePoll } = require("./network/poll");
const { handleAuth } = require("./network/auth");
const { initDatabase } = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/", (req, res) => {
  res.json({
    name: "FNF Online Revival",
    status: "online",
    protocol: 26
  });
});

app.get("/health", (req, res) => {
  res.json({
    status: "healthy",
    uptime: process.uptime()
  });
});

app.post("/auth", handleAuth);
app.post("/poll", handlePoll);

async function start() {
  await initDatabase();

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`FNF Online Revival running on port ${PORT}`);
  });
}

start().catch(error => {
  console.error("Server startup failed:", error);
  process.exit(1);
});
