import { useNavigate, useLocation } from "react-router-dom";

// ── CSS ───────────────────────────────────────────────────────────
export const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Playfair+Display:wght@600;700&display=swap');
  *, *::before, *::after { font-family: 'Outfit', sans-serif; box-sizing: border-box; }
  .font-display { font-family: 'Playfair Display', serif; }
  @keyframes fadeUp    { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
  @keyframes pulse-ring { 0%{transform:scale(0.95);opacity:.5} 50%{transform:scale(1.05);opacity:.15} 100%{transform:scale(0.95);opacity:.5} }
  @keyframes slideIn   { from{opacity:0;transform:translateX(16px)} to{opacity:1;transform:translateX(0)} }
  @keyframes spin      { to{transform:rotate(360deg)} }
  .animate-fade-up  { animation: fadeUp .5s ease forwards; }
  .animate-slide-in { animation: slideIn .35s ease forwards; }
  .pulse-ring       { animation: pulse-ring 2.5s ease-in-out infinite; }

  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: rgba(74,144,217,0.2); border-radius: 2px; }

  .job-card { transition: all .2s ease; }
  .job-card:hover { border-color: rgba(74,144,217,0.35) !important; box-shadow: 0 4px 20px rgba(26,58,107,0.10) !important; transform: translateY(-1px); }

  .nav-item { transition: all .18s ease; }
  .nav-item:hover { background: rgba(74,144,217,0.07) !important; color: #1a3a6b !important; }
  .nav-item.active { background: rgba(74,144,217,0.10) !important; color: #1a3a6b !important; border-left: 3px solid #4a90d9 !important; }

  .filter-btn { transition: all .18s ease; }
  .filter-btn.active { background: rgba(74,144,217,0.10) !important; border-color: rgba(74,144,217,0.3) !important; color: #1a3a6b !important; }

  .primary-btn {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 10px 18px; border-radius: 10px;
    background: linear-gradient(135deg, #1a3a6b, #2d5a9e);
    color: #fff; font-size: 13px; font-weight: 600;
    border: none; cursor: pointer;
    box-shadow: 0 4px 14px rgba(26,58,107,0.2);
    transition: box-shadow .2s, background .2s;
  }
  .primary-btn:hover { background: linear-gradient(135deg,#22497f,#3567b5); box-shadow: 0 6px 20px rgba(26,58,107,0.28); }
`;

export const GOLD = "#4a90d9"; // remapped to blue for light theme

const BLUE = "#4a90d9";
const NAVY = "#1a3a6b";

// ── Icons ─────────────────────────────────────────────────────────
export const Ico = ({ d, size = 16, sw = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
    {Array.isArray(d) ? d.map((p, i) => <path key={i} d={p} />) : <path d={d} />}
  </svg>
);
export const CheckIcon  = () => <Ico size={13} sw={2.5} d="M20 6L9 17 4 12" />;
export const PhoneIcon  = () => <Ico size={13} d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.56 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />;
export const BellIcon   = () => <Ico size={15} d={["M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9","M13.73 21a2 2 0 0 1-3.46 0"]} />;
const UserIcon          = () => <Ico size={15} d={["M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2","M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"]} />;
const LogoutIcon        = () => <Ico size={15} d={["M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4","M16 17l5-5-5-5","M21 12H9"]} />;

// ── Priority / Status badges ──────────────────────────────────────
export const priorityStyles = {
  emergency: { bg: "rgba(239,68,68,0.08)",  text: "#dc2626", border: "rgba(239,68,68,0.2)"  },
  high:      { bg: "rgba(245,158,11,0.08)", text: "#d97706", border: "rgba(245,158,11,0.2)" },
  normal:    { bg: "rgba(74,144,217,0.08)", text: "#2563eb", border: "rgba(74,144,217,0.2)" },
};
export const statusStyles = {
  submitted:            { bg: "rgba(100,116,139,0.08)", text: "#64748b" },
  under_review:         { bg: "rgba(234,179,8,0.08)",   text: "#ca8a04" },
  assigned:             { bg: "rgba(74,144,217,0.08)",  text: "#2563eb" },
  contractor_notified:  { bg: "rgba(74,144,217,0.08)",  text: "#2563eb" },
  accepted:             { bg: "rgba(6,182,212,0.08)",   text: "#0891b2" },
  scheduled:            { bg: "rgba(59,130,246,0.08)",  text: "#2563eb" },
  in_progress:          { bg: "rgba(245,158,11,0.08)",  text: "#d97706" },
  waiting_on_parts:     { bg: "rgba(168,85,247,0.08)",  text: "#7c3aed" },
  waiting_on_approval:  { bg: "rgba(168,85,247,0.08)",  text: "#7c3aed" },
  completed:            { bg: "rgba(16,185,129,0.08)",  text: "#059669" },
  closed:               { bg: "rgba(100,116,139,0.08)", text: "#94a3b8" },
  rejected:             { bg: "rgba(239,68,68,0.08)",   text: "#dc2626" },
  cancelled:            { bg: "rgba(100,116,139,0.08)", text: "#94a3b8" },
};

export function PriorityBadge({ p }) {
  const s = priorityStyles[p?.toLowerCase()] || priorityStyles.normal;
  return (
    <span style={{ fontSize: 10, fontWeight: 600, padding: "2px 8px", borderRadius: 99, background: s.bg, color: s.text, border: `1px solid ${s.border}`, textTransform: "capitalize" }}>
      {p}
    </span>
  );
}
export function StatusBadge({ s }) {
  const st = statusStyles[s?.toLowerCase()] || statusStyles.submitted;
  return (
    <span style={{ fontSize: 10, fontWeight: 600, padding: "2px 8px", borderRadius: 99, background: st.bg, color: st.text, textTransform: "capitalize" }}>
      {s?.replace(/_/g, " ")}
    </span>
  );
}

// ── Status options for dropdown ───────────────────────────────────
export const STATUS_OPTIONS = [
  "accepted", "en_route", "in_progress", "waiting_on_parts",
  "waiting_on_approval", "cannot_complete", "completed",
];

// ── Background decor ──────────────────────────────────────────────
function BgDecor() {
  return (
    <div style={{ position: "fixed", inset: 0, overflow: "hidden", pointerEvents: "none", zIndex: 0 }}>
      <div style={{
        position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)",
        width: 600, height: 400, borderRadius: "50%",
        background: "radial-gradient(ellipse, rgba(74,144,217,0.07), transparent 70%)",
        filter: "blur(40px)",
      }} />
    </div>
  );
}

// ── Logo mark ─────────────────────────────────────────────────────
function LogoMark({ size = 34 }) {
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 9, background: "rgba(26,58,107,0.15)", animation: "pulse-ring 2.5s ease-in-out infinite" }} />
      <div style={{ position: "relative", width: size, height: size, borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg, #1a3a6b, #2d5a9e)", boxShadow: "0 6px 20px rgba(26,58,107,0.25)" }}>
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

// ── Nav item ──────────────────────────────────────────────────────
function NavItem({ icon, label, badge, badgeStyle = "blue", active, onClick }) {
  const badgeColors = {
    red:  { background: "rgba(239,68,68,0.08)",  color: "#dc2626" },
    blue: { background: "rgba(74,144,217,0.12)", color: BLUE      },
    gold: { background: "rgba(74,144,217,0.12)", color: BLUE      }, // remapped
  };
  return (
    <div onClick={onClick} className={`nav-item ${active ? "active" : ""}`} style={{
      display: "flex", alignItems: "center", gap: 10,
      padding: "9px 12px", borderRadius: active ? "0 10px 10px 0" : 10,
      fontSize: 13, cursor: "pointer", marginBottom: 2,
      color: active ? NAVY : "#64748b",
      borderLeft: active ? `3px solid ${BLUE}` : "3px solid transparent",
      background: active ? "rgba(74,144,217,0.10)" : "transparent",
    }}>
      <span style={{ width: 16, height: 16, flexShrink: 0 }}>{icon}</span>
      <span style={{ flex: 1 }}>{label}</span>
      {badge != null && (
        <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 7px", borderRadius: 99, ...badgeColors[badgeStyle] }}>
          {badge}
        </span>
      )}
    </div>
  );
}

// ── Layout ────────────────────────────────────────────────────────
export default function ContractorLayout({ children, profile, newCount = 0, activeCount = 0 }) {
  const navigate = useNavigate();
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  const svgP = { width: 15, height: 15, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };

  const initials = profile?.contact_name
    ? profile.contact_name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()
    : "C";
  const company = profile?.company_name || "Contractor";

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f8f9fb", color: "#1a2236", fontFamily: "Outfit, sans-serif" }}>
      <style>{CSS}</style>
      <BgDecor />

      {/* ── Sidebar ── */}
      <aside style={{
        width: 220, minHeight: "100vh", flexShrink: 0, position: "relative", zIndex: 10,
        background: "#fff",
        borderRight: "1.5px solid #e2e8f0",
        boxShadow: "2px 0 16px rgba(26,58,107,0.06)",
        display: "flex", flexDirection: "column",
      }}>

        {/* Brand */}
        <div style={{
          padding: "20px 16px 18px",
          borderBottom: "1.5px solid #e2e8f0",
          display: "flex", gap: 12, alignItems: "center",
        }}>
          <LogoMark size={36} />
          <div>
            <div className="font-display" style={{ fontSize: 13, fontWeight: 700, color: "#1a2236", lineHeight: 1.3 }}>
              Total Property<br />Management
            </div>
            <div style={{ fontSize: 9, color: "#4a90d9", textTransform: "uppercase", letterSpacing: "0.2em", marginTop: 2 }}>
              Contractor Portal
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: "12px 10px 10px" }}>
          <p style={{ fontSize: 9, textTransform: "uppercase", letterSpacing: "0.15em", color: "#cbd5e1", fontWeight: 600, padding: "0 8px", marginBottom: 8 }}>Jobs</p>

          <NavItem active={isActive("/contractor")} onClick={() => navigate("/contractor")} label="Dashboard"
            icon={<svg {...svgP}><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>}
          />
          <NavItem active={isActive("/contractor/jobs")} onClick={() => navigate("/contractor/jobs")} label="All Jobs"
           badgeStyle="red"
            icon={<svg {...svgP}><path d="M18 20V10"/><path d="M12 20V4"/><path d="M6 20v-6"/></svg>}
          />
          <NavItem active={isActive("/contractor/active")} onClick={() => navigate("/contractor/active")} label="Active Jobs"
            badgeStyle="blue"
            icon={<svg {...svgP}><circle cx="12" cy="12" r="10"/><polyline points="12,6 12,12 16,14"/></svg>}
          />
          <NavItem active={isActive("/contractor/completed")} onClick={() => navigate("/contractor/completed")} label="Completed"
            icon={<svg {...svgP}><polyline points="20,6 9,17 4,12"/></svg>}
          />

          <p style={{ fontSize: 9, textTransform: "uppercase", letterSpacing: "0.15em", color: "#cbd5e1", fontWeight: 600, padding: "0 8px", margin: "16px 0 8px" }}>Account</p>
          <NavItem active={isActive("/contractor/profile")} onClick={() => navigate("/contractor/profile")} label="My Profile" icon={<UserIcon />} />
        </nav>

        {/* User strip */}
        <div style={{ padding: "12px 14px", borderTop: "1.5px solid #e2e8f0" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
            <div style={{
              width: 34, height: 34, borderRadius: "50%", flexShrink: 0,
              background: "linear-gradient(135deg, #1a3a6b, #2d5a9e)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 11, fontWeight: 700, color: "#fff",
              boxShadow: "0 3px 10px rgba(26,58,107,0.2)",
            }}>{initials}</div>
            <div>
              <div style={{ fontSize: 13, color: "#1a2236", fontWeight: 600 }}>{company}</div>
              <div style={{ fontSize: 10, color: "#94a3b8" }}>{profile?.trade_type || "Contractor"}</div>
            </div>
          </div>
          <button onClick={() => navigate("/")}
            style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: "#94a3b8", background: "none", border: "none", cursor: "pointer", transition: "color .15s" }}
            onMouseEnter={e => e.currentTarget.style.color = "#dc2626"}
            onMouseLeave={e => e.currentTarget.style.color = "#94a3b8"}>
            <LogoutIcon /> Sign Out
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <main style={{ flex: 1, minWidth: 0, padding: 28, overflowX: "hidden", position: "relative", zIndex: 1 }}>
        {children}
      </main>
    </div>
  );
}