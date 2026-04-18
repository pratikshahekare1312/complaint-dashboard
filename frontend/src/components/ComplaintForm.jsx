import { useState, useEffect, useRef } from "react";
import API from "../api/axios";

/* ── Inject keyframe animations once ─────────────────────────── */
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Syne:wght@700;800&display=swap');

  @keyframes float {
    0%,100% { transform: translateY(0px) rotate(0deg); }
    33%      { transform: translateY(-18px) rotate(2deg); }
    66%      { transform: translateY(-8px) rotate(-1deg); }
  }
  @keyframes pulse-ring {
    0%   { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(99,102,241,0.5); }
    70%  { transform: scale(1);    box-shadow: 0 0 0 14px rgba(99,102,241,0); }
    100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(99,102,241,0); }
  }
  @keyframes shimmer {
    0%   { background-position: -400px 0; }
    100% { background-position: 400px 0; }
  }
  @keyframes slideUp {
    from { opacity:0; transform:translateY(24px); }
    to   { opacity:1; transform:translateY(0); }
  }
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
  @keyframes badgePop {
    0%   { transform:scale(0.6); opacity:0; }
    80%  { transform:scale(1.08); }
    100% { transform:scale(1); opacity:1; }
  }
  @keyframes gradientShift {
    0%,100% { background-position: 0% 50%; }
    50%     { background-position: 100% 50%; }
  }

  .cf-textarea::placeholder { color: #475569; }
  .cf-textarea:focus        { outline:none; border-color:#6366f1 !important; box-shadow: 0 0 0 3px rgba(99,102,241,0.15), 0 0 24px rgba(99,102,241,0.1); }
  .cf-select:focus          { outline:none; border-color:#6366f1 !important; box-shadow: 0 0 0 3px rgba(99,102,241,0.15); }
  .cf-source-btn:hover      { border-color:#6366f1 !important; background:rgba(99,102,241,0.12) !important; transform:translateY(-1px); }
  .cf-submit:hover:not(:disabled) { transform:translateY(-2px); box-shadow: 0 8px 30px rgba(99,102,241,0.5) !important; }
  .cf-submit:active:not(:disabled){ transform:translateY(0px); }
`;

function getBadgeColor(value, type) {
  if (type === "category") {
    const map = { fraud:"#dc2626", loan:"#d97706", credit_card:"#7c3aed", account:"#0284c7", general:"#475569" };
    return map[value] || "#475569";
  }
  if (type === "sentiment") {
    return { negative:"#dc2626", neutral:"#d97706", positive:"#16a34a" }[value] || "#475569";
  }
  if (type === "priority") {
    return { critical:"#dc2626", high:"#f97316", medium:"#3b82f6", low:"#22c55e" }[value] || "#475569";
  }
  return "#475569";
}

const SOURCES = [
  { value:"email",        label:"📧 Email" },
  { value:"social_media", label:"📱 Social Media" },
  { value:"phone_call",   label:"📞 Phone Call" },
  { value:"chat",         label:"💬 Live Chat" },
];

const MAX_CHARS = 600;

export default function ComplaintForm() {
  const [text, setText]       = useState("");
  const [source, setSource]   = useState("email");
  const [status, setStatus]   = useState("idle");
  const [result, setResult]   = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [focused, setFocused] = useState(false);
  const styleRef = useRef(false);

  /* Inject CSS once */
  useEffect(() => {
    if (styleRef.current) return;
    styleRef.current = true;
    const el = document.createElement("style");
    el.textContent = CSS;
    document.head.appendChild(el);
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!text.trim() || status === "loading") return;
    setStatus("loading");
    setResult(null);
    setErrorMsg("");
    try {
      const res = await API.post("/complaints", { text, source });
      setResult(res.data.data || res.data);
      setStatus("success");
      setText("");
    } catch (err) {
      setErrorMsg(err.response?.data?.message || "Could not reach the server. Is the backend running?");
      setStatus("error");
    }
  }

  const charPct  = Math.min((text.length / MAX_CHARS) * 100, 100);
  const charColor = text.length > MAX_CHARS * 0.85 ? "#f97316" : text.length > MAX_CHARS * 0.6 ? "#eab308" : "#6366f1";

  return (
    <div style={styles.page}>

      {/* ── Floating blobs ──────────────────────────── */}
      <div style={{...styles.blob, width:420, height:420, top:-80, left:-120, background:"radial-gradient(circle, rgba(99,102,241,0.18) 0%, transparent 70%)", animationDelay:"0s"}} />
      <div style={{...styles.blob, width:300, height:300, bottom:40, right:-60, background:"radial-gradient(circle, rgba(139,92,246,0.14) 0%, transparent 70%)", animationDelay:"2s"}} />
      <div style={{...styles.blob, width:200, height:200, top:"40%", right:"15%", background:"radial-gradient(circle, rgba(6,182,212,0.1) 0%, transparent 70%)", animationDelay:"4s"}} />

      {/* ── Card ────────────────────────────────────── */}
      <div style={styles.card}>

        {/* Grid lines overlay */}
        <div style={styles.gridOverlay} />

        {/* Header */}
        <div style={styles.header}>
          <div style={styles.iconWrap}>
            <span style={{fontSize:26}}>🏦</span>
          </div>
          <div>
            <h1 style={styles.title}>Submit a Complaint</h1>
            <p style={styles.subtitle}>AI-powered analysis · Instant categorization</p>
          </div>
        </div>

        {/* Divider */}
        <div style={styles.divider} />

        <form onSubmit={handleSubmit} style={{display:"flex", flexDirection:"column", gap:22}}>

          {/* Source selector — pill buttons */}
          <div>
            <label style={styles.label}>
              <span style={styles.labelDot} />
              Channel Source
            </label>
            <div style={styles.sourceRow}>
              {SOURCES.map(s => (
                <button
                  key={s.value}
                  type="button"
                  className="cf-source-btn"
                  onClick={() => setSource(s.value)}
                  style={{
                    ...styles.sourceBtn,
                    borderColor: source === s.value ? "#6366f1" : "rgba(99,102,241,0.2)",
                    background:  source === s.value ? "rgba(99,102,241,0.2)" : "rgba(255,255,255,0.03)",
                    color:       source === s.value ? "#a5b4fc" : "#64748b",
                    fontWeight:  source === s.value ? 600 : 400,
                  }}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Textarea */}
          <div style={{position:"relative"}}>
            <label style={styles.label}>
              <span style={styles.labelDot} />
              Complaint Details
            </label>
            <textarea
              className="cf-textarea"
              value={text}
              onChange={e => setText(e.target.value.slice(0, MAX_CHARS))}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              placeholder="Describe your issue in detail — our AI will analyze sentiment, urgency, and category instantly..."
              rows={6}
              style={{
                ...styles.textarea,
                borderColor: focused ? "#6366f1" : "rgba(99,102,241,0.2)",
              }}
            />
            {/* Char counter bar */}
            <div style={styles.charRow}>
              <div style={styles.charBarTrack}>
                <div style={{...styles.charBarFill, width:`${charPct}%`, background:charColor, transition:"width 0.2s, background 0.3s"}} />
              </div>
              <span style={{...styles.charCount, color: charColor}}>
                {text.length}/{MAX_CHARS}
              </span>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="cf-submit"
            disabled={!text.trim() || status === "loading"}
            style={{
              ...styles.submitBtn,
              opacity: !text.trim() ? 0.5 : 1,
              cursor:  !text.trim() || status === "loading" ? "not-allowed" : "pointer",
            }}
          >
            {status === "loading" ? (
              <span style={{display:"flex", alignItems:"center", gap:10, justifyContent:"center"}}>
                <span style={styles.spinner} />
                Analyzing with AI...
              </span>
            ) : (
              <span style={{display:"flex", alignItems:"center", gap:8, justifyContent:"center"}}>
                🚀 Submit & Analyze
              </span>
            )}
          </button>
        </form>

        {/* ── Error ───────────────────────────────── */}
        {status === "error" && (
          <div style={{...styles.resultBox, ...styles.errorBox, animation:"slideUp 0.35s ease"}}>
            <div style={styles.resultIcon}>❌</div>
            <p style={{margin:"8px 0 0", fontSize:13, color:"#fca5a5", lineHeight:1.5}}>{errorMsg}</p>
          </div>
        )}

        {/* ── Success ─────────────────────────────── */}
        {status === "success" && result && (
          <div style={{...styles.resultBox, ...styles.successBox, animation:"slideUp 0.4s ease"}}>
            <div style={{display:"flex", alignItems:"center", gap:10, marginBottom:16}}>
              <div style={styles.resultIcon}>✅</div>
              <div>
                <p style={styles.successTitle}>Complaint Received & Analyzed</p>
                <p style={{margin:0, fontSize:11, color:"#4ade80", opacity:0.7}}>Powered by AI classification</p>
              </div>
            </div>

            {/* Badges */}
            <div style={styles.badgeGrid}>
              {[
                { label:"Category",  value: result.category?.replace("_"," ").toUpperCase(),  type:"category",  icon:"🏷" },
                { label:"Sentiment", value: result.sentiment?.toUpperCase(),                   type:"sentiment", icon:"🧠" },
                { label:"Priority",  value: result.priority?.toUpperCase(),                    type:"priority",  icon:"⚡" },
                { label:"Status",    value: result.status?.toUpperCase(),                      color:"#0ea5e9",  icon:"📌" },
              ].map((b, i) => (
                <div key={b.label} style={{...styles.badgeCard, animationDelay:`${i*0.08}s`, animation:"badgePop 0.4s ease forwards", opacity:0}}>
                  <span style={styles.badgeIcon}>{b.icon}</span>
                  <span style={styles.badgeLabel}>{b.label}</span>
                  <span style={{
                    ...styles.badgePill,
                    background: b.color || getBadgeColor(b.type === "category" ? result.category : b.type === "sentiment" ? result.sentiment : result.priority, b.type),
                  }}>
                    {b.value}
                  </span>
                </div>
              ))}
            </div>

            {result.reason && (
              <div style={styles.reasonBox}>
                <span style={{fontSize:13, marginRight:6}}>💡</span>
                <p style={{margin:0, fontSize:12, color:"#94a3b8", lineHeight:1.6, fontStyle:"italic"}}>{result.reason}</p>
              </div>
            )}

            <div style={styles.footerRow}>
              <span style={{fontSize:11, color:"#334155"}}>
                🤖{" "}
                <span style={{color: result.aiSource === "ai" ? "#60a5fa" : "#f59e0b"}}>
                  {result.aiSource === "ai" ? "Claude AI" : "Fallback Rules"}
                </span>
              </span>
              <span style={{fontSize:11, color:"#334155", fontFamily:"monospace"}}>
                ID: {result._id?.slice(-8)}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Styles ──────────────────────────────────────────────────── */
const styles = {
  page: {
    minHeight:      "100vh",
    background:     "#060914",
    display:        "flex",
    alignItems:     "flex-start",
    justifyContent: "center",
    padding:        "52px 20px 60px",
    fontFamily:     "'DM Sans', sans-serif",
    position:       "relative",
    overflow:       "hidden",
  },
  blob: {
    position:      "absolute",
    borderRadius:  "50%",
    pointerEvents: "none",
    animation:     "float 8s ease-in-out infinite",
  },
  card: {
    width:        "100%",
    maxWidth:     580,
    background:   "rgba(15,18,36,0.85)",
    backdropFilter:"blur(20px)",
    WebkitBackdropFilter:"blur(20px)",
    border:       "1px solid rgba(99,102,241,0.2)",
    borderRadius: 20,
    padding:      "36px 36px 32px",
    position:     "relative",
    overflow:     "hidden",
    boxShadow:    "0 0 0 1px rgba(99,102,241,0.05), 0 24px 80px rgba(0,0,0,0.5)",
    zIndex:       1,
  },
  gridOverlay: {
    position:        "absolute",
    inset:           0,
    backgroundImage: "linear-gradient(rgba(99,102,241,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.04) 1px, transparent 1px)",
    backgroundSize:  "32px 32px",
    pointerEvents:   "none",
    borderRadius:    20,
  },
  header: {
    display:     "flex",
    alignItems:  "center",
    gap:         14,
    marginBottom:20,
    position:    "relative",
  },
  iconWrap: {
    width:           52,
    height:          52,
    borderRadius:    14,
    background:      "rgba(99,102,241,0.15)",
    border:          "1px solid rgba(99,102,241,0.3)",
    display:         "flex",
    alignItems:      "center",
    justifyContent:  "center",
    flexShrink:      0,
    animation:       "pulse-ring 3s ease-in-out infinite",
  },
  title: {
    margin:     0,
    fontSize:   22,
    fontWeight: 800,
    fontFamily: "'Syne', sans-serif",
    color:      "#e2e8f0",
    letterSpacing: "-0.3px",
  },
  subtitle: {
    margin:    "3px 0 0",
    fontSize:  12,
    color:     "#4f46e5",
    fontWeight:500,
    letterSpacing:"0.3px",
  },
  divider: {
    height:     1,
    background: "linear-gradient(90deg, rgba(99,102,241,0.4) 0%, rgba(99,102,241,0.05) 100%)",
    marginBottom:24,
  },
  label: {
    display:       "flex",
    alignItems:    "center",
    gap:           6,
    fontSize:      11,
    fontWeight:    600,
    color:         "#6366f1",
    letterSpacing: "0.8px",
    textTransform: "uppercase",
    marginBottom:  10,
  },
  labelDot: {
    width:        6,
    height:       6,
    borderRadius: "50%",
    background:   "#6366f1",
    flexShrink:   0,
  },
  sourceRow: {
    display:   "flex",
    gap:       8,
    flexWrap:  "wrap",
  },
  sourceBtn: {
    padding:      "8px 14px",
    borderRadius: 8,
    border:       "1px solid",
    fontSize:     12,
    cursor:       "pointer",
    transition:   "all 0.2s ease",
    fontFamily:   "'DM Sans', sans-serif",
  },
  textarea: {
    width:        "100%",
    padding:      "14px 16px",
    background:   "rgba(255,255,255,0.03)",
    border:       "1px solid",
    borderRadius: 12,
    color:        "#cbd5e1",
    fontSize:     14,
    resize:       "vertical",
    lineHeight:   1.7,
    boxSizing:    "border-box",
    fontFamily:   "'DM Sans', sans-serif",
    transition:   "border-color 0.2s, box-shadow 0.2s",
    minHeight:    130,
  },
  charRow: {
    display:        "flex",
    alignItems:     "center",
    gap:            10,
    marginTop:      8,
    justifyContent: "flex-end",
  },
  charBarTrack: {
    flex:         1,
    height:       3,
    borderRadius: 2,
    background:   "rgba(255,255,255,0.06)",
    overflow:     "hidden",
  },
  charBarFill: {
    height:       "100%",
    borderRadius: 2,
  },
  charCount: {
    fontSize:    11,
    fontWeight:  600,
    minWidth:    48,
    textAlign:   "right",
    fontFamily:  "monospace",
  },
  submitBtn: {
    width:        "100%",
    padding:      "15px",
    background:   "linear-gradient(135deg, #4f46e5 0%, #7c3aed 50%, #6366f1 100%)",
    backgroundSize:"200% 200%",
    border:       "none",
    borderRadius: 12,
    color:        "#fff",
    fontSize:     15,
    fontWeight:   600,
    fontFamily:   "'DM Sans', sans-serif",
    letterSpacing:"0.2px",
    transition:   "transform 0.2s, box-shadow 0.2s",
    boxShadow:    "0 4px 20px rgba(99,102,241,0.3)",
    animation:    "gradientShift 4s ease infinite",
  },
  spinner: {
    display:      "inline-block",
    width:        16,
    height:       16,
    border:       "2px solid rgba(255,255,255,0.3)",
    borderTopColor:"#fff",
    borderRadius: "50%",
    animation:    "spin 0.7s linear infinite",
  },
  resultBox: {
    marginTop:    20,
    borderRadius: 14,
    padding:      "20px",
    animation:    "slideUp 0.35s ease",
  },
  errorBox: {
    background: "rgba(220,38,38,0.08)",
    border:     "1px solid rgba(220,38,38,0.25)",
  },
  successBox: {
    background: "rgba(22,163,74,0.07)",
    border:     "1px solid rgba(22,163,74,0.25)",
  },
  resultIcon: {
    fontSize:   22,
    lineHeight: 1,
  },
  successTitle: {
    margin:     0,
    fontSize:   14,
    fontWeight: 700,
    color:      "#4ade80",
    fontFamily: "'Syne', sans-serif",
  },
  badgeGrid: {
    display:               "grid",
    gridTemplateColumns:   "1fr 1fr",
    gap:                   10,
    marginBottom:          14,
  },
  badgeCard: {
    background:   "rgba(255,255,255,0.04)",
    border:       "1px solid rgba(255,255,255,0.07)",
    borderRadius: 10,
    padding:      "10px 12px",
    display:      "flex",
    flexDirection:"column",
    gap:          4,
  },
  badgeIcon:  { fontSize: 14 },
  badgeLabel: { fontSize: 10, color: "#475569", fontWeight: 600, textTransform:"uppercase", letterSpacing:"0.5px" },
  badgePill: {
    display:      "inline-block",
    fontSize:     10,
    fontWeight:   700,
    padding:      "2px 8px",
    borderRadius: 20,
    color:        "#fff",
    letterSpacing:"0.4px",
    alignSelf:    "flex-start",
    marginTop:    2,
  },
  reasonBox: {
    display:      "flex",
    alignItems:   "flex-start",
    gap:          6,
    background:   "rgba(255,255,255,0.03)",
    border:       "1px solid rgba(255,255,255,0.06)",
    borderRadius: 8,
    padding:      "10px 12px",
    marginBottom: 12,
  },
  footerRow: {
    display:        "flex",
    justifyContent: "space-between",
    alignItems:     "center",
    paddingTop:     10,
    borderTop:      "1px solid rgba(255,255,255,0.05)",
  },
};
