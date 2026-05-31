import { useState } from "react";
import TenantLayout, { GOLD, MESSAGES_INIT, TICKETS_INIT } from "./tenantlayout";

const SendIcon = () => (
  <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>
  </svg>
);

export default function TenantMessages() {
  const [messages, setMessages] = useState(MESSAGES_INIT);
  const [input,    setInput]    = useState("");

  const openCount = TICKETS_INIT.filter(t => !["Completed","Closed"].includes(t.status)).length;

  const send = () => {
    if (!input.trim()) return;
    setMessages(prev => [...prev, {
      from: "me", name: "You", initials: "SC", text: input.trim(),
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    }]);
    setInput("");
  };

  return (
    <TenantLayout openCount={openCount}>
      <div className="animate-fade-up" style={{ maxWidth: 540 }}>
        <div style={{ marginBottom: 22 }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: "#f1f5f9", margin: 0 }}>Messages</h1>
          <p style={{ fontSize: 13, color: "#475569", marginTop: 4 }}>Direct line to your property manager</p>
        </div>

        <div style={{
          background: "rgba(19,29,46,0.85)", border: "1px solid rgba(201,168,92,0.15)",
          borderRadius: 18, overflow: "hidden", display: "flex", flexDirection: "column",
          height: 480, backdropFilter: "blur(20px)"
        }}>
          {/* Header */}
          <div style={{ padding: "14px 18px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#e2e8f0" }}>Property Manager</div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 3 }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#34d399", display: "inline-block" }} />
              <span style={{ fontSize: 11, color: "#475569" }}>Online</span>
            </div>
          </div>

          {/* Messages */}
          <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>
            {messages.map((m, i) => (
              <div key={i} style={{
                display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 14,
                flexDirection: m.from === "me" ? "row-reverse" : "row"
              }}>
                <div style={{
                  width: 28, height: 28, borderRadius: "50%", flexShrink: 0,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 10, fontWeight: 700,
                  background: m.from === "me" ? "rgba(201,168,92,0.15)" : "rgba(100,116,139,0.2)",
                  color: m.from === "me" ? GOLD : "#94a3b8",
                  border: m.from === "me" ? "1px solid rgba(201,168,92,0.3)" : "1px solid rgba(100,116,139,0.3)"
                }}>{m.initials}</div>
                <div style={{ maxWidth: "72%", display: "flex", flexDirection: "column", alignItems: m.from === "me" ? "flex-end" : "flex-start" }}>
                  <div style={{
                    padding: "9px 13px", borderRadius: 14, fontSize: 12, lineHeight: 1.5, color: "#cbd5e1",
                    background: m.from === "me" ? "rgba(201,168,92,0.12)" : "rgba(255,255,255,0.05)",
                    border: m.from === "me" ? "1px solid rgba(201,168,92,0.2)" : "1px solid rgba(255,255,255,0.07)",
                    borderBottomRightRadius: m.from === "me" ? 4 : 14,
                    borderBottomLeftRadius:  m.from === "me" ? 14 : 4,
                  }}>{m.text}</div>
                  <span style={{ fontSize: 10, color: "#334155", marginTop: 4, padding: "0 4px" }}>{m.time}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Input */}
          <div style={{ padding: "10px 12px", borderTop: "1px solid rgba(255,255,255,0.06)", display: "flex", gap: 8 }}>
            <input
              className="chat-input"
              value={input} onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && send()}
              placeholder="Type a message..."
              style={{
                flex: 1, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 10, padding: "8px 12px", fontSize: 12, color: "#e2e8f0",
                outline: "none", fontFamily: "Outfit, sans-serif", transition: "border-color .2s"
              }}
            />
            <button onClick={send} style={{
              width: 34, height: 34, borderRadius: 10, flexShrink: 0, cursor: "pointer",
              background: "linear-gradient(135deg, #C9A85C, #b8964a)",
              border: "none", display: "flex", alignItems: "center", justifyContent: "center",
              color: "#fff", boxShadow: "0 0 16px rgba(201,168,92,0.35)"
            }}>
              <SendIcon />
            </button>
          </div>
        </div>
      </div>
    </TenantLayout>
  );
}