import { useNavigate, useLocation } from "react-router-dom";

// ── CSS ──────────────────────────────────────────────────────────
export const CSS = `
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

export const GOLD = "#C9A85C";

// ── Icons ──────────────────────────────────────────────────────────
export const Ico = ({ d, size = 16, sw = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
    {Array.isArray(d) ? d.map((p, i) => <path key={i} d={p} />) : <path d={d} />}
  </svg>
);
export const PlusIcon  = () => <Ico size={15} d={["M12 5v14","M5 12h14"]} />;
export const ClockIcon = () => <Ico size={13} d={["M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z","M12 6v6l4 2"]} />;
export const UserIcon  = () => <Ico size={15} d={["M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2","M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"]} />;
const SettingsIcon     = () => <Ico size={15} d={["M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z","M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"]} />;
const LogoutIcon       = () => <Ico size={15} d={["M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4","M16 17l5-5-5-5","M21 12H9"]} />;

// ── Shared data / state ───────────────────────────────────────────
export const TICKETS_INIT = [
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

export const MESSAGES_INIT = [
  { from: "admin", name: "Property Manager", initials: "PM", text: "Hi Sarah! We've received your water leak report. A contractor has been notified and will reach out shortly.", time: "9:10 AM" },
  { from: "me",    name: "You",              initials: "SC", text: "Thank you! The leak seems to be getting worse. Is there anything I should do in the meantime?",             time: "9:14 AM" },
  { from: "admin", name: "Property Manager", initials: "PM", text: "Please put towels down and avoid using the light fixture in that room. The plumber should arrive within the hour.", time: "9:17 AM" },
];

export const priorityStyles = {
  Emergency: { bg: "rgba(239,68,68,0.1)",  text: "#f87171", border: "rgba(239,68,68,0.25)" },
  High:      { bg: "rgba(245,158,11,0.1)", text: "#fbbf24", border: "rgba(245,158,11,0.25)" },
  Normal:    { bg: "rgba(201,168,92,0.1)", text: GOLD,      border: "rgba(201,168,92,0.25)" },
};
export const statusStyles = {
  Submitted:             { bg: "rgba(100,116,139,0.1)", text: "#94a3b8" },
  "Under Review":        { bg: "rgba(234,179,8,0.1)",   text: "#facc15" },
  "Contractor Notified": { bg: "rgba(201,168,92,0.12)", text: GOLD      },
  Accepted:              { bg: "rgba(34,211,238,0.1)",  text: "#67e8f9" },
  "In Progress":         { bg: "rgba(245,158,11,0.1)",  text: "#fbbf24" },
  Completed:             { bg: "rgba(16,185,129,0.1)",  text: "#34d399" },
  Closed:                { bg: "rgba(100,116,139,0.1)", text: "#64748b" },
};

// ── Shared UI primitives ──────────────────────────────────────────
export function PriorityBadge({ p }) {
  const s = priorityStyles[p] || priorityStyles.Normal;
  return (
    <span style={{ fontSize: 10, fontWeight: 600, padding: "2px 8px", borderRadius: 99, background: s.bg, color: s.text, border: `1px solid ${s.border}` }}>
      {p}
    </span>
  );
}

export function StatusBadge({ s }) {
  const st = statusStyles[s] || statusStyles.Submitted;
  return (
    <span style={{ fontSize: 10, fontWeight: 600, padding: "2px 8px", borderRadius: 99, background: st.bg, color: st.text }}>
      {s}
    </span>
  );
}

// ── Background Decor ─────────────────────────────────────────────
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

// ── Shared Layout (sidebar + main shell) ──────────────────────────
export default function TenantLayout({ children, openCount = 1 }) {
  const navigate = useNavigate();
  const location = useLocation();

  const svgP = { width: 15, height: 15, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };

  const isActive = (path) => location.pathname === path;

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
          <NavItem active={isActive("/tenant")} onClick={() => navigate("/tenant")} label="Dashboard"
            icon={<svg {...svgP}><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>}
          />
          <NavItem active={isActive("/tenant/tickets")} onClick={() => navigate("/tenant/tickets")} label="My Tickets"
            
            icon={<svg {...svgP}><path d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 0 0-2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3a2 2 0 0 0 0-4V7a2 2 0 0 0-2-2H5z"/></svg>}
          />
          
          <NavItem active={isActive("/tenant/submit")} onClick={() => navigate("/tenant/submit")} label="New Request"
            icon={<svg {...svgP}><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>}
          />
          <p style={{ fontSize: 9, textTransform: "uppercase", letterSpacing: "0.15em", color: "#334155", fontWeight: 600, padding: "0 8px", margin: "16px 0 8px" }}>Account</p>
          <NavItem active={isActive("/tenant/profile")} onClick={() => navigate("/tenant/profile")} label="My Profile" icon={<UserIcon />} />
          {/* <NavItem label="Settings" onClick={() => {}} icon={<SettingsIcon />} /> */}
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
          <button onClick={() => navigate("/")} style={{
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
      <main style={{ 
  flex: 1, 
  padding: 28, 
  overflowX: "hidden", 
  position: "relative", 
  zIndex: 1,
}}>
  {children}
</main>
    </div>
  );
}