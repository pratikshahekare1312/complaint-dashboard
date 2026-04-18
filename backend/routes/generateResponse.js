// const express = require("express");
// const router = express.Router();

// // ─── Smart Response Templates ─────────────────────────────
// function generateSmartResponse(text) {
//   const lower = text.toLowerCase();

//   // Detect category
//   let category = "general";
//   if (lower.includes("fraud") || lower.includes("unauthorized") || lower.includes("scam")) {
//     category = "fraud";
//   } else if (lower.includes("loan") || lower.includes("emi")) {
//     category = "loan";
//   } else if (lower.includes("card") || lower.includes("credit")) {
//     category = "credit_card";
//   } else if (lower.includes("account") || lower.includes("balance")) {
//     category = "account";
//   }

//   // Detect urgency
//   const isAngry =
//     lower.includes("angry") ||
//     lower.includes("worst") ||
//     lower.includes("terrible") ||
//     lower.includes("fraud") ||
//     lower.includes("unauthorized");

//   // Response templates per category
//   const responses = {
//     fraud: `Dear Valued Customer,

// Thank you for bringing this to our immediate attention. We take all reports of fraudulent or unauthorized activity extremely seriously.

// We have escalated your case to our Fraud Investigation Team with CRITICAL priority. Here's what happens next:

// 1. Your account has been flagged for immediate security review.
// 2. A case ID has been assigned and our team will contact you within 2 hours.
// 3. Any suspicious transactions will be investigated and reversed if confirmed fraudulent.

// Please do NOT share your OTP, PIN, or passwords with anyone — including bank staff.

// We sincerely apologize for the distress caused and assure you this will be resolved promptly.

// Regards,
// Fraud Resolution Team
// Customer Support`,

//     loan: `Dear Valued Customer,

// Thank you for reaching out about your loan account. We understand how stressful financial discrepancies can be.

// Our Loans & EMI Support Team has received your concern and will:

// 1. Review your EMI payment history within 24 hours.
// 2. Verify any duplicate deductions and initiate a refund if applicable.
// 3. Provide a detailed account statement via email within 2 business days.

// You can also check your loan details anytime via our Net Banking portal under "Loan Accounts."

// We apologize for any inconvenience and appreciate your patience.

// Regards,
// Loans & Accounts Team
// Customer Support`,

//     credit_card: `Dear Valued Customer,

// Thank you for contacting us regarding your credit card concern. We understand this must be frustrating.

// Our Credit Card Support Team has noted your complaint and will:

// 1. Review all recent transactions on your card within 24 hours.
// 2. Place a temporary hold on suspicious charges if any are identified.
// 3. Issue a replacement card if necessary (delivered within 3–5 business days).

// If you believe your card details have been compromised, please reply to this message immediately and we will block your card right away.

// We sincerely apologize for the inconvenience caused.

// Regards,
// Credit Card Support Team
// Customer Support`,

//     account: `Dear Valued Customer,

// Thank you for getting in touch with us. We've received your concern regarding your bank account.

// Our Accounts Team will:

// 1. Review your account activity and the specific issue you've raised.
// 2. Rectify any discrepancies within 1–2 business days.
// 3. Send a confirmation email once the issue is resolved.

// For immediate self-service, you can view your full transaction history on our Mobile App or Net Banking portal.

// We apologize for any inconvenience and thank you for your patience.

// Regards,
// Accounts Support Team
// Customer Support`,

//     general: `Dear Valued Customer,

// Thank you for reaching out to us. We have received your complaint and have assigned it to the relevant support team.

// Our team will:

// 1. Review your concern thoroughly within 24–48 hours.
// 2. Contact you via your registered email or phone number with an update.
// 3. Work to resolve the issue as quickly as possible.

// We value your trust in us and sincerely apologize for any inconvenience caused. Your feedback helps us improve our services.

// Regards,
// Customer Support Team
// ${isAngry ? "\nWe understand your frustration and have marked this as HIGH PRIORITY." : ""}`,
//   };

//   return {
//     reply: responses[category],
//     category,
//     tone: isAngry ? "empathetic-urgent" : "standard",
//     generatedAt: new Date().toISOString(),
//   };
// }

// // ─── POST /api/generate-response ─────────────────────────
// router.post("/", function (req, res) {
//   try {
//     const { text } = req.body;

//     if (!text || text.trim() === "") {
//       return res.status(400).json({
//         success: false,
//         message: "Complaint text is required",
//       });
//     }

//     const result = generateSmartResponse(text);

//     return res.status(200).json({
//       success: true,
//       ...result,
//     });
//   } catch (err) {
//     return res.status(500).json({ success: false, message: err.message });
//   }
// });

// module.exports = router;





const express = require("express");
const router  = express.Router();

function generateSmartResponse(text) {
  const lower = text.toLowerCase();

  let category = "general";
  if (lower.includes("fraud") || lower.includes("unauthorized") || lower.includes("scam")) {
    category = "fraud";
  } else if (lower.includes("loan") || lower.includes("emi")) {
    category = "loan";
  } else if (lower.includes("card") || lower.includes("credit")) {
    category = "credit_card";
  } else if (lower.includes("account") || lower.includes("balance")) {
    category = "account";
  }

  const isAngry =
    lower.includes("angry")        ||
    lower.includes("worst")        ||
    lower.includes("terrible")     ||
    lower.includes("fraud")        ||
    lower.includes("unauthorized");

  const responses = {
    fraud: `Dear Valued Customer,

Thank you for bringing this to our immediate attention. We take all reports of fraudulent or unauthorized activity extremely seriously.

We have escalated your case to our Fraud Investigation Team with CRITICAL priority. Here's what happens next:

1. Your account has been flagged for immediate security review.
2. A case ID has been assigned and our team will contact you within 2 hours.
3. Any suspicious transactions will be investigated and reversed if confirmed fraudulent.

Please do NOT share your OTP, PIN, or passwords with anyone — including bank staff.

We sincerely apologize for the distress caused and assure you this will be resolved promptly.

Regards,
Fraud Resolution Team
Customer Support`,

    loan: `Dear Valued Customer,

Thank you for reaching out about your loan account. We understand how stressful financial discrepancies can be.

Our Loans & EMI Support Team has received your concern and will:

1. Review your EMI payment history within 24 hours.
2. Verify any duplicate deductions and initiate a refund if applicable.
3. Provide a detailed account statement via email within 2 business days.

You can also check your loan details anytime via our Net Banking portal under "Loan Accounts."

We apologize for any inconvenience and appreciate your patience.

Regards,
Loans & Accounts Team
Customer Support`,

    credit_card: `Dear Valued Customer,

Thank you for contacting us regarding your credit card concern. We understand this must be frustrating.

Our Credit Card Support Team has noted your complaint and will:

1. Review all recent transactions on your card within 24 hours.
2. Place a temporary hold on suspicious charges if any are identified.
3. Issue a replacement card if necessary (delivered within 3–5 business days).

If you believe your card details have been compromised, please reply to this message immediately and we will block your card right away.

We sincerely apologize for the inconvenience caused.

Regards,
Credit Card Support Team
Customer Support`,

    account: `Dear Valued Customer,

Thank you for getting in touch with us. We've received your concern regarding your bank account.

Our Accounts Team will:

1. Review your account activity and the specific issue you've raised.
2. Rectify any discrepancies within 1–2 business days.
3. Send a confirmation email once the issue is resolved.

For immediate self-service, you can view your full transaction history on our Mobile App or Net Banking portal.

We apologize for any inconvenience and thank you for your patience.

Regards,
Accounts Support Team
Customer Support`,

    general: `Dear Valued Customer,

Thank you for reaching out to us. We have received your complaint and have assigned it to the relevant support team.

Our team will:

1. Review your concern thoroughly within 24–48 hours.
2. Contact you via your registered email or phone number with an update.
3. Work to resolve the issue as quickly as possible.

We value your trust in us and sincerely apologize for any inconvenience caused.

Regards,
Customer Support Team`,
  };

  // Append urgency note for angry complaints in general category
  let reply = responses[category];
  if (isAngry && category === "general") {
    reply += "\n\nWe understand your frustration and have marked this as HIGH PRIORITY.";
  }

  return {
    reply,
    category,
    tone:        isAngry ? "empathetic-urgent" : "standard",
    generatedAt: new Date().toISOString(),
  };
}

// POST /api/generate-response
router.post("/", function (req, res) {
  console.log("[generate-response] Body received:", req.body);   // DEBUG

  // Accept both field names defensively
  const text = (req.body.text || req.body.complaintText || "").trim();

  if (!text) {
    console.warn("[generate-response] Missing text. Body was:", req.body);
    return res.status(400).json({
      success: false,
      message: "Complaint text is required. Send { text: '...' } in the request body.",
    });
  }

  try {
    const result = generateSmartResponse(text);
    console.log("[generate-response] Success — category:", result.category, "tone:", result.tone);
    return res.status(200).json({ success: true, ...result });
  } catch (err) {
    console.error("[generate-response] Error:", err.message);
    return res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;