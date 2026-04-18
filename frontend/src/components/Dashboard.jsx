
const SENTIMENT_EMOJI = {
  negative: "😠",
  neutral:  "😐",
  positive: "😊",
};
import { useState, useEffect } from "react";
import API from "../api/axios";

const PRIORITY_COLORS = {
  critical: { bg: "#2d0a0a", border: "#ef4444", badge: "#ef4444", text: "CRITICAL" },
  high:     { bg: "#2d1a0a", border: "#f97316", badge: "#f97316", text: "HIGH" },
  medium:   { bg: "#1a1a2d", border: "#3b82f6", badge: "#3b82f6", text: "MEDIUM" },
  low:      { bg: "#0a2d1a", border: "#22c55e", badge: "#22c55e", text: "LOW" },
};

export default function Dashboard() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState(null);
  // Track generated replies per complaint: { [complaintId]: { loading, reply, error } }
  const [replies, setReplies]       = useState({});

  // Fetch complaints on mount
  useEffect(() => {
    fetchComplaints();
  }, []);

  async function fetchComplaints() {
    try {
      setLoading(true);
      const res = await API.get("/complaints");
      setComplaints(res.data.data || []);
    } catch (err) {
      setError("Could not load complaints. Is the backend running?");
    } finally {
      setLoading(false);
    }
  }

  // async function generateReply(complaint) {
  //   const id = complaint._id;

  //   // Set loading state for this specific complaint
  //   setReplies((prev) => ({
  //     ...prev,
  //     [id]: { loading: true, reply: null, error: null },
  //   }));

  //   try {
  //     const res = await API.post("/generate-response", { text: complaint.text });
  //     setReplies((prev) => ({
  //       ...prev,
  //       [id]: { loading: false, reply: res.data.reply, error: null, tone: res.data.tone },
  //     }));
  //   } catch (err) {
  //     setReplies((prev) => ({
  //       ...prev,
  //       [id]: {
  //         loading: false,
  //         reply: null,
  //         error: err.response?.data?.message || "Failed to generate response",
  //       },
  //     }));
  //   }
  // }

  async function generateReply(complaint) {
  const id   = complaint._id;
  const text = complaint.text || complaint.complaintText || complaint.description || "";

  // DEBUG — if text is empty you'll see which fields actually exist
  console.log("[generateReply] Complaint:", complaint);
  console.log("[generateReply] Text to send:", text || "⚠️ EMPTY — check field name above");

  setReplies((prev) => ({
    ...prev,
    [id]: { loading: true, reply: null, error: null },
  }));

  try {
    const res = await API.post("/generate-response", { text });
    console.log("[generateReply] ✅ Reply received:", res.data.reply?.slice(0, 60));

    setReplies((prev) => ({
      ...prev,
      [id]: {
        loading: false,
        reply:   res.data.reply,
        error:   null,
        tone:    res.data.tone,
      },
    }));
  } catch (err) {
    console.error("[generateReply] ❌ Failed:", err.response?.data || err.message);

    setReplies((prev) => ({
      ...prev,
      [id]: {
        loading: false,
        reply:   null,
        error:   err.response?.data?.message || "Failed to generate response. Check console.",
      },
    }));
  }
}

  function copyReply(id) {
    const text = replies[id]?.reply;
    if (text) {
      navigator.clipboard.writeText(text);
      // Briefly show "Copied!"
      setReplies((prev) => ({
        ...prev,
        [id]: { ...prev[id], copied: true },
      }));
      setTimeout(() => {
        setReplies((prev) => ({
          ...prev,
          [id]: { ...prev[id], copied: false },
        }));
      }, 2000);
    }
  }

  const colors = PRIORITY_COLORS;

  return (
    <div style={styles.page}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <span style={styles.logo}>🏦</span>
          <div>
            <h1 style={styles.title}>Complaint Dashboard</h1>
            <p style={styles.subtitle}>AI-Powered Response Generator</p>
          </div>
        </div>
        <button onClick={fetchComplaints} style={styles.refreshBtn}>
          🔄 Refresh
        </button>
      </div>

      {/* Stats Bar */}
      {!loading && !error && (
        <div style={styles.statsBar}>
          {["critical", "high", "medium", "low"].map((p) => {
            const count = complaints.filter((c) => c.priority === p).length;
            return (
              <div key={p} style={{ ...styles.statItem, borderColor: colors[p].badge }}>
                <span style={{ ...styles.statDot, background: colors[p].badge }} />
                <span style={styles.statLabel}>{p.toUpperCase()}</span>
                <span style={styles.statCount}>{count}</span>
              </div>
            );
          })}
          <div style={styles.statItem}>
            <span style={styles.statLabel}>TOTAL</span>
            <span style={styles.statCount}>{complaints.length}</span>
          </div>
        </div>
      )}

      {/* States */}
      {loading && <div style={styles.centered}>⏳ Loading complaints...</div>}
      {error   && <div style={{ ...styles.centered, color: "#ef4444" }}>❌ {error}</div>}
      {!loading && !error && complaints.length === 0 && (
        <div style={styles.centered}>No complaints yet. Submit one from the form!</div>
      )}

      {/* Complaint Cards */}
      <div style={styles.grid}>
        {(complaints || []).map((c) => {
          const col   = colors[c.priority] || colors.medium;
          const state = replies[c._id] || {};

          return (
            <div
              key={c._id}
              style={{
                ...styles.card,
                background: col.bg,
                borderColor: col.border,
              }}
            >
              {/* Card Header */}
              <div style={styles.cardHeader}>
                <div style={styles.badges}>
                  <span style={{ ...styles.badge, background: col.badge }}>
                    {col.text}
                  </span>
                  <span style={{ ...styles.badge, background: "#334155" }}>
                    {SENTIMENT_EMOJI[c.sentiment]} {c.sentiment?.toUpperCase()}
                  </span>
                  <span style={{ ...styles.badge, background: "#1e3a5f" }}>
                    {c.category?.replace("_", " ").toUpperCase()}
                  </span>
                </div>
                <span style={styles.source}>📡 {c.source?.replace("_", " ")}</span>
              </div>

              {/* Complaint Text */}
              <p style={styles.complaintText}>{c.text}</p>

              {/* Meta */}
              <div style={styles.meta}>
                <span style={styles.status}>● {c.status?.toUpperCase()}</span>
                <span style={styles.date}>
                  {new Date(c.createdAt).toLocaleString("en-IN", {
                    day: "2-digit", month: "short", year: "numeric",
                    hour: "2-digit", minute: "2-digit",
                  })}
                </span>
              </div>

              {/* Generate Reply Button */}
              {!state.reply && (
                <button
                  onClick={() => generateReply(c)}
                  disabled={state.loading}
                  style={{
                    ...styles.genBtn,
                    opacity: state.loading ? 0.6 : 1,
                    cursor: state.loading ? "not-allowed" : "pointer",
                  }}
                >
                  {state.loading ? "⏳ Generating..." : "🤖 Generate AI Reply"}
                </button>
              )}

              {/* Error */}
              {state.error && (
                <div style={styles.replyError}>❌ {state.error}</div>
              )}

              {/* Reply Box */}
              {state.reply && (
                <div style={styles.replyBox}>
                  <div style={styles.replyHeader}>
                    <span style={styles.replyTitle}>
                      🤖 AI-Generated Reply
                      {state.tone === "empathetic-urgent" && (
                        <span style={styles.urgentTag}> ⚡ URGENT TONE</span>
                      )}
                    </span>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button
                        onClick={() => copyReply(c._id)}
                        style={styles.copyBtn}
                      >
                        {state.copied ? "✅ Copied!" : "📋 Copy"}
                      </button>
                      <button
                        onClick={() =>
                          setReplies((prev) => ({ ...prev, [c._id]: {} }))
                        }
                        style={styles.closeBtn}
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                  <pre style={styles.replyText}>{state.reply}</pre>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Styles ────────────────────────────────────────────────
const styles = {
  page: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
    padding: "32px 24px",
    fontFamily: "'Segoe UI', sans-serif",
    color: "#f1f5f9",
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "24px",
    flexWrap: "wrap",
    gap: "16px",
  },
  headerLeft: { display: "flex", alignItems: "center", gap: "16px" },
  logo:       { fontSize: "40px" },
  title:      { margin: 0, fontSize: "24px", fontWeight: 700, color: "#f1f5f9" },
  subtitle:   { margin: "4px 0 0", fontSize: "13px", color: "#64748b" },
  refreshBtn: {
    padding: "10px 20px",
    background: "#1e293b",
    border: "1px solid #334155",
    borderRadius: "8px",
    color: "#94a3b8",
    fontSize: "13px",
    cursor: "pointer",
  },
  statsBar: {
    display: "flex",
    gap: "12px",
    marginBottom: "28px",
    flexWrap: "wrap",
  },
  statItem: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    background: "#1e293b",
    border: "1px solid",
    borderColor: "#334155",
    borderRadius: "8px",
    padding: "8px 16px",
  },
  statDot:   { width: "8px", height: "8px", borderRadius: "50%" },
  statLabel: { fontSize: "11px", fontWeight: 700, color: "#64748b", letterSpacing: "0.5px" },
  statCount: { fontSize: "16px", fontWeight: 700, color: "#f1f5f9" },
  centered:  { textAlign: "center", padding: "60px", color: "#64748b", fontSize: "15px" },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(480px, 1fr))",
    gap: "20px",
  },
  card: {
    border: "1px solid",
    borderRadius: "14px",
    padding: "24px",
    transition: "transform 0.2s",
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "14px",
    flexWrap: "wrap",
    gap: "8px",
  },
  badges: { display: "flex", gap: "6px", flexWrap: "wrap" },
  badge: {
    fontSize: "10px",
    fontWeight: 700,
    padding: "3px 10px",
    borderRadius: "20px",
    color: "#fff",
    letterSpacing: "0.5px",
  },
  source:        { fontSize: "11px", color: "#64748b" },
  complaintText: {
    margin: "0 0 14px",
    fontSize: "14px",
    color: "#cbd5e1",
    lineHeight: 1.6,
    borderLeft: "3px solid #334155",
    paddingLeft: "12px",
  },
  meta: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "16px",
  },
  status: { fontSize: "11px", color: "#22c55e", fontWeight: 600 },
  date:   { fontSize: "11px", color: "#475569" },
  genBtn: {
    width: "100%",
    padding: "12px",
    background: "linear-gradient(135deg, #7c3aed, #4f46e5)",
    border: "none",
    borderRadius: "8px",
    color: "#fff",
    fontSize: "14px",
    fontWeight: 600,
    letterSpacing: "0.3px",
    transition: "all 0.2s",
  },
  replyError: {
    marginTop: "12px",
    padding: "12px",
    background: "#2a0f0f",
    border: "1px solid #7f1d1d",
    borderRadius: "8px",
    fontSize: "13px",
    color: "#f87171",
  },
  replyBox: {
    marginTop: "16px",
    background: "#0f1e0f",
    border: "1px solid #166534",
    borderRadius: "10px",
    overflow: "hidden",
  },
  replyHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "12px 16px",
    background: "#0a2a0a",
    borderBottom: "1px solid #166534",
  },
  replyTitle:  { fontSize: "12px", fontWeight: 700, color: "#4ade80" },
  urgentTag:   { color: "#fbbf24", marginLeft: "6px" },
  copyBtn: {
    padding: "4px 12px",
    background: "#1a3a1a",
    border: "1px solid #166534",
    borderRadius: "6px",
    color: "#4ade80",
    fontSize: "11px",
    fontWeight: 600,
    cursor: "pointer",
  },
  closeBtn: {
    padding: "4px 10px",
    background: "transparent",
    border: "1px solid #334155",
    borderRadius: "6px",
    color: "#64748b",
    fontSize: "12px",
    cursor: "pointer",
  },
  replyText: {
    margin: 0,
    padding: "16px",
    fontSize: "12px",
    color: "#86efac",
    lineHeight: 1.7,
    whiteSpace: "pre-wrap",
    fontFamily: "'Segoe UI', sans-serif",
    maxHeight: "300px",
    overflowY: "auto",
  },
};