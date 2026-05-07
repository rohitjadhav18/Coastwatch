/**
 * @file server.js
 * @description Main server file for the Ocean Hazard backend.
 */
require('dotenv').config(); 

const express = require("express");
const cors = require("cors");
const http = require('http');
const { Server } = require("socket.io");
const mongoose = require("mongoose");
const connectDB = require("./config/db");


// --- Import Routes ---
const authRoutes = require("./routes/authRoutes");
const reportRoutes = require("./routes/reportRoutes");
const socialMediaRoutes = require("./routes/socialMediaRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const hotspotRoutes = require("./routes/hotspotRoutes");

// --- Import Scheduler ---
// ✨ FIX: Correct path to go up one directory from 'src'
const { startScheduler } = require('../scheduler');

const app = express();
const server = http.createServer(app);

// --- Setup Socket.IO ---
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

// --- Connect to Database ---
connectDB();

// --- Middleware ---
app.use(cors());
app.use(express.json()); // ✨ Added to parse JSON bodies

// If DB is unavailable, fail fast (avoid 10s buffering timeouts).
app.use((req, res, next) => {
  if (req.path === "/") return next();
  if (mongoose.connection.readyState === 1) return next();
  return res.status(503).json({
    error: "Database unavailable",
    message: "MongoDB connection is down; try again later."
  });
});

// Make `io` object available on every request
app.use((req, res, next) => {
  req.io = io;
  return next();
});

// --- Define API Routes ---
app.use("/auth", authRoutes);
app.use("/reports", reportRoutes);
app.use("/socialmedia", socialMediaRoutes);
app.use("/dashboard", dashboardRoutes);
app.use("/api/hotspots", hotspotRoutes);

// Simple root route
app.get("/", (req, res) => {
  res.send("Ocean Hazard Backend is running 🌊");
});

// --- Socket.IO Connection Handler ---
io.on('connection', (socket) => {
  console.log('🔌 A user connected to Socket.IO');
  socket.on('disconnect', () => {
    console.log('🔌 A user disconnected');
  });
});

// --- Start Background Scheduler ---
startScheduler();

// --- Start Server ---
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));