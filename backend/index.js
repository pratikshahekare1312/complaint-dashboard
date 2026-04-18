require("dotenv").config();
const express  = require("express");
const mongoose = require("mongoose");
const cors     = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// Routes
const complaintRoutes      = require("./routes/complaints");
const generateResponseRoute = require("./routes/generateResponse");

app.use("/api/complaints",        complaintRoutes);
app.use("/api/generate-response", generateResponseRoute);

// Health checks
app.get("/", (req, res) => res.json({ status: "ok", message: "Server is running" }));
app.get("/health", (req, res) =>
  res.json({
    server:   "up",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  })
);

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB connected");
    app.listen(process.env.PORT || 5000, () => {
      console.log("🚀 Server running on http://localhost:5000");
      console.log("📍 Routes mounted:");
      console.log("   POST http://localhost:5000/api/generate-response");  // DEBUG
      console.log("   GET  http://localhost:5000/api/complaints");
    });
  })
  .catch((err) => {
    console.error("❌ MongoDB error:", err.message);
    process.exit(1);
  });