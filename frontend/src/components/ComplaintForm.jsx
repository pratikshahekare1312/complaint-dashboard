// ONLY showing the UPDATED SUCCESS SECTION (rest remains SAME)

{/* Success Result */}
{status === "success" && result && (
  <div style={styles.successBox}>
    <p style={styles.successTitle}>✅ Complaint Submitted & Analyzed!</p>

    <div style={styles.tagRow}>
      <span style={styles.tagLabel}>Category</span>
      <span style={{ ...styles.tag, background: getBadgeColor(result.category, "category") }}>
        {result.category?.replace("_", " ").toUpperCase()}
      </span>

      <span style={styles.tagLabel}>Sentiment</span>
      <span style={{ ...styles.tag, background: getBadgeColor(result.sentiment, "sentiment") }}>
        {result.sentiment?.toUpperCase()}
      </span>

      <span style={styles.tagLabel}>Priority</span>
      <span style={{ ...styles.tag, background: getBadgeColor(result.priority, "priority") }}>
        {result.priority?.toUpperCase()}
      </span>

      <span style={styles.tagLabel}>Status</span>
      <span style={{ ...styles.tag, background: "#0ea5e9" }}>
        {result.status?.toUpperCase()}
      </span>
    </div>

    {/* 🆕 AI Reason */}
    {result.reason && (
      <p
        style={{
          margin: "10px 0 6px",
          fontSize: "12px",
          color: "#94a3b8",
          lineHeight: 1.5,
          fontStyle: "italic",
        }}
      >
        💡 {result.reason}
      </p>
    )}

    {/* 🆕 AI Badge */}
    <p style={{ margin: "6px 0 0", fontSize: "11px", color: "#475569" }}>
      🤖 Analyzed by:{" "}
      <span style={{ color: result.aiSource === "ai" ? "#60a5fa" : "#f59e0b" }}>
        {result.aiSource === "ai" ? "Claude AI" : "Fallback Rules"}
      </span>
    </p>

    <p style={styles.idText}>🆔 ID: {result._id}</p>
  </div>
)}