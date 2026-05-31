import { useState } from "react";

// ── CSS ──────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Playfair+Display:wght@600;700&display=swap');
  *, *::before, *::after { font-family: 'Outfit', sans-serif; box-sizing: border-box; }
  .font-display { font-family: 'Playfair Display', serif; }
  @keyframes float  { 0%,100%{transform:translateY(0) rotate(0)} 50%{transform:translateY(-18px) rotate(4deg)} }
  @keyframes float2 { 0%,100%{transform:translateY(0) rotate(0)} 50%{transform:translateY(-12px) rotate(-3deg)} }
  @keyframes fadeUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
  @keyframes pulse-ring { 0%{transform:scale(0.95);opacity:.6} 50%{transform:scale(1.05);opacity:.2} 100%{transform:scale(0.95);opacity:.6} }
  @keyframes spin { to{transform:rotate(360deg)} }
  @keyframes slideIn { from{opacity:0;transform:translateX(16px)} to{opacity:1;transform:translateX(0)} }
  .animate-float  { animation: float  6s ease-in-out infinite; }
  .animate-float2 { animation: float2 8s ease-in-out infinite; }
  .animate-fade-up { animation: fadeUp .5s ease forwards; }
  .animate-slide-in { animation: slideIn .35s ease forwards; }
  .animate-spin { animation: spin .8s linear infinite; }
  .pulse-ring { animation: pulse-ring 2.5s ease-in-out infinite; }
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: rgba(201,168,92,0.25); border-radius: 2px; }
  .gold-glow { box-shadow: 0 0 30px rgba(201,168,92,0.35); }
  .gold-glow:hover { box-shadow: 0 0 42px rgba(201,168,92,0.55); }
  .glass-card {
    background: rgba(19,29,46,0.85);
    border: 1px solid rgba(255,255,255,0.08);
    backdrop-filter: blur(20px);
  }
  .nav-item { transition: all .18s ease; }
  .nav-item:hover { background: rgba(201,168,92,0.07) !important; color: #C9A85C !important; }
  .nav-item.active { background: rgba(201,168,92,0.12) !important; color: #C9A85C !important; border-left: 3px solid #C9A85C; }
  .ticket-card { transition: all .2s ease; }
  .ticket-card:hover { border-color: rgba(201,168,92,0.3) !important; background: rgba(201,168,92,0.04) !important; transform: translateY(-1px); }
  .filter-btn { transition: all .18s ease; }
  .filter-btn.active { background: rgba(201,168,92,0.15) !important; border-color: rgba(201,168,92,0.35) !important; color: #C9A85C !important; }
  .chat-input:focus { border-color: rgba(201,168,92,0.5) !important; }
`;

const GOLD = "#C9A85C";

// ── Icons ──────────────────────────────────────────────────────────
const Ico = ({ d, size = 16, sw = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
    {Array.isArray(d) ? d.map((p, i) => <path key={i} d={p} />) : <path d={d} />}
  </svg>
);
const PlusIcon     = () => <Ico size={15} d={["M12 5v14","M5 12h14"]} />;
const StarIcon     = ({ filled }) => (
  <svg width={14} height={14} viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
  </svg>
);
const CheckIcon    = () => <Ico size={13} sw={2.5} d="M20 6L9 17 4 12" />;
const ChevronRight = () => <Ico size={13} d="M9 18l6-6-6-6" />;
const UploadIcon   = () => <Ico size={18} d={["M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4","M17 8l-5-5-5 5","M12 3v12"]} />;
const SendIcon     = () => <Ico size={14} d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />;
const ClockIcon    = () => <Ico size={13} d={["M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z","M12 6v6l4 2"]} />;
const UserIcon     = () => <Ico size={15} d={["M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2","M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"]} />;
const SettingsIcon = () => <Ico size={15} d={["M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z","M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"]} />;
const LogoutIcon   = () => <Ico size={15} d={["M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4","M16 17l5-5-5-5","M21 12H9"]} />;

// ── Data ──────────────────────────────────────────────────────────
const TICKETS = [
  {
    id: "#TK-2041", issue: "Ceiling Water Leak", category: "Roofing", priority: "Emergency",
    status: "Contractor Notified", submitted: "Today, 9:02 AM", updated: "2 min ago",
    property: "Maple Heights", unit: "Unit 1128",
    description: "Active water leak through ceiling in bedroom. Water is dripping rapidly near the light fixture.",
    contractor: "Rivera & Bros Plumbing",
    timeline: [
      { label: "Submitted",            time: "Today 9:02 AM", done: true  },
      { label: "Under Review",         time: "Today 9:05 AM", done: true  },
      { label: "Contractor Notified",  time: "Today 9:08 AM", done: true  },
      { label: "Accepted",             time: "Pending",        done: false },
      { label: "In Progress",          time: "—",              done: false },
      { label: "Completed",            time: "—",              done: false },
    ],
  },
  {
    id: "#TK-2029", issue: "Slow Drain / Blocked Sink", category: "Plumbing", priority: "Normal",
    status: "Completed", submitted: "May 22, 2026", updated: "May 24, 2026",
    property: "Maple Heights", unit: "Unit 1128",
    description: "Kitchen sink draining very slowly. Plunger had no effect. Possible grease blockage.",
    contractor: "Rivera & Bros Plumbing", rating: 4,
    timeline: [
      { label: "Submitted",           time: "May 22 10:14 AM", done: true },
      { label: "Under Review",        time: "May 22 10:20 AM", done: true },
      { label: "Contractor Notified", time: "May 22 11:00 AM", done: true },
      { label: "Accepted",            time: "May 22 11:15 AM", done: true },
      { label: "In Progress",         time: "May 23 9:30 AM",  done: true },
      { label: "Completed",           time: "May 24 2:00 PM",  done: true },
    ],
  },
  {
    id: "#TK-2015", issue: "AC Not Cooling", category: "HVAC", priority: "High",
    status: "Closed", submitted: "May 10, 2026", updated: "May 13, 2026",
    property: "Maple Heights", unit: "Unit 1128",
    description: "Air conditioner running but not producing cold air. Temperature inside reaching 85°F.",
    contractor: "CoolBreeze HVAC", rating: 5,
    timeline: [
      { label: "Submitted",           time: "May 10 8:00 AM",  done: true },
      { label: "Under Review",        time: "May 10 8:10 AM",  done: true },
      { label: "Contractor Notified", time: "May 10 8:30 AM",  done: true },
      { label: "Accepted",            time: "May 10 9:00 AM",  done: true },
      { label: "In Progress",         time: "May 11 10:00 AM", done: true },
      { label: "Completed",           time: "May 13 3:00 PM",  done: true },
    ],
  },
];

const MESSAGES_INIT = [
  { from: "admin", name: "Property Manager", initials: "PM", text: "Hi Sarah! We've received your water leak report. A contractor has been notified and will reach out shortly.", time: "9:10 AM" },
  { from: "me",    name: "You",              initials: "SC", text: "Thank you! The leak seems to be getting worse. Is there anything I should do in the meantime?",             time: "9:14 AM" },
  { from: "admin", name: "Property Manager", initials: "PM", text: "Please put towels down and avoid using the light fixture in that room. The plumber should arrive within the hour.", time: "9:17 AM" },
];

const priorityStyles = {
  Emergency: { bg: "rgba(239,68,68,0.1)",  text: "#f87171", border: "rgba(239,68,68,0.25)" },
  High:      { bg: "rgba(245,158,11,0.1)", text: "#fbbf24", border: "rgba(245,158,11,0.25)" },
  Normal:    { bg: "rgba(201,168,92,0.1)", text: GOLD,      border: "rgba(201,168,92,0.25)" },
};
const statusStyles = {
  Submitted:             { bg: "rgba(100,116,139,0.1)", text: "#94a3b8" },
  "Under Review":        { bg: "rgba(234,179,8,0.1)",   text: "#facc15" },
  "Contractor Notified": { bg: "rgba(201,168,92,0.12)", text: GOLD      },
  Accepted:              { bg: "rgba(34,211,238,0.1)",  text: "#67e8f9" },
  "In Progress":         { bg: "rgba(245,158,11,0.1)",  text: "#fbbf24" },
  Completed:             { bg: "rgba(16,185,129,0.1)",  text: "#34d399" },
  Closed:                { bg: "rgba(100,116,139,0.1)", text: "#64748b" },
};

// ── Background Decor (matches login) ─────────────────────────────
function BgDecor() {
  return (
    <div style={{ position: "fixed", inset: 0, overflow: "hidden", pointerEvents: "none", zIndex: 0 }}>
      <div style={{
        position: "absolute", inset: 0, opacity: 0.05,
        backgroundImage: "linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)",
        backgroundSize: "40px 40px"
      }} />
      <div style={{
        position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)",
        width: 600, height: 600, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(201,168,92,0.18), transparent 70%)",
        filter: "blur(40px)"
      }} />
      <div style={{
        position: "absolute", bottom: 0, right: 0,
        width: 400, height: 400, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(201,168,92,0.10), transparent 70%)",
        filter: "blur(40px)"
      }} />
    </div>
  );
}

// ── Logo mark ─────────────────────────────────────────────────────
function LogoMark({ size = 34 }) {
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <div style={{
        position: "absolute", inset: 0, borderRadius: 9,
        background: "rgba(201,168,92,0.35)",
        animation: "pulse-ring 2.5s ease-in-out infinite"
      }} />
      <div style={{
        position: "relative", width: size, height: size, borderRadius: 9,
        display: "flex", alignItems: "center", justifyContent: "center",
        background: "linear-gradient(135deg, #C9A85C, #8a7740)",
        boxShadow: "0 6px 24px rgba(201,168,92,0.4)"
      }}>
        <svg width={size * 0.52} height={size * 0.52} viewBox="0 0 64 64" fill="none">
          <circle cx="32" cy="32" r="28" stroke="#fff" strokeWidth="2.2" />
          <path d="M26 30v-3a6 6 0 1 1 12 0v3" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="23" y="30" width="18" height="14" rx="2" stroke="#fff" strokeWidth="2.4" />
          <circle cx="32" cy="37" r="1.8" fill="#fff" />
        </svg>
      </div>
    </div>
  );
}

// ── Nav Item ──────────────────────────────────────────────────────
function NavItem({ icon, label, badge, active, onClick }) {
  return (
    <div
      onClick={onClick}
      className={`nav-item ${active ? "active" : ""}`}
      style={{
        display: "flex", alignItems: "center", gap: 10,
        padding: "9px 12px", borderRadius: active ? "0 10px 10px 0" : 10,
        fontSize: 13, cursor: "pointer", marginBottom: 2,
        color: active ? GOLD : "#64748b",
        borderLeft: active ? `3px solid ${GOLD}` : "3px solid transparent",
      }}
    >
      <span style={{ width: 16, height: 16, flexShrink: 0 }}>{icon}</span>
      <span style={{ flex: 1 }}>{label}</span>
      {badge && (
        <span style={{
          fontSize: 10, fontWeight: 700, padding: "2px 7px", borderRadius: 99,
          background: "rgba(201,168,92,0.15)", color: GOLD
        }}>{badge}</span>
      )}
    </div>
  );
}

// ── Stat Card ─────────────────────────────────────────────────────
function StatCard({ icon, num, label, accent }) {
  return (
    <div style={{
      background: "rgba(19,29,46,0.7)", border: "1px solid rgba(255,255,255,0.07)",
      borderRadius: 16, padding: "18px 20px",
      backdropFilter: "blur(12px)"
    }}>
      <div style={{
        width: 36, height: 36, borderRadius: 10, marginBottom: 14,
        display: "flex", alignItems: "center", justifyContent: "center",
        background: `${accent}18`, color: accent, border: `1px solid ${accent}30`
      }}>{icon}</div>
      <div style={{ fontSize: 26, fontWeight: 700, color: "#f1f5f9" }}>{num}</div>
      <div style={{ fontSize: 11, color: "#475569", marginTop: 4 }}>{label}</div>
    </div>
  );
}

// ── Priority / Status badge ───────────────────────────────────────
function PriorityBadge({ p }) {
  const s = priorityStyles[p] || priorityStyles.Normal;
  return (
    <span style={{ fontSize: 10, fontWeight: 600, padding: "2px 8px", borderRadius: 99, background: s.bg, color: s.text, border: `1px solid ${s.border}` }}>
      {p}
    </span>
  );
}
function StatusBadge({ s }) {
  const st = statusStyles[s] || statusStyles.Submitted;
  return (
    <span style={{ fontSize: 10, fontWeight: 600, padding: "2px 8px", borderRadius: 99, background: st.bg, color: st.text }}>
      {s}
    </span>
  );
}

// ── Ticket Card ───────────────────────────────────────────────────
function TicketCard({ ticket, onClick }) {
  return (
    <div
      onClick={() => onClick(ticket)}
      className="ticket-card"
      style={{
        background: "rgba(19,29,46,0.6)", border: "1px solid rgba(255,255,255,0.07)",
        borderRadius: 16, padding: "16px 18px", marginBottom: 12,
        cursor: "pointer", backdropFilter: "blur(10px)"
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: GOLD }}>{ticket.id}</span>
          <PriorityBadge p={ticket.priority} />
          <StatusBadge s={ticket.status} />
        </div>
        <span style={{ color: "#334155" }}><ChevronRight /></span>
      </div>
      <div style={{ fontSize: 14, fontWeight: 600, color: "#e2e8f0", marginBottom: 4 }}>{ticket.issue}</div>
      <div style={{ fontSize: 12, color: "#475569", marginBottom: 12, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
        {ticket.description}
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: 11, color: "#334155" }}>{ticket.property} · {ticket.unit}</span>
        <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: "#334155" }}>
          <ClockIcon /><span>{ticket.updated}</span>
        </div>
      </div>
      {ticket.status === "Completed" && !ticket.rating && (
        <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid rgba(255,255,255,0.05)" }}>
          <button style={{ fontSize: 11, color: GOLD, background: "none", border: "none", cursor: "pointer" }}>⭐ Rate this service</button>
        </div>
      )}
    </div>
  );
}

// ── Timeline ──────────────────────────────────────────────────────
function Timeline({ steps }) {
  return (
    <div>
      {steps.map((s, i) => (
        <div key={i} style={{ display: "flex", gap: 12 }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div style={{
              width: 20, height: 20, borderRadius: "50%", flexShrink: 0,
              display: "flex", alignItems: "center", justifyContent: "center",
              background: s.done ? "rgba(201,168,92,0.2)" : "rgba(255,255,255,0.04)",
              color: s.done ? GOLD : "#334155",
              border: s.done ? `1px solid rgba(201,168,92,0.4)` : "1px solid rgba(255,255,255,0.08)"
            }}>
              {s.done ? <CheckIcon /> : <span style={{ width: 6, height: 6, borderRadius: "50%", background: "currentColor", display: "block" }} />}
            </div>
            {i < steps.length - 1 && (
              <div style={{ width: 1, height: 24, marginTop: 4, background: s.done ? "rgba(201,168,92,0.3)" : "rgba(255,255,255,0.06)" }} />
            )}
          </div>
          <div style={{ paddingBottom: 16 }}>
            <div style={{ fontSize: 12, fontWeight: 500, color: s.done ? "#e2e8f0" : "#475569" }}>{s.label}</div>
            <div style={{ fontSize: 11, color: "#334155", marginTop: 2 }}>{s.time}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Star Rating ───────────────────────────────────────────────────
function StarRating({ value, onChange }) {
  const [hover, setHover] = useState(0);
  return (
    <div style={{ display: "flex", gap: 4 }}>
      {[1,2,3,4,5].map(i => (
        <button key={i} onClick={() => onChange(i)}
          onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(0)}
          style={{ background: "none", border: "none", cursor: "pointer", color: i <= (hover || value) ? GOLD : "#334155", transition: "color .15s" }}>
          <StarIcon filled={i <= (hover || value)} />
        </button>
      ))}
    </div>
  );
}

// ── Ticket Detail ─────────────────────────────────────────────────
function TicketDetail({ ticket, onClose, onRate }) {
  const [rating, setRating] = useState(ticket.rating || 0);
  const [rated,  setRated]  = useState(!!ticket.rating);
  const handleRate = (v) => { setRating(v); setRated(true); onRate(ticket.id, v); };

  return (
    <div className="animate-slide-in" style={{
      background: "rgba(19,29,46,0.88)", border: "1px solid rgba(201,168,92,0.2)",
      borderRadius: 18, overflow: "hidden", backdropFilter: "blur(20px)",
      boxShadow: "0 0 40px rgba(201,168,92,0.08)"
    }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 18px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: GOLD }}>{ticket.id}</span>
          <StatusBadge s={ticket.status} />
        </div>
        <button onClick={onClose} style={{
          width: 26, height: 26, borderRadius: 8, background: "rgba(255,255,255,0.04)",
          border: "1px solid rgba(255,255,255,0.08)", display: "flex", alignItems: "center",
          justifyContent: "center", cursor: "pointer", color: "#64748b"
        }}>
          <svg width={11} height={11} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round"><path d="M18 6L6 18M6 6l12 12" /></svg>
        </button>
      </div>
      <div style={{ padding: 18, overflowY: "auto", maxHeight: "calc(100vh - 220px)" }}>
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 15, fontWeight: 600, color: "#f1f5f9", marginBottom: 8 }}>{ticket.issue}</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
            <PriorityBadge p={ticket.priority} />
            <span style={{ fontSize: 11, color: "#475569" }}>{ticket.property} · {ticket.unit}</span>
          </div>
          <p style={{ fontSize: 12, color: "#64748b", lineHeight: 1.6 }}>{ticket.description}</p>
        </div>

        <div style={{ background: "rgba(201,168,92,0.05)", border: "1px solid rgba(201,168,92,0.15)", borderRadius: 12, padding: "12px 14px", marginBottom: 16 }}>
          <div style={{ fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Assigned Contractor</div>
          <div style={{ fontSize: 13, color: "#e2e8f0", fontWeight: 500 }}>{ticket.contractor}</div>
        </div>

        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 12 }}>Status Timeline</div>
          <Timeline steps={ticket.timeline} />
        </div>

        {(ticket.status === "Completed" || ticket.status === "Closed") && (
          <div style={{ background: "rgba(201,168,92,0.05)", border: "1px solid rgba(201,168,92,0.15)", borderRadius: 12, padding: "12px 14px" }}>
            <div style={{ fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8 }}>Rate This Service</div>
            {rated
              ? <div style={{ display: "flex", alignItems: "center", gap: 8 }}><StarRating value={rating} onChange={() => {}} /><span style={{ fontSize: 11, color: "#34d399" }}>Thanks for your feedback!</span></div>
              : <><StarRating value={rating} onChange={handleRate} /><p style={{ fontSize: 11, color: "#334155", marginTop: 6 }}>Tap to rate your experience</p></>
            }
          </div>
        )}

        {ticket.status !== "Completed" && ticket.status !== "Closed" && (
          <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 12, padding: "12px 14px" }}>
            <div style={{ fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8 }}>Add Photos</div>
            <div style={{
              border: "1px dashed rgba(201,168,92,0.25)", borderRadius: 10, padding: 16,
              textAlign: "center", cursor: "pointer", transition: "border-color .2s"
            }}>
              <div style={{ color: "#334155", display: "flex", justifyContent: "center", marginBottom: 6 }}><UploadIcon /></div>
              <p style={{ fontSize: 11, color: "#475569" }}>Upload additional photos</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Messages Panel ────────────────────────────────────────────────
function MessagesPanel({ messages, setMessages }) {
  const [input, setInput] = useState("");
  const send = () => {
    if (!input.trim()) return;
    setMessages(prev => [...prev, {
      from: "me", name: "You", initials: "SC", text: input.trim(),
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    }]);
    setInput("");
  };
  return (
    <div style={{
      background: "rgba(19,29,46,0.85)", border: "1px solid rgba(201,168,92,0.15)",
      borderRadius: 18, overflow: "hidden", display: "flex", flexDirection: "column",
      height: 420, backdropFilter: "blur(20px)"
    }}>
      <div style={{ padding: "14px 18px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: "#e2e8f0" }}>Message Property Manager</div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 3 }}>
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#34d399", display: "inline-block" }} />
          <span style={{ fontSize: 11, color: "#475569" }}>Online</span>
        </div>
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>
        {messages.map((m, i) => (
          <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 14, flexDirection: m.from === "me" ? "row-reverse" : "row" }}>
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
  );
}

// ── Main ──────────────────────────────────────────────────────────
export default function TenantPortal() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [tickets,  setTickets]  = useState(TICKETS);
  const [messages, setMessages] = useState(MESSAGES_INIT);
  const [filter,   setFilter]   = useState("All");

  const go = (tab) => { setActiveTab(tab); if (tab !== "tickets") setSelectedTicket(null); };

  const handleRate = (id, rating) =>
    setTickets(prev => prev.map(t => t.id === id ? { ...t, rating } : t));

  const openCount      = tickets.filter(t => !["Completed","Closed"].includes(t.status)).length;
  const completedCount = tickets.filter(t =>  ["Completed","Closed"].includes(t.status)).length;
  const emergencyCount = tickets.filter(t => t.priority === "Emergency").length;

  const filterOptions = ["All","Open","In Progress","Completed","Closed"];
  const filteredTickets =
    filter === "All"         ? tickets :
    filter === "Open"        ? tickets.filter(t => ["Submitted","Under Review","Assigned","Contractor Notified"].includes(t.status)) :
    filter === "In Progress" ? tickets.filter(t => ["Accepted","In Progress"].includes(t.status)) :
    tickets.filter(t => t.status === filter);

  const svgP = { width: 15, height: 15, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#0a1224", color: "#f1f5f9", fontFamily: "Outfit, sans-serif" }}>
      <style>{CSS}</style>
      <BgDecor />

      {/* ── Sidebar ── */}
      <aside style={{
        width: 210, minHeight: "100vh", flexShrink: 0, position: "relative", zIndex: 10,
        background: "rgba(8,14,30,0.9)", borderRight: "1px solid rgba(255,255,255,0.06)",
        backdropFilter: "blur(20px)", display: "flex", flexDirection: "column"
      }}>
        {/* floating decorative shapes */}
        <div className="animate-float" style={{
          position: "absolute", top: 60, right: -8, width: 40, height: 40, borderRadius: 10, pointerEvents: "none",
          background: "linear-gradient(135deg, rgba(201,168,92,0.25), rgba(201,168,92,0.04))",
          border: "1px solid rgba(201,168,92,0.18)"
        }} />
        <div className="animate-float2" style={{
          position: "absolute", bottom: 120, left: -6, width: 28, height: 28, borderRadius: 8, pointerEvents: "none",
          background: "linear-gradient(135deg, rgba(201,168,92,0.2), rgba(201,168,92,0.03))",
          border: "1px solid rgba(201,168,92,0.14)"
        }} />

        {/* Brand */}
        <div style={{ padding: "20px 16px 18px", borderBottom: "1px solid rgba(255,255,255,0.06)", display: "flex", gap: 12, alignItems: "center" }}>
          <LogoMark size={36} />
          <div>
            <div className="font-display" style={{ fontSize: 16, color: "#fff" }}>Total Property Management</div>
            <div style={{ fontSize: 9, color: "#475569", textTransform: "uppercase", letterSpacing: "0.2em", marginTop: 1 }}>Tenant Portal</div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: "12px 10px 10px" }}>
          <p style={{ fontSize: 9, textTransform: "uppercase", letterSpacing: "0.15em", color: "#334155", fontWeight: 600, padding: "0 8px", marginBottom: 8 }}>Menu</p>
          <NavItem active={activeTab==="dashboard"} onClick={() => go("dashboard")} label="Dashboard"
            icon={<svg {...svgP}><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>}
          />
          <NavItem active={activeTab==="tickets"} onClick={() => go("tickets")} label="My Tickets"
            badge={openCount > 0 ? openCount : null}
            icon={<svg {...svgP}><path d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 0 0-2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3a2 2 0 0 0 0-4V7a2 2 0 0 0-2-2H5z"/></svg>}
          />
          <NavItem active={activeTab==="messages"} onClick={() => go("messages")} label="Messages" badge="1"
            icon={<svg {...svgP}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>}
          />
          <NavItem active={activeTab==="submit"} onClick={() => go("submit")} label="New Request"
            icon={<svg {...svgP}><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>}
          />
          <p style={{ fontSize: 9, textTransform: "uppercase", letterSpacing: "0.15em", color: "#334155", fontWeight: 600, padding: "0 8px", margin: "16px 0 8px" }}>Account</p>
          <NavItem active={activeTab==="profile"} onClick={() => go("profile")} label="My Profile" icon={<UserIcon />} />
          <NavItem label="Settings" onClick={() => {}} icon={<SettingsIcon />} />
        </nav>

        {/* User strip */}
        <div style={{ padding: "12px 14px", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
            <div style={{
              width: 34, height: 34, borderRadius: "50%", flexShrink: 0,
              background: "linear-gradient(135deg, #C9A85C, #8a7740)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 11, fontWeight: 700, color: "#fff",
              boxShadow: "0 0 14px rgba(201,168,92,0.35)"
            }}>SC</div>
            <div>
              <div style={{ fontSize: 13, color: "#cbd5e1", fontWeight: 500 }}>Sarah Chen</div>
              <div style={{ fontSize: 10, color: "#475569" }}>Unit 1128 · Maple Hts</div>
            </div>
          </div>
          <button onClick={() => setActiveTab("dashboard")} style={{
            display: "flex", alignItems: "center", gap: 6, fontSize: 11,
            color: "#475569", background: "none", border: "none", cursor: "pointer", transition: "color .15s"
          }}
            onMouseEnter={e => e.currentTarget.style.color="#f87171"}
            onMouseLeave={e => e.currentTarget.style.color="#475569"}
          >
            <LogoutIcon /> Sign Out
          </button>
        </div>
      </aside>

      {/* ── Main Content ── */}
      <main style={{ flex: 1, padding: 28, overflowX: "hidden", position: "relative", zIndex: 1 }}>

        {/* ── DASHBOARD ── */}
        {activeTab === "dashboard" && (
          <div className="animate-fade-up">
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 22 }}>
              <div>
                <h1 style={{ fontSize: 22, fontWeight: 700, color: "#f1f5f9", margin: 0 }}>Welcome back, Sarah 👋</h1>
                <p style={{ fontSize: 13, color: "#475569", marginTop: 4 }}>Unit 1128 · Maple Heights · Sat, May 30, 2026</p>
              </div>
              <button onClick={() => go("submit")}
                className="gold-glow"
                style={{
                  display: "flex", alignItems: "center", gap: 8, padding: "10px 18px", borderRadius: 12,
                  background: "linear-gradient(135deg, #C9A85C, #b8964a)", color: "#fff",
                  fontSize: 13, fontWeight: 600, border: "none", cursor: "pointer", transition: "opacity .2s"
                }}>
                <PlusIcon /> New Request
              </button>
            </div>

            {/* Stats */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginBottom: 22 }}>
              <StatCard icon={<svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 0 0-2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3a2 2 0 0 0 0-4V7a2 2 0 0 0-2-2H5z"/></svg>} accent={GOLD} num={tickets.length} label="Total Tickets" />
              <StatCard icon={<svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12,6 12,12 16,14"/></svg>} accent="#fbbf24" num={openCount} label="Open" />
              <StatCard icon={<svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><polyline points="20,6 9,17 4,12"/></svg>} accent="#34d399" num={completedCount} label="Completed" />
            </div>

            {/* Emergency alert */}
            {emergencyCount > 0 && (
              <div style={{
                background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)",
                borderRadius: 14, padding: "14px 18px", marginBottom: 20,
                display: "flex", alignItems: "flex-start", gap: 12
              }}>
                <div style={{ width: 32, height: 32, borderRadius: 9, background: "rgba(239,68,68,0.15)", display: "flex", alignItems: "center", justifyContent: "center", color: "#f87171", flexShrink: 0 }}>
                  <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
                  </svg>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "#f87171", marginBottom: 3 }}>Emergency Ticket Active</div>
                  <div style={{ fontSize: 12, color: "#64748b" }}>Your ceiling water leak report is being handled. A contractor has been notified and should contact you shortly.</div>
                </div>
                <button onClick={() => { setSelectedTicket(tickets[0]); go("tickets"); }}
                  style={{ fontSize: 11, color: "#f87171", background: "none", border: "none", cursor: "pointer", whiteSpace: "nowrap" }}>
                  View →
                </button>
              </div>
            )}

            {/* Recent + Messages */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 18 }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                  <h2 style={{ fontSize: 13, fontWeight: 600, color: "#e2e8f0", margin: 0 }}>Recent Tickets</h2>
                  <button onClick={() => go("tickets")} style={{ fontSize: 12, color: GOLD, background: "none", border: "none", cursor: "pointer" }}>View all →</button>
                </div>
                {tickets.slice(0,2).map(t => (
                  <TicketCard key={t.id} ticket={t} onClick={(tk) => { setSelectedTicket(tk); go("tickets"); }} />
                ))}
              </div>
              <div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                  <h2 style={{ fontSize: 13, fontWeight: 600, color: "#e2e8f0", margin: 0 }}>Messages</h2>
                  <button onClick={() => go("messages")} style={{ fontSize: 12, color: GOLD, background: "none", border: "none", cursor: "pointer" }}>Open →</button>
                </div>
                <div style={{ background: "rgba(19,29,46,0.7)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 16, overflow: "hidden", backdropFilter: "blur(10px)" }}>
                  {messages.slice(-2).map((m, i) => (
                    <div key={i} style={{ padding: "12px 14px", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
                        <div style={{ width: 20, height: 20, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, fontWeight: 700, background: m.from==="me" ? "rgba(201,168,92,0.15)" : "rgba(100,116,139,0.2)", color: m.from==="me" ? GOLD : "#94a3b8" }}>{m.initials}</div>
                        <span style={{ fontSize: 11, fontWeight: 500, color: "#94a3b8" }}>{m.name}</span>
                        <span style={{ fontSize: 10, color: "#334155", marginLeft: "auto" }}>{m.time}</span>
                      </div>
                      <p style={{ fontSize: 11, color: "#475569", lineHeight: 1.5, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", margin: 0 }}>{m.text}</p>
                    </div>
                  ))}
                  <button onClick={() => go("messages")} style={{ width: "100%", padding: "10px 0", fontSize: 11, color: GOLD, background: "none", border: "none", borderTop: "1px solid rgba(255,255,255,0.05)", cursor: "pointer" }}>
                    Reply to property manager →
                  </button>
                </div>

                {/* Lease info */}
                <div style={{ background: "rgba(19,29,46,0.7)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 16, padding: "14px 16px", marginTop: 12, backdropFilter: "blur(10px)" }}>
                  <div style={{ fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 12 }}>Lease Info</div>
                  {[
                    { label: "Property",   value: "Maple Heights" },
                    { label: "Unit",       value: "1128"          },
                    { label: "Lease ends", value: "Dec 31, 2026"  },
                    { label: "Rent due",   value: "1st of month"  },
                  ].map((r, i) => (
                    <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: i < 3 ? "1px solid rgba(255,255,255,0.04)" : "none" }}>
                      <span style={{ fontSize: 11, color: "#475569" }}>{r.label}</span>
                      <span style={{ fontSize: 11, color: "#94a3b8", fontWeight: 500 }}>{r.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── TICKETS ── */}
        {activeTab === "tickets" && (
          <div className="animate-fade-up">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 22 }}>
              <div>
                <h1 style={{ fontSize: 22, fontWeight: 700, color: "#f1f5f9", margin: 0 }}>My Tickets</h1>
                <p style={{ fontSize: 13, color: "#475569", marginTop: 4 }}>{tickets.length} total · {openCount} open</p>
              </div>
              <button onClick={() => go("submit")} className="gold-glow" style={{
                display: "flex", alignItems: "center", gap: 8, padding: "10px 18px", borderRadius: 12,
                background: "linear-gradient(135deg, #C9A85C, #b8964a)", color: "#fff",
                fontSize: 13, fontWeight: 600, border: "none", cursor: "pointer"
              }}>
                <PlusIcon /> New Request
              </button>
            </div>
            <div style={{ display: "flex", gap: 8, marginBottom: 18, flexWrap: "wrap" }}>
              {filterOptions.map(f => (
                <button key={f} onClick={() => setFilter(f)} className={`filter-btn ${filter===f?"active":""}`}
                  style={{
                    padding: "7px 14px", borderRadius: 10, fontSize: 12, fontWeight: 500, cursor: "pointer", transition: "all .18s",
                    background: filter===f ? "rgba(201,168,92,0.15)" : "rgba(255,255,255,0.04)",
                    border: filter===f ? "1px solid rgba(201,168,92,0.35)" : "1px solid rgba(255,255,255,0.07)",
                    color: filter===f ? GOLD : "#64748b"
                  }}>
                  {f}
                </button>
              ))}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: selectedTicket ? "1fr 370px" : "1fr", gap: 16, maxWidth: selectedTicket ? "100%" : 640 }}>
              <div>
                {filteredTickets.length === 0
                  ? <div style={{ textAlign: "center", padding: "48px 0", color: "#334155" }}><div style={{ fontSize: 32, marginBottom: 12 }}>🎉</div><p style={{ fontSize: 13 }}>No tickets in this category</p></div>
                  : filteredTickets.map(t => <TicketCard key={t.id} ticket={t} onClick={setSelectedTicket} />)
                }
              </div>
              {selectedTicket && (
                <TicketDetail ticket={selectedTicket} onClose={() => setSelectedTicket(null)} onRate={handleRate} />
              )}
            </div>
          </div>
        )}

        {/* ── MESSAGES ── */}
        {activeTab === "messages" && (
          <div className="animate-fade-up" style={{ maxWidth: 540 }}>
            <div style={{ marginBottom: 22 }}>
              <h1 style={{ fontSize: 22, fontWeight: 700, color: "#f1f5f9", margin: 0 }}>Messages</h1>
              <p style={{ fontSize: 13, color: "#475569", marginTop: 4 }}>Direct line to your property manager</p>
            </div>
            <MessagesPanel messages={messages} setMessages={setMessages} />
          </div>
        )}

        {/* ── SUBMIT ── */}
        {activeTab === "submit" && (
          <div className="animate-fade-up" style={{ maxWidth: 480 }}>
            <div style={{ marginBottom: 22 }}>
              <h1 style={{ fontSize: 22, fontWeight: 700, color: "#f1f5f9", margin: 0 }}>New Maintenance Request</h1>
              <p style={{ fontSize: 13, color: "#475569", marginTop: 4 }}>Submit a maintenance issue for your unit</p>
            </div>
            <div style={{ background: "rgba(19,29,46,0.85)", border: "1px solid rgba(201,168,92,0.15)", borderRadius: 18, padding: "36px 24px", textAlign: "center", backdropFilter: "blur(20px)" }}>
              <div style={{ fontSize: 40, marginBottom: 16 }}>🔧</div>
              <p style={{ fontSize: 13, color: "#64748b", marginBottom: 22, lineHeight: 1.6 }}>Use the full ticket submission form to report your issue with photos and details.</p>
              <button className="gold-glow" style={{
                display: "inline-flex", alignItems: "center", gap: 8, padding: "11px 24px", borderRadius: 12,
                background: "linear-gradient(135deg, #C9A85C, #b8964a)", color: "#fff",
                fontSize: 13, fontWeight: 600, border: "none", cursor: "pointer"
              }}>
                <PlusIcon /> Open Submission Form
              </button>
            </div>
          </div>
        )}

        {/* ── PROFILE ── */}
        {activeTab === "profile" && (
          <div className="animate-fade-up" style={{ maxWidth: 480 }}>
            <div style={{ marginBottom: 22 }}>
              <h1 style={{ fontSize: 22, fontWeight: 700, color: "#f1f5f9", margin: 0 }}>My Profile</h1>
              <p style={{ fontSize: 13, color: "#475569", marginTop: 4 }}>Your account and contact information</p>
            </div>
            <div style={{ background: "rgba(19,29,46,0.85)", border: "1px solid rgba(201,168,92,0.15)", borderRadius: 18, overflow: "hidden", backdropFilter: "blur(20px)" }}>
              <div style={{ padding: "24px 20px", borderBottom: "1px solid rgba(255,255,255,0.06)", display: "flex", alignItems: "center", gap: 16 }}>
                <div style={{
                  width: 56, height: 56, borderRadius: "50%", flexShrink: 0,
                  background: "linear-gradient(135deg, #C9A85C, #8a7740)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 18, fontWeight: 700, color: "#fff",
                  boxShadow: "0 0 24px rgba(201,168,92,0.4)"
                }}>SC</div>
                <div>
                  <div style={{ fontSize: 17, fontWeight: 600, color: "#f1f5f9" }}>Sarah Chen</div>
                  <div style={{ fontSize: 12, color: "#475569", marginTop: 2 }}>Unit 1128 · Maple Heights</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 5 }}>
                    <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#34d399", display: "inline-block" }} />
                    <span style={{ fontSize: 11, color: "#34d399" }}>Active Tenant</span>
                  </div>
                </div>
              </div>
              <div style={{ padding: "20px 20px 24px" }}>
                {[
                  { label: "Email",             value: "sarah.chen@email.com" },
                  { label: "Phone",             value: "(555) 204-8812"        },
                  { label: "Preferred Contact", value: "Email"                 },
                ].map((f, i) => (
                  <div key={i} style={{ marginBottom: 16 }}>
                    <label style={{ display: "block", fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 6 }}>{f.label}</label>
                    <input defaultValue={f.value} style={{
                      width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
                      borderRadius: 12, padding: "10px 14px", fontSize: 13, color: "#e2e8f0",
                      outline: "none", fontFamily: "Outfit, sans-serif", transition: "border-color .2s", boxSizing: "border-box"
                    }}
                      onFocus={e => e.target.style.borderColor = "rgba(201,168,92,0.5)"}
                      onBlur={e => e.target.style.borderColor = "rgba(255,255,255,0.08)"}
                    />
                  </div>
                ))}
                <button className="gold-glow" style={{
                  width: "100%", padding: "11px 0", borderRadius: 12, marginTop: 4,
                  background: "linear-gradient(135deg, #C9A85C, #b8964a)", color: "#fff",
                  fontSize: 13, fontWeight: 600, border: "none", cursor: "pointer"
                }}>
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}