import { useState } from "react";
import ComplaintForm from "./components/ComplaintForm";
import Dashboard from "./components/Dashboard";

function App() {
  const [view, setView] = useState("dashboard"); // "form" | "dashboard"

  return (
    <div style={{ fontFamily: "'Segoe UI', sans-serif" }}>
      {/* Nav */}
      <div style={{
        display: "flex",
        gap: "12px",
        padding: "16px 24px",
        background: "#0f172a",
        borderBottom: "1px solid #1e293b",
        position: "sticky",
        top: 0,
        zIndex: 100,
      }}>
        <button
          onClick={() => setView("form")}
          style={{
            padding: "8px 20px",
            borderRadius: "6px",
            border: "1px solid #334155",
            background: view === "form" ? "#3b82f6" : "transparent",
            color: "#f1f5f9",
            cursor: "pointer",
            fontWeight: 600,
            fontSize: "13px",
          }}
        >
          📝 Submit Complaint
        </button>
        <button
          onClick={() => setView("dashboard")}
          style={{
            padding: "8px 20px",
            borderRadius: "6px",
            border: "1px solid #334155",
            background: view === "dashboard" ? "#3b82f6" : "transparent",
            color: "#f1f5f9",
            cursor: "pointer",
            fontWeight: 600,
            fontSize: "13px",
          }}
        >
          📊 Dashboard
        </button>
      </div>

      {view === "form" ? <ComplaintForm /> : <Dashboard />}
    </div>
  );
}

export default App;