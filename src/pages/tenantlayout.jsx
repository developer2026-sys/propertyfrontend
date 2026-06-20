import { useNavigate, useLocation } from "react-router-dom";

const BG_SIDEBAR = "#fff";
const BORDER     = "#e2e8f0";
const TEXT_MAIN  = "#1a2236";
const TEXT_DIM   = "#94a3b8";
const TEXT_MID   = "#64748b";
// ── CSS ──────────────────────────────────────────────────────────
export const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Playfair+Display:wght@600;700&display=swap');
  *, *::before, *::after { font-family: 'Outfit', sans-serif; box-sizing: border-box; }
  .font-display { font-family: 'Playfair Display', serif; }
  @keyframes fadeUp   { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
  @keyframes pulse-ring { 0%{transform:scale(0.95);opacity:.5} 50%{transform:scale(1.05);opacity:.15} 100%{transform:scale(0.95);opacity:.5} }
  @keyframes spin     { to{transform:rotate(360deg)} }
  @keyframes slideIn  { from{opacity:0;transform:translateX(16px)} to{opacity:1;transform:translateX(0)} }
  .animate-fade-up  { animation: fadeUp .5s ease forwards; }
  .animate-slide-in { animation: slideIn .35s ease forwards; }
  .animate-spin     { animation: spin .8s linear infinite; }
  .pulse-ring       { animation: pulse-ring 2.5s ease-in-out infinite; }

  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: rgba(74,144,217,0.2); border-radius: 2px; }

  .nav-item { transition: all .18s ease; }
  .nav-item:hover { background: rgba(74,144,217,0.07) !important; color: #1a3a6b !important; }
  .nav-item.active { background: rgba(74,144,217,0.10) !important; color: #1a3a6b !important; border-left: 3px solid #4a90d9 !important; }

  .ticket-card { transition: all .2s ease; }
  .ticket-card:hover { border-color: rgba(74,144,217,0.35) !important; box-shadow: 0 4px 20px rgba(26,58,107,0.10) !important; transform: translateY(-1px); }

  .filter-btn { transition: all .18s ease; }
  .filter-btn.active { background: rgba(74,144,217,0.10) !important; border-color: rgba(74,144,217,0.35) !important; color: #1a3a6b !important; }

  .glass-card {
    background: #fff;
    border: 1.5px solid #e2e8f0;
    box-shadow: 0 2px 12px rgba(26,58,107,0.06);
  }
`;

export const GOLD = "#4a90d9"; // remapped to blue for light theme

const BLUE = "#4a90d9";
const NAVY = "#1a3a6b";

// ── Icons ──────────────────────────────────────────────────────────
export const Ico = ({ d, size = 16, sw = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
    {Array.isArray(d) ? d.map((p, i) => <path key={i} d={p} />) : <path d={d} />}
  </svg>
);
export const PlusIcon  = () => <Ico size={15} d={["M12 5v14","M5 12h14"]} />;
export const ClockIcon = () => <Ico size={13} d={["M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z","M12 6v6l4 2"]} />;
export const UserIcon  = () => <Ico size={15} d={["M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2","M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"]} />;
const LogoutIcon       = () => <Ico size={15} d={["M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4","M16 17l5-5-5-5","M21 12H9"]} />;

// ── Badge styles ──────────────────────────────────────────────────
export const priorityStyles = {
  Emergency: { bg: "rgba(239,68,68,0.08)",  text: "#dc2626", border: "rgba(239,68,68,0.2)"  },
  High:      { bg: "rgba(245,158,11,0.08)", text: "#d97706", border: "rgba(245,158,11,0.2)" },
  Normal:    { bg: "rgba(74,144,217,0.08)", text: "#2563eb", border: "rgba(74,144,217,0.2)" },
};
export const statusStyles = {
  Submitted:             { bg: "rgba(100,116,139,0.08)", text: "#64748b" },
  "Under Review":        { bg: "rgba(234,179,8,0.08)",   text: "#ca8a04" },
  "Contractor Notified": { bg: "rgba(74,144,217,0.08)",  text: "#2563eb" },
  Accepted:              { bg: "rgba(6,182,212,0.08)",   text: "#0891b2" },
  "In Progress":         { bg: "rgba(245,158,11,0.08)",  text: "#d97706" },
  Completed:             { bg: "rgba(16,185,129,0.08)",  text: "#059669" },
  Closed:                { bg: "rgba(100,116,139,0.08)", text: "#94a3b8" },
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
      <div style={{
        position: "absolute", inset: 0, borderRadius: 9,
        background: "rgba(26,58,107,0.15)",
        animation: "pulse-ring 2.5s ease-in-out infinite",
      }} />
      <div style={{
        position: "relative", width: size, height: size, borderRadius: 9,
        display: "flex", alignItems: "center", justifyContent: "center",
        background: "linear-gradient(135deg, #1a3a6b, #2d5a9e)",
        boxShadow: "0 6px 20px rgba(26,58,107,0.25)",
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
        color: active ? NAVY : "#64748b",
        borderLeft: active ? `3px solid ${BLUE}` : "3px solid transparent",
      }}
    >
      <span style={{ width: 16, height: 16, flexShrink: 0 }}>{icon}</span>
      <span style={{ flex: 1 }}>{label}</span>
      {badge && (
        <span style={{
          fontSize: 10, fontWeight: 700, padding: "2px 7px", borderRadius: 99,
          background: "rgba(74,144,217,0.12)", color: BLUE,
        }}>{badge}</span>
      )}
    </div>
  );
}

// ── Shared Layout ─────────────────────────────────────────────────
export default function TenantLayout({ children, openCount = 1 }) {
  const navigate = useNavigate();
  const location = useLocation();

  const svgP = { width: 15, height: 15, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };
  const isActive = (path) => location.pathname === path;
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };
  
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
            <div style={{ fontSize: 9, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.2em", marginTop: 2 }}>
              Tenant Portal
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: "12px 10px 10px" }}>
          <p style={{ fontSize: 9, textTransform: "uppercase", letterSpacing: "0.15em", color: "#cbd5e1", fontWeight: 600, padding: "0 8px", marginBottom: 8 }}>Menu</p>

          <NavItem active={isActive("/tenant")} onClick={() => navigate("/tenant")} label="Dashboard"
            icon={<svg {...svgP}><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>}
          />
          <NavItem active={isActive("/tenant/tickets")} onClick={() => navigate("/tenant/tickets")} label="My Tickets"
            badge={openCount > 0 ? openCount : undefined}
            icon={<svg {...svgP}><path d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 0 0-2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3a2 2 0 0 0 0-4V7a2 2 0 0 0-2-2H5z"/></svg>}
          />
          <NavItem active={isActive("/tenant/submit")} onClick={() => navigate("/tenant/submit")} label="New Request"
            icon={<svg {...svgP}><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>}
          />

          <p style={{ fontSize: 9, textTransform: "uppercase", letterSpacing: "0.15em", color: "#cbd5e1", fontWeight: 600, padding: "0 8px", margin: "16px 0 8px" }}>Account</p>
      
          <NavItem active={isActive("/tenant/profile")} onClick={() => navigate("/tenant/profile")} label="My Profile" icon={<UserIcon />} />
          <div
    
    
      style={{
        display: "flex", alignItems: "center", gap: 10,
        padding: "9px 12px",
        fontSize: 13, cursor: "pointer", marginBottom: 2,
    
      }}
    >
      <button onClick={handleLogout} style={{
            display: "flex", alignItems: "center", gap: 6, fontSize: 11,
            color: TEXT_DIM, background: "none", border: "none", cursor: "pointer",
            transition: "color .15s", fontFamily: "'Outfit',sans-serif",
          }}
            onMouseEnter={e => e.currentTarget.style.color = "#dc2626"}
            onMouseLeave={e => e.currentTarget.style.color = TEXT_DIM}>
            <LogoutIcon /> Sign Out
          </button>
       
    </div>
         
        </nav>
    
      </aside>

      {/* ── Main Content ── */}
      <main style={{ flex: 1, padding: 28, overflowX: "hidden", position: "relative", zIndex: 1 }}>
        {children}
      </main>
    </div>
  );
}