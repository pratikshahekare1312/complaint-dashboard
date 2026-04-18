const express = require("express");
const router = express.Router();
const Complaint = require("../models/Complaint");
const analyzeComplaint = require("../services/aiAnalyzer");

function mockAnalyze(text) {
  const lower = text.toLowerCase();

  let category = "other";
  if (lower.includes("loan") || lower.includes("emi")) category = "loan";
  else if (lower.includes("card") || lower.includes("credit")) category = "credit_card";
  else if (lower.includes("account") || lower.includes("balance")) category = "account";
  else if (lower.includes("fraud") || lower.includes("unauthorized")) category = "fraud";

  let sentiment = "neutral";
  if (lower.includes("angry") || lower.includes("fraud") || lower.includes("unauthorized")) sentiment = "negative";
  else if (lower.includes("thank") || lower.includes("great")) sentiment = "positive";

  let priority = "medium";
  if (category === "fraud" && sentiment === "negative") priority = "critical";
  else if (sentiment === "negative") priority = "high";
  else if (sentiment === "positive") priority = "low";

  return { category, sentiment, priority };
}


router.post("/", async (req, res) => {
  try {
    const { text, source } = req.body;

    if (!text || text.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Complaint text is required",
      });
    }

    // ✅ AI + fallback
    const { category, sentiment, priority, source: analyzedBy } =
      await analyzeComplaint(text);

    const complaint = new Complaint({
      text,
      source: source || "chat",
      category,
      sentiment,
      priority,
    });

    await complaint.save();

    res.status(201).json({
      success: true,
      message: "Complaint analyzed successfully",
      analyzedBy,
      data: complaint,
    });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get("/", async function(req, res) {
  try {
    const complaints = await Complaint.find().sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      count: complaints.length,
      data: complaints
    });
  } catch(err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;