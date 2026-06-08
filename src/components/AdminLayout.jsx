import { useLocation, useNavigate } from "react-router-dom";

// ── Colour tokens — identical to AdminDashboard ───────────────────
const BLUE       = "#4a90d9";
const NAVY       = "#1a3a6b";
const BG_SIDEBAR = "#fff";
const BORDER     = "#e2e8f0";
const TEXT_MAIN  = "#1a2236";
const TEXT_DIM   = "#94a3b8";
const TEXT_MID   = "#64748b";

// ── Icon helper ───────────────────────────────────────────────────
const Ico = ({ d, size = 16, sw = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
    {Array.isArray(d) ? d.map((p, i) => <path key={i} d={p} />) : <path d={d} />}
  </svg>
);

const DashIcon    = () => <Ico size={15} d={["M3 3h7v7H3z","M14 3h7v7h-7z","M14 14h7v7h-7z","M3 14h7v7H3z"]} />;
const TicketIcon  = () => <Ico size={15} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 0 0-2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3a2 2 0 0 0 0-4V7a2 2 0 0 0-2-2H5z" />;
const BuildingIcon= () => <Ico size={15} d={["M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"]} />;
const UsersIcon   = () => <Ico size={15} d={["M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2","M23 21v-2a4 4 0 0 0-3-3.87","M16 3.13a4 4 0 0 1 0 7.75","M9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"]} />;
const ToolIcon    = () => <Ico size={15} d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />;
const BellIcon    = () => <Ico size={15} d={["M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9","M13.73 21a2 2 0 0 1-3.46 0"]} />;
const BarIcon     = () => <Ico size={15} d={["M18 20V10","M12 20V4","M6 20v-6"]} />;
const AlertIcon   = () => <Ico size={15} d={["M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z","M12 9v4","M12 17h.01"]} />;
const SettingsIcon= () => <Ico size={15} d={["M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z","M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"]} />;
const LogoutIcon  = () => <Ico size={15} d={["M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4","M16 17l5-5-5-5","M21 12H9"]} />;

// ── NavItem — matches AdminDashboard's NavItem exactly ────────────
function NavItem({ icon, label, badge, badgeStyle, active, onClick }) {
  return (
    <div onClick={onClick} style={{
      display: "flex", alignItems: "center", gap: 10,
      padding: "7px 12px", borderRadius: 9, marginBottom: 2,
      cursor: "pointer", position: "relative",
      fontSize: 13, fontWeight: active ? 600 : 400,
      color: active ? NAVY : TEXT_MID,
      background: active ? "rgba(74,144,217,0.08)" : "transparent",
      transition: "all .15s",
    }}
      onMouseEnter={e => {
        if (!active) {
          e.currentTarget.style.background = "#f8f9fb";
          e.currentTarget.style.color = TEXT_MAIN;
        }
      }}
      onMouseLeave={e => {
        if (!active) {
          e.currentTarget.style.background = "transparent";
          e.currentTarget.style.color = TEXT_MID;
        }
      }}>
      {/* Active left-border accent */}
      {active && (
        <span style={{
          position: "absolute", left: 0, top: "50%", transform: "translateY(-50%)",
          width: 3, height: 16, borderRadius: "0 2px 2px 0", background: NAVY,
        }} />
      )}
      <span style={{ width: 16, height: 16, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        {icon}
      </span>
      <span style={{ flex: 1 }}>{label}</span>
      {badge != null && badge > 0 && (
        <span style={badgeStyle}>{badge}</span>
      )}
    </div>
  );
}

// ── AdminLayout ───────────────────────────────────────────────────
export default function AdminLayout({ children, emergencyCount, openCount }) {
  const location = useLocation();
  const navigate = useNavigate();
  const path     = location.pathname;

  const user     = JSON.parse(localStorage.getItem("user") || "{}");
  const initials = user.name
    ? user.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()
    : "AD";

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/admin");
  };

  // Badge style helpers
  const blueBadge = {
    fontSize: 10, fontWeight: 700, padding: "1px 6px", borderRadius: 99,
    background: "rgba(74,144,217,0.12)", color: BLUE,
  };
  const redBadge = {
    fontSize: 10, fontWeight: 700, padding: "1px 6px", borderRadius: 99,
    background: "rgba(220,38,38,0.10)", color: "#dc2626",
  };

  return (
    <div style={{
      display: "flex", minHeight: "100vh",
      background: "#f8f9fb", fontFamily: "'Outfit', sans-serif",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Playfair+Display:wght@600;700&display=swap');
        * { font-family: 'Outfit', sans-serif; }
        .font-display { font-family: 'Playfair Display', serif; }
        select option { background: #fff; color: #1a2236; }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: #f1f5f9; }
        ::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 2px; }
      `}</style>

      {/* ── Sidebar ── */}
      <aside style={{
        width: 208, minHeight: "100vh", display: "flex", flexDirection: "column", flexShrink: 0,
        background: BG_SIDEBAR,
        borderRight: `1.5px solid ${BORDER}`,
        boxShadow: "2px 0 12px rgba(26,58,107,0.05)",
      }}>

        {/* Logo block */}
        <div style={{ padding: "20px 16px", borderBottom: `1.5px solid ${BORDER}` }}>
          <div style={{ position: "relative", width: 40, height: 40, marginBottom: 12 }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: 10, background: "rgba(26,58,107,0.12)" }} />
            <div style={{
              position: "relative", width: 40, height: 40, borderRadius: 10,
              display: "flex", alignItems: "center", justifyContent: "center",
              background: "linear-gradient(135deg,#1a3a6b,#2d5a9e)",
              boxShadow: "0 4px 16px rgba(26,58,107,0.25)",
            }}>
              <svg width={18} height={18} viewBox="0 0 64 64" fill="none">
                <circle cx="32" cy="32" r="28" stroke="#fff" strokeWidth="2" />
                <path d="M26 30v-3a6 6 0 1 1 12 0v3" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
                <rect x="23" y="30" width="18" height="14" rx="2" stroke="#fff" strokeWidth="2.2" />
                <circle cx="32" cy="37" r="1.8" fill="#fff" />
              </svg>
            </div>
          </div>
          <div style={{ fontSize: 14, color: TEXT_MAIN, fontWeight: 700, lineHeight: 1.2, fontFamily: "'Playfair Display', serif" }}>
            Total Property Management
          </div>
          <div style={{ fontSize: 9, textTransform: "uppercase", letterSpacing: "0.2em", marginTop: 3, color: BLUE, fontWeight: 600 }}>
            Partner Portal
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: "12px 10px" }}>
          <p style={{ fontSize: 9, textTransform: "uppercase", letterSpacing: "0.12em", color: TEXT_DIM, fontWeight: 700, padding: "0 8px", marginBottom: 6 }}>
            Overview
          </p>
          <NavItem
            active={path === "/admin/dashboard"}
            onClick={() => navigate("/admin/dashboard")}
            icon={<DashIcon />} label="Dashboard"
          />
          <NavItem
            active={path === "/admin/tickets"}
            onClick={() => navigate("/admin/tickets")}
            icon={<TicketIcon />} label="All Tickets"
            badge={openCount} badgeStyle={blueBadge}
          />
          <NavItem
            active={path === "/admin/unit"}
            onClick={() => navigate("/admin/unit")}
            icon={<AlertIcon />} label="Units"
            badge={emergencyCount} badgeStyle={redBadge}
          />

          <p style={{ fontSize: 9, textTransform: "uppercase", letterSpacing: "0.12em", color: TEXT_DIM, fontWeight: 700, padding: "0 8px", margin: "16px 0 6px" }}>
            Manage
          </p>
          <NavItem active={path === "/admin/properties"}    onClick={() => navigate("/admin/properties")}    icon={<BuildingIcon />} label="Properties"    />
          <NavItem active={path === "/admin/contractors"}   onClick={() => navigate("/admin/contractors")}   icon={<ToolIcon />}     label="Contractors"   />
          <NavItem active={path === "/admin/tenants"}       onClick={() => navigate("/admin/tenants")}       icon={<UsersIcon />}    label="Tenants"       />
          <NavItem active={path === "/admin/routing-rules"} onClick={() => navigate("/admin/routing-rules")} icon={<SettingsIcon />} label="Routing Rules" />
          <NavItem active={path === "/admin/assigntickets"} onClick={() => navigate("/admin/assigntickets")} icon={<TicketIcon />}   label="Assign Tickets"/>

          <p style={{ fontSize: 9, textTransform: "uppercase", letterSpacing: "0.12em", color: TEXT_DIM, fontWeight: 700, padding: "0 8px", margin: "16px 0 6px" }}>
            System
          </p>
          <NavItem icon={<BarIcon />}      label="Reports"       />
          <NavItem icon={<BellIcon />}     label="Notifications" />
          <NavItem icon={<SettingsIcon />} label="Settings"      />
        </nav>

        {/* User footer */}
        <div style={{ padding: "12px 14px", borderTop: `1.5px solid ${BORDER}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
            <div style={{
              width: 32, height: 32, borderRadius: "50%", flexShrink: 0,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 11, fontWeight: 700, color: "#fff",
              background: "linear-gradient(135deg,#1a3a6b,#2d5a9e)",
            }}>
              {initials}
            </div>
            <div>
              <div style={{ fontSize: 13, color: TEXT_MAIN, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 100 }}>
                {user.name || "Admin"}
              </div>
              <div style={{ fontSize: 10, color: TEXT_DIM, textTransform: "capitalize" }}>
                {user.role || "admin"}
              </div>
            </div>
          </div>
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
      </aside>

      {/* Page content */}
      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        {children}
      </div>
    </div>
  );
}