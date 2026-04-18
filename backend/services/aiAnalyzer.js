const dns = require("dns");
dns.setDefaultResultOrder("ipv4first");
const Groq = require("groq-sdk");
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

// ✅ Fallback (always safe)
function fallbackAnalyze(text) {
  const lower = text.toLowerCase();

  let category = "other";
  if (lower.includes("loan") || lower.includes("emi")) category = "loan";
  else if (lower.includes("card") || lower.includes("credit")) category = "credit_card";
  else if (lower.includes("account") || lower.includes("balance")) category = "account";
  else if (lower.includes("fraud") || lower.includes("unauthorized")) category = "fraud";

  let sentiment = "neutral";
  if (lower.includes("angry") || lower.includes("fraud")) sentiment = "negative";
  else if (lower.includes("thank") || lower.includes("great")) sentiment = "positive";

  let priority = "medium";
  if (category === "fraud" && sentiment === "negative") priority = "critical";
  else if (sentiment === "negative") priority = "high";
  else if (sentiment === "positive") priority = "low";

  return { category, sentiment, priority, source: "fallback" };
}

// ✅ AI function
async function analyzeComplaint(text) {
  try {
    const response = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        {
          role: "system",
          content: `Analyze this banking complaint and return ONLY JSON:
{
  "category": "loan|credit_card|account|fraud|other",
  "sentiment": "positive|neutral|negative",
  "priority": "low|medium|high|critical"
}`,
        },
        {
          role: "user",
          content: text,
        },
      ],
      temperature: 0.1,
    });

    const raw = response.choices[0].message.content.trim();
    const parsed = JSON.parse(raw);

    return {
      category: parsed.category || "other",
      sentiment: parsed.sentiment || "neutral",
      priority: parsed.priority || "medium",
      source: "ai",
    };

  } catch (err) {
console.log("❌ AI ERROR:", err);
    return fallbackAnalyze(text);
  }
}

module.exports = analyzeComplaint;