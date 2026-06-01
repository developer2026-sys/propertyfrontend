import { useLocation, useNavigate } from "react-router-dom";

const GOLD       = "#C9A85C";
const BG_SIDEBAR = "#070d1a";
const BORDER     = "rgba(255,255,255,0.07)";

// ── Icons ──────────────────────────────────────────────────────────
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

function NavItem({ icon, label, badge, badgeColor = "bg-red-500/15 text-red-400", active, onClick }) {
  return (
    <div onClick={onClick}
      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm cursor-pointer transition-all mb-0.5 relative
        ${active ? "text-[#C9A85C]" : "text-slate-500 hover:text-slate-400 hover:bg-white/5"}`}
      style={active ? { background: "rgba(201,168,92,0.08)" } : {}}>
      {active && <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-4 rounded-r-sm" style={{ background: GOLD }} />}
      <span className="w-4 h-4 flex-shrink-0">{icon}</span>
      <span className="flex-1">{label}</span>
      {badge && <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${badgeColor}`}>{badge}</span>}
    </div>
  );
}

export default function AdminLayout({ children, emergencyCount, openCount }) {
  const location = useLocation();
  const navigate = useNavigate();
  const path     = location.pathname;

  // Read user from localStorage (set during login)
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const initials = user.name
    ? user.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()
    : "AD";

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/admin");
  };

  return (
    <div className="flex min-h-screen text-slate-200"
      style={{ background: "#0a1224", fontFamily: "'Outfit', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Playfair+Display:wght@600;700&display=swap');
        * { font-family: 'Outfit', sans-serif; }
        .font-display { font-family: 'Playfair Display', serif; }
        select option { background: #0a1224; }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(201,168,92,0.2); border-radius: 2px; }
      `}</style>

      {/* ── Sidebar ── */}
      <aside className="w-52 min-h-screen flex flex-col flex-shrink-0"
        style={{ background: BG_SIDEBAR, borderRight: `1px solid ${BORDER}` }}>

        {/* Logo */}
        <div className="px-4 py-5" style={{ borderBottom: `1px solid ${BORDER}` }}>
          <div className="relative w-10 h-10 mb-3">
            <div className="absolute inset-0 rounded-xl"
              style={{ background: "rgba(201,168,92,0.3)" }} />
            <div className="relative w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: "linear-gradient(135deg,#C9A85C,#8a7740)", boxShadow: "0 4px 20px rgba(201,168,92,0.4)" }}>
              <svg width={18} height={18} viewBox="0 0 64 64" fill="none">
                <circle cx="32" cy="32" r="28" stroke="#fff" strokeWidth="2" />
                <path d="M26 30v-3a6 6 0 1 1 12 0v3" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
                <rect x="23" y="30" width="18" height="14" rx="2" stroke="#fff" strokeWidth="2.2" />
                <circle cx="32" cy="37" r="1.8" fill="#fff" />
              </svg>
            </div>
          </div>
          <div className="font-display text-[15px] text-white leading-tight">
            Total Property Management
          </div>
          <div className="text-[10px] uppercase tracking-widest mt-0.5" style={{ color: GOLD }}>
            Partner Portal
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-2.5 py-3">
          <p className="text-[9px] uppercase tracking-widest text-slate-700 font-semibold px-2 mb-2">Overview</p>
          <NavItem active={path === "/admin/dashboard"}   onClick={() => navigate("/admin/dashboard")}   icon={<DashIcon />}    label="Dashboard" />
          <NavItem active={path === "/admin/tickets"}     onClick={() => navigate("/admin/tickets")}     icon={<TicketIcon />}  label="All Tickets"
            badge={openCount || null} badgeColor="bg-[rgba(201,168,92,0.15)] text-[#C9A85C]" />
          <NavItem active={path === "/admin/unit"}   onClick={() => navigate("/admin/unit")}   icon={<AlertIcon />}   label="Units"
            badge={emergencyCount || null} badgeColor="bg-red-500/15 text-red-400" />

          <p className="text-[9px] uppercase tracking-widest text-slate-700 font-semibold px-2 mt-4 mb-2">Manage</p>
          <NavItem active={path === "/admin/properties"}  onClick={() => navigate("/admin/properties")}  icon={<BuildingIcon />} label="Properties" />
          <NavItem active={path === "/admin/contractors"} onClick={() => navigate("/admin/contractors")} icon={<ToolIcon />}     label="Contractors" />
          <NavItem active={path === "/admin/tenants"}     onClick={() => navigate("/admin/tenants")}     icon={<UsersIcon />}    label="Tenants" />
          <NavItem active={path === "/admin/routing-rules"}     onClick={() => navigate("/admin/routing-rules")}     icon={<UsersIcon />}    label="Routing Rules" />
          <NavItem active={path === "/admin/assigntickets"}     onClick={() => navigate("/admin/assigntickets")}     icon={<UsersIcon />}    label="Assign Tickets" />

          <p className="text-[9px] uppercase tracking-widest text-slate-700 font-semibold px-2 mt-4 mb-2">System</p>
          {/* <NavItem active={path === "/admin/reports"}     onClick={() => navigate("/admin/reports")}     icon={<BarIcon />}      label="Reports" /> */}
          {/* <NavItem icon={<BellIcon />}     label="Notifications" badge="4" badgeColor="bg-[rgba(201,168,92,0.15)] text-[#C9A85C]" /> */}
          <NavItem icon={<SettingsIcon />} label="Settings" />
        </nav>

        {/* User footer */}
        <div className="px-3 py-3.5" style={{ borderTop: `1px solid ${BORDER}` }}>
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold text-white flex-shrink-0"
              style={{ background: "linear-gradient(135deg,#C9A85C,#8a7740)" }}>
              {initials}
            </div>
            <div>
              <div className="text-sm text-slate-400 font-medium truncate max-w-[100px]">
                {user.name || "Admin"}
              </div>
              <div className="text-[10px] text-slate-600 capitalize">
                {user.role || "admin"}
              </div>
            </div>
          </div>
          <button onClick={handleLogout}
            className="flex items-center gap-2 text-[11px] text-slate-600 hover:text-red-400 transition-colors">
            <LogoutIcon /> Sign Out
          </button>
        </div>
      </aside>

      {/* Page content */}
      <div className="flex flex-1 overflow-hidden">
        {children}
      </div>
    </div>
  );
}