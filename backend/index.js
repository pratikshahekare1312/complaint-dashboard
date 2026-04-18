require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");


const app = express();

app.use(cors());
app.use(express.json());

const complaintRoutes = require("./routes/complaints");
app.use("/api/complaints", complaintRoutes);

const generateResponseRoute = require("./routes/generateResponse");
app.use("/api/generate-response", generateResponseRoute);

app.get("/", function(req, res) {
  res.json({ status: "ok", message: "Server is running" });
});

app.get("/health", function(req, res) {
  res.json({
    server: "up",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected"
  });
});

mongoose.connect(process.env.MONGO_URI)
  .then(function() {
    console.log("✅ MongoDB connected");
    app.listen(process.env.PORT || 5000, function() {
      console.log("🚀 Server running on http://localhost:5000");
    });
  })
  .catch(function(err) {
    console.error("❌ MongoDB error:", err.message);
    process.exit(1);
  });