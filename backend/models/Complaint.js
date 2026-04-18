const mongoose = require("mongoose");

const ComplaintSchema = new mongoose.Schema({
  text:      { type: String, required: true },
  source:    { type: String, default: "chat" },
  category:  { type: String, default: "other" },
  sentiment: { type: String, default: "neutral" },
  priority:  { type: String, default: "medium" },
  status:    { type: String, default: "open" }
}, { timestamps: true });

module.exports = mongoose.model("Complaint", ComplaintSchema);