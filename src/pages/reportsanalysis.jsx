import { useState } from "react";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell
} from "recharts";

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
const AlertIcon   = () => <Ico size={14} d={["M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z","M12 9v4","M12 17h.01"]} />;
const BarChartIcon= () => <Ico size={15} d={["M18 20V10","M12 20V4","M6 20v-6"]} />;
const SettingsIcon= () => <Ico size={15} d={["M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z","M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"]} />;
const LogoutIcon  = () => <Ico size={15} d={["M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4","M16 17l5-5-5-5","M21 12H9"]} />;
const DownloadIcon= () => <Ico size={14} d={["M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4","M7 10l5 5 5-5","M12 15V3"]} />;
const PrintIcon   = () => <Ico size={14} d={["M6 9V2h12v7","M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2","M6 14h12v8H6z"]} />;
const TrendUpIcon = () => <Ico size={13} d="M23 6l-9.5 9.5-5-5L1 18" />;
const CheckCircle = () => <Ico size={16} d={["M22 11.08V12a10 10 0 1 1-5.93-9.14","M22 4L12 14.01l-3-3"]} />;
const ClockIcon   = () => <Ico size={16} d={["M12 2a10 10 0 1 0 0 20A10 10 0 0 0 12 2z","M12 6v6l4 2"]} />;
const StarIcon    = () => <Ico size={13} d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />;

// ── Data ───────────────────────────────────────────────────────────
const VOLUME_DATA = [
  { week: "May 2",  tickets: 28 },
  { week: "May 9",  tickets: 34 },
  { week: "May 16", tickets: 41 },
  { week: "May 23", tickets: 44 },
];

const RESPONSE_DATA = [
  { day: "May 20", hours: 3.2 },
  { day: "May 21", hours: 2.8 },
  { day: "May 22", hours: 2.5 },
  { day: "May 23", hours: 3.1 },
  { day: "May 24", hours: 2.2 },
  { day: "May 25", hours: 1.9 },
  { day: "May 26", hours: 2.4 },
  { day: "May 27", hours: 1.7 },
  { day: "May 28", hours: 1.8 },
  { day: "May 29", hours: 1.8 },
];

const ISSUE_DATA = [
  { label: "Plumbing",   val: 38, color: "#C9A85C" },
  { label: "HVAC",       val: 24, color: "#60a5fa" },
  { label: "Electrical", val: 21, color: "#818cf8" },
  { label: "General",    val: 19, color: "#94a3b8" },
  { label: "Roofing",    val: 17, color: "#34d399" },
  { label: "Locksmith",  val: 14, color: "#f472b6" },
  { label: "Pest",       val: 14, color: "#a78bfa" },
];

const CONTRACTORS = [
  { name: "Rivera & Bros",   trade: "Plumbing",   assigned: 42, completed: 38, accept: 95,  avg: "1.9d", rating: 4.8, status: "Active" },
  { name: "CoolBreeze HVAC", trade: "HVAC",       assigned: 28, completed: 24, accept: 92,  avg: "2.1d", rating: 4.6, status: "Active" },
  { name: "Spark Electric",  trade: "Electrical", assigned: 21, completed: 19, accept: 90,  avg: "1.5d", rating: 4.9, status: "Active" },
  { name: "QuickLock Co",    trade: "Locksmith",  assigned: 18, completed: 14, accept: 78,  avg: "0.8d", rating: 4.2, status: "Warning" },
  { name: "ProPest Control", trade: "Pest",       assigned: 16, completed: 16, accept: 100, avg: "3.2d", rating: 4.5, status: "Active" },
  { name: "HandyFix",        trade: "General",    assigned: 22, completed: 17, accept: 82,  avg: "2.8d", rating: 4.1, status: "Warning" },
];

const PROPERTIES = [
  { label: "Maple Heights", total: 42, open: 12, color: "#C9A85C" },
  { label: "Cedar Point",   total: 35, open: 8,  color: "#60a5fa" },
  { label: "Elm Grove",     total: 31, open: 7,  color: "#34d399" },
  { label: "Oak Terrace",   total: 24, open: 6,  color: "#818cf8" },
  { label: "Riverside",     total: 15, open: 3,  color: "#a78bfa" },
];

const AGING = [
  { label: "< 1 day",   val: 12, color: "#34d399" },
  { label: "1–3 days",  val: 7,  color: "#C9A85C" },
  { label: "4–7 days",  val: 5,  color: "#fbbf24" },
  { label: "8–14 days", val: 4,  color: "#f97316" },
  { label: "15+ days",  val: 2,  color: "#f87171" },
];

const PRIORITY_SEGMENTS = [
  { label: "Emergency", pct: 14, color: "#f87171" },
  { label: "High",      pct: 29, color: "#C9A85C" },
  { label: "Normal",    pct: 57, color: "#60a5fa" },
];

const STATUS_SEGMENTS = [
  { label: "Completed",   pct: 44, color: "#34d399" },
  { label: "In Progress", pct: 24, color: "#C9A85C" },
  { label: "Open/Other",  pct: 32, color: "#94a3b8" },
];

const DATE_RANGES = ["7 days", "30 days", "90 days", "This Year", "Custom"];

// ── Donut ──────────────────────────────────────────────────────────
function Donut({ segments, size = 80, r = 28, sw = 12 }) {
  const circ = 2 * Math.PI * r;
  let offset = 0;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={size/2} cy={size/2} r={r} fill="none"
        stroke="rgba(255,255,255,0.06)" strokeWidth={sw} />
      {segments.map((s, i) => {
        const dash = (s.pct / 100) * circ;
        const el = (
          <circle key={i} cx={size/2} cy={size/2} r={r} fill="none"
            stroke={s.color} strokeWidth={sw}
            strokeDasharray={`${dash} ${circ - dash}`}
            strokeDashoffset={-offset}
            style={{ transform: `rotate(-90deg)`, transformOrigin: `${size/2}px ${size/2}px` }}
          />
        );
        offset += dash;
        return el;
      })}
    </svg>
  );
}

// ── Tooltips ───────────────────────────────────────────────────────
const CustomBarTip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: "#0a1224", border: "1px solid rgba(201,168,92,0.2)", borderRadius: 8, padding: "8px 12px", fontSize: 12 }}>
      <div style={{ color: "#64748b", marginBottom: 4 }}>{label}</div>
      <div style={{ color: "#C9A85C", fontWeight: 700 }}>{payload[0].value} tickets</div>
    </div>
  );
};

const CustomAreaTip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: "#0a1224", border: "1px solid rgba(201,168,92,0.2)", borderRadius: 8, padding: "8px 12px", fontSize: 12 }}>
      <div style={{ color: "#64748b", marginBottom: 4 }}>{label}</div>
      <div style={{ color: "#C9A85C", fontWeight: 700 }}>{payload[0].value}h avg response</div>
    </div>
  );
};

// ── Stat Card ──────────────────────────────────────────────────────
function StatCard({ icon, iconBg, iconColor, num, label, trend, trendUp }) {
  return (
    <div style={{ background: "rgba(19,29,46,0.85)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 14, padding: 16, backdropFilter: "blur(12px)" }}>
      <div style={{ width: 32, height: 32, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 12, background: iconBg }}>
        <span style={{ color: iconColor }}>{icon}</span>
      </div>
      <div style={{ fontSize: 22, fontWeight: 700, color: "#f1f5f9" }}>{num}</div>
      <div style={{ fontSize: 11, color: "#64748b", marginTop: 4 }}>{label}</div>
      {trend && (
        <div style={{ fontSize: 10, marginTop: 4, fontWeight: 600, color: trendUp ? "#34d399" : "#f87171" }}>
          {trendUp ? "↑" : "↓"} {trend}
        </div>
      )}
    </div>
  );
}

// ── Chart Card ─────────────────────────────────────────────────────
function ChartCard({ title, sub, children, style = {} }) {
  return (
    <div style={{ background: "rgba(19,29,46,0.85)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 14, padding: 16, backdropFilter: "blur(12px)", ...style }}>
      <div style={{ fontSize: 13, fontWeight: 600, color: "#e2e8f0" }}>{title}</div>
      {sub && <div style={{ fontSize: 11, color: "#334155", marginTop: 2, marginBottom: 12 }}>{sub}</div>}
      {children}
    </div>
  );
}

// ── HBar ───────────────────────────────────────────────────────────
function HBar({ label, val, max, color }) {
  const pct = Math.round((val / max) * 100);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
      <div style={{ fontSize: 11, color: "#94a3b8", width: 72, flexShrink: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{label}</div>
      <div style={{ flex: 1, height: 7, background: "rgba(255,255,255,0.06)", borderRadius: 999, overflow: "hidden" }}>
        <div style={{ height: "100%", borderRadius: 999, background: color, width: `${pct}%` }} />
      </div>
      <div style={{ fontSize: 11, color: "#64748b", width: 20, textAlign: "right" }}>{val}</div>
    </div>
  );
}

// ── Nav Item ───────────────────────────────────────────────────────
function NavItem({ icon, label, badge, badgeStyle = "gold", active }) {
  const badgeColors = {
    red:  { background: "rgba(239,68,68,0.12)",    color: "#f87171" },
    gold: { background: "rgba(201,168,92,0.15)",   color: "#C9A85C" },
    blue: { background: "rgba(59,130,246,0.12)",   color: "#60a5fa" },
  };
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 8, padding: "7px 10px",
      borderRadius: 8, fontSize: 13, cursor: "pointer", marginBottom: 2, position: "relative",
      background: active ? "rgba(201,168,92,0.1)" : "transparent",
      color: active ? "#C9A85C" : "#4a6080",
    }}>
      {active && <span style={{ position: "absolute", left: 0, top: "50%", transform: "translateY(-50%)", width: 3, height: 16, background: "#C9A85C", borderRadius: "0 3px 3px 0" }} />}
      <span style={{ width: 16, height: 16, flexShrink: 0 }}>{icon}</span>
      <span style={{ flex: 1 }}>{label}</span>
      {badge && (
        <span style={{ fontSize: 10, fontWeight: 700, padding: "1px 6px", borderRadius: 999, ...badgeColors[badgeStyle] }}>
          {badge}
        </span>
      )}
    </div>
  );
}

// ── Trade pill colors ──────────────────────────────────────────────
const TRADE_STYLES = {
  Plumbing:   { background: "rgba(201,168,92,0.12)", color: "#C9A85C" },
  HVAC:       { background: "rgba(59,130,246,0.1)",  color: "#60a5fa" },
  Electrical: { background: "rgba(129,140,248,0.1)", color: "#818cf8" },
  Locksmith:  { background: "rgba(52,211,153,0.1)",  color: "#34d399" },
  Pest:       { background: "rgba(167,139,250,0.1)", color: "#a78bfa" },
  General:    { background: "rgba(148,163,184,0.1)", color: "#94a3b8" },
};

// ── Main ───────────────────────────────────────────────────────────
export default function ReportsAnalytics() {
  const [activeRange, setActiveRange] = useState("30 days");
  const [filterProp, setFilterProp] = useState("All Properties");

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#0a1224", color: "#f1f5f9", fontFamily: "'Outfit', sans-serif", position: "relative" }}>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Playfair+Display:wght@600;700&display=swap');
        .font-display { font-family: 'Playfair Display', serif; }
        .nav-hover:hover { background: rgba(255,255,255,0.04) !important; color: #94a3b8 !important; }
        .row-hover:hover { background: rgba(255,255,255,0.02) !important; }
        .range-btn:hover { color: #cbd5e1 !important; }
      `}</style>

      {/* Background decoration */}
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0, overflow: "hidden" }}>
        <div style={{
          position: "absolute", inset: 0, opacity: 0.045,
          backgroundImage: "linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }} />
        <div style={{
          position: "absolute", top: -100, left: "50%", transform: "translateX(-50%)",
          width: 600, height: 600, borderRadius: "50%", filter: "blur(40px)",
          background: "radial-gradient(circle, rgba(201,168,92,0.18), transparent 70%)",
        }} />
        <div style={{
          position: "absolute", bottom: -100, right: -100,
          width: 500, height: 500, borderRadius: "50%", filter: "blur(40px)",
          background: "radial-gradient(circle, rgba(59,130,246,0.12), transparent 70%)",
        }} />
      </div>

      {/* ── Sidebar ── */}
      <aside style={{
        position: "relative", zIndex: 1, width: 210, minHeight: "100vh", flexShrink: 0,
        background: "rgba(8,14,26,0.9)", borderRight: "1px solid rgba(201,168,92,0.12)",
        display: "flex", flexDirection: "column", backdropFilter: "blur(20px)",
      }}>
        {/* Logo */}
        <div style={{ padding: "20px 16px 16px", borderBottom: "1px solid rgba(201,168,92,0.1)" }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10, marginBottom: 8,
            background: "linear-gradient(135deg, #C9A85C, #8a7740)",
            boxShadow: "0 6px 20px rgba(201,168,92,0.35)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <svg width={18} height={18} viewBox="0 0 64 64" fill="none">
              <circle cx="32" cy="32" r="28" stroke="#fff" strokeWidth="2.2" />
              <path d="M26 30v-3a6 6 0 1 1 12 0v3" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
              <rect x="23" y="30" width="18" height="14" rx="2" stroke="#fff" strokeWidth="2.5" />
              <circle cx="32" cy="37" r="2" fill="#fff" />
            </svg>
          </div>
          <div className="font-display" style={{ fontSize: 17, color: "#fff" }}>Total Property Management</div>
          <div style={{ fontSize: 10, color: "#C9A85C", letterSpacing: "0.25em", textTransform: "uppercase", marginTop: 2 }}>Admin Panel</div>
        </div>

        <nav style={{ flex: 1, padding: "12px 10px" }}>
          <p style={{ fontSize: 9, textTransform: "uppercase", letterSpacing: "0.2em", color: "#3d4f6a", fontWeight: 600, padding: "0 8px", margin: "0 0 6px" }}>Overview</p>
          <NavItem icon={<DashIcon />} label="Dashboard" />
          <NavItem icon={<TicketIcon />} label="All Tickets" badge={8} badgeStyle="blue" />
          <NavItem icon={<AlertIcon />} label="Emergency" badge={2} badgeStyle="red" />

          <p style={{ fontSize: 9, textTransform: "uppercase", letterSpacing: "0.2em", color: "#3d4f6a", fontWeight: 600, padding: "0 8px", margin: "16px 0 6px" }}>Manage</p>
          <NavItem icon={<BuildingIcon />} label="Properties" />
          <NavItem icon={<ToolIcon />} label="Contractors" />
          <NavItem icon={<UsersIcon />} label="Tenants" />

          <p style={{ fontSize: 9, textTransform: "uppercase", letterSpacing: "0.2em", color: "#3d4f6a", fontWeight: 600, padding: "0 8px", margin: "16px 0 6px" }}>System</p>
          <NavItem active icon={<BarChartIcon />} label="Reports" />
          <NavItem icon={<BellIcon />} label="Notifications" badge={4} badgeStyle="blue" />
          <NavItem icon={<SettingsIcon />} label="Settings" />
        </nav>

        {/* Footer */}
        <div style={{ padding: "12px 14px", borderTop: "1px solid rgba(201,168,92,0.1)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
            <div style={{
              width: 32, height: 32, borderRadius: "50%", flexShrink: 0,
              background: "linear-gradient(135deg, #C9A85C, #b8964a)",
              boxShadow: "0 0 14px rgba(201,168,92,0.4)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 11, fontWeight: 700, color: "#fff",
            }}>JD</div>
            <div>
              <div style={{ fontSize: 13, color: "#94a3b8", fontWeight: 500 }}>James Daniels</div>
              <div style={{ fontSize: 10, color: "#4a6080" }}>Property Manager</div>
            </div>
          </div>
          <button style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: "#4a6080", background: "none", border: "none", cursor: "pointer" }}>
            <LogoutIcon /> Sign Out
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <main style={{ position: "relative", zIndex: 1, flex: 1, padding: 24, overflowY: "auto" }}>

        {/* Header */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 }}>
          <div>
            <h1 style={{ fontSize: 20, fontWeight: 700, color: "#f1f5f9" }}>Reports &amp; Analytics</h1>
            <p style={{ fontSize: 13, color: "#64748b", marginTop: 2 }}>Total Property Management Cleaners · Sat, May 30, 2026</p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <select
              value={filterProp}
              onChange={e => setFilterProp(e.target.value)}
              style={{
                background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 8, padding: "7px 12px", fontSize: 12, color: "#94a3b8",
                outline: "none", cursor: "pointer", fontFamily: "'Outfit', sans-serif",
              }}>
              {["All Properties","Maple Heights","Cedar Point","Elm Grove","Oak Terrace","Riverside"].map(p =>
                <option key={p} value={p} style={{ background: "#0a1224" }}>{p}</option>
              )}
            </select>
            <button style={{
              display: "flex", alignItems: "center", gap: 6, padding: "7px 14px",
              borderRadius: 8, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
              color: "#94a3b8", fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "'Outfit', sans-serif",
            }}>
              <DownloadIcon /> Export CSV
            </button>
            <button style={{
              display: "flex", alignItems: "center", gap: 6, padding: "7px 14px",
              borderRadius: 8, background: "linear-gradient(135deg, #C9A85C, #b8964a)",
              border: "none", color: "#fff", fontSize: 12, fontWeight: 600,
              cursor: "pointer", fontFamily: "'Outfit', sans-serif",
              boxShadow: "0 0 20px rgba(201,168,92,0.3)",
            }}>
              <PrintIcon /> Print Report
            </button>
          </div>
        </div>

        {/* Date range tabs */}
        <div style={{
          display: "flex", gap: 4, background: "rgba(255,255,255,0.04)",
          border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12,
          padding: 4, width: "fit-content", marginBottom: 20,
        }}>
          {DATE_RANGES.map(r => (
            <button key={r} onClick={() => setActiveRange(r)}
              className="range-btn"
              style={{
                padding: "6px 16px", borderRadius: 9, fontSize: 12, fontWeight: 600,
                border: "none", cursor: "pointer", fontFamily: "'Outfit', sans-serif",
                background: activeRange === r ? "rgba(201,168,92,0.12)" : "transparent",
                color: activeRange === r ? "#C9A85C" : "#64748b",
                transition: "all 0.15s",
              }}>
              {r}
            </button>
          ))}
        </div>

        {/* KPI Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 20 }}>
          <StatCard icon={<TicketIcon />} iconBg="rgba(201,168,92,0.1)" iconColor="#C9A85C"
            num="147" label="Total Tickets Submitted" trend="12% vs last period" trendUp />
          <StatCard icon={<CheckCircle />} iconBg="rgba(52,211,153,0.1)" iconColor="#34d399"
            num="118" label="Tickets Completed" trend="8% vs last period" trendUp />
          <StatCard icon={<ClockIcon />} iconBg="rgba(59,130,246,0.1)" iconColor="#60a5fa"
            num="1.8h" label="Avg. First Response" trend="0.4h faster" trendUp />
          <StatCard icon={<TrendUpIcon />} iconBg="rgba(168,85,247,0.1)" iconColor="#c084fc"
            num="2.4d" label="Avg. Completion Time" trend="0.2d slower" trendUp={false} />
        </div>

        {/* Row 1: Volume bar + Issue breakdown */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 16, marginBottom: 16 }}>
          <ChartCard title="Ticket Volume by Week" sub="Total tickets submitted per week — last 30 days">
            <ResponsiveContainer width="100%" height={150}>
              <BarChart data={VOLUME_DATA} barCategoryGap="35%">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                <XAxis dataKey="week" tick={{ fill: "#64748b", fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#64748b", fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomBarTip />} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
                <Bar dataKey="tickets" radius={[4, 4, 0, 0]}>
                  {VOLUME_DATA.map((_, i) => (
                    <Cell key={i} fill={i === VOLUME_DATA.length - 1 ? "#C9A85C" : "rgba(201,168,92,0.35)"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Issues by Category" sub="Ticket count by issue type">
            {ISSUE_DATA.map(d => (
              <HBar key={d.label} label={d.label} val={d.val} max={ISSUE_DATA[0].val} color={d.color} />
            ))}
          </ChartCard>
        </div>

        {/* Row 2: Priority donut + Status donut + Response trend */}
        <div style={{ display: "grid", gridTemplateColumns: "200px 200px 1fr", gap: 16, marginBottom: 16 }}>
          <ChartCard title="By Priority" sub="Ticket split">
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <Donut segments={PRIORITY_SEGMENTS} />
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {PRIORITY_SEGMENTS.map(s => (
                  <div key={s.label} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 8, height: 8, borderRadius: "50%", flexShrink: 0, background: s.color }} />
                    <span style={{ fontSize: 11, color: "#64748b", flex: 1 }}>{s.label}</span>
                    <span style={{ fontSize: 11, fontWeight: 600, color: "#94a3b8" }}>{s.pct}%</span>
                  </div>
                ))}
              </div>
            </div>
          </ChartCard>

          <ChartCard title="By Status" sub="Current breakdown">
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <Donut segments={STATUS_SEGMENTS} />
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {STATUS_SEGMENTS.map(s => (
                  <div key={s.label} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 8, height: 8, borderRadius: "50%", flexShrink: 0, background: s.color }} />
                    <span style={{ fontSize: 11, color: "#64748b", flex: 1 }}>{s.label}</span>
                    <span style={{ fontSize: 11, fontWeight: 600, color: "#94a3b8" }}>{s.pct}%</span>
                  </div>
                ))}
              </div>
            </div>
          </ChartCard>

          <ChartCard title="Avg. Response Time Trend" sub="Hours from ticket submitted to contractor accepted — last 10 days">
            <ResponsiveContainer width="100%" height={130}>
              <AreaChart data={RESPONSE_DATA}>
                <defs>
                  <linearGradient id="rtGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#C9A85C" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#C9A85C" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                <XAxis dataKey="day" tick={{ fill: "#64748b", fontSize: 9 }} axisLine={false} tickLine={false}
                  tickFormatter={v => v.replace("May ", "")} interval={1} />
                <YAxis tick={{ fill: "#64748b", fontSize: 9 }} axisLine={false} tickLine={false}
                  tickFormatter={v => `${v}h`} domain={[0, 5]} />
                <Tooltip content={<CustomAreaTip />} />
                <Area type="monotone" dataKey="hours" stroke="#C9A85C" strokeWidth={2}
                  fill="url(#rtGrad)" dot={{ fill: "#C9A85C", r: 3, strokeWidth: 0 }}
                  activeDot={{ r: 4, fill: "#e0c070" }} />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        {/* Contractor Performance Table */}
        <div style={{
          background: "rgba(19,29,46,0.85)", border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: 14, padding: 16, backdropFilter: "blur(12px)", marginBottom: 16,
        }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: "#e2e8f0", marginBottom: 2 }}>Contractor Performance</div>
          <div style={{ fontSize: 11, color: "#334155", marginBottom: 12 }}>Jobs assigned, completed, acceptance rate, and avg. completion time</div>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                  {["Contractor","Trade","Assigned","Completed","Acceptance Rate","Avg. Completion","Rating","Status"].map(h => (
                    <th key={h} style={{ textAlign: "left", padding: "10px 12px", fontSize: 10, color: "#334155", textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 600, whiteSpace: "nowrap" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {CONTRACTORS.map((c, i) => {
                  const acceptColor = c.accept >= 90 ? "#34d399" : c.accept >= 80 ? "#C9A85C" : "#f87171";
                  return (
                    <tr key={i} className="row-hover" style={{ borderBottom: i < CONTRACTORS.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none", transition: "background 0.15s" }}>
                      <td style={{ padding: "12px", fontSize: 13, fontWeight: 500, color: "#cbd5e1" }}>{c.name}</td>
                      <td style={{ padding: "12px" }}>
                        <span style={{ fontSize: 10, fontWeight: 600, padding: "2px 8px", borderRadius: 999, ...TRADE_STYLES[c.trade] }}>
                          {c.trade}
                        </span>
                      </td>
                      <td style={{ padding: "12px", fontSize: 13, color: "#94a3b8" }}>{c.assigned}</td>
                      <td style={{ padding: "12px", fontSize: 13, color: "#94a3b8" }}>{c.completed}</td>
                      <td style={{ padding: "12px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <div style={{ width: 56, height: 6, background: "rgba(255,255,255,0.06)", borderRadius: 999, overflow: "hidden" }}>
                            <div style={{ height: "100%", borderRadius: 999, width: `${c.accept}%`, background: acceptColor }} />
                          </div>
                          <span style={{ fontSize: 12, fontWeight: 600, color: acceptColor }}>{c.accept}%</span>
                        </div>
                      </td>
                      <td style={{ padding: "12px", fontSize: 12, color: "#64748b" }}>{c.avg}</td>
                      <td style={{ padding: "12px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 4, color: "#C9A85C" }}>
                          <StarIcon />
                          <span style={{ fontSize: 12, fontWeight: 600 }}>{c.rating}</span>
                        </div>
                      </td>
                      <td style={{ padding: "12px" }}>
                        <span style={{
                          fontSize: 10, fontWeight: 600, padding: "2px 8px", borderRadius: 999,
                          ...(c.status === "Active"
                            ? { background: "rgba(52,211,153,0.1)", color: "#34d399" }
                            : { background: "rgba(201,168,92,0.1)", color: "#C9A85C" })
                        }}>
                          {c.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Bottom row: Property breakdown + Aging */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>

          <ChartCard title="Tickets by Property" sub="Total vs open tickets per property">
            <div style={{ marginTop: 4, display: "flex", flexDirection: "column", gap: 12 }}>
              {PROPERTIES.map(p => {
                const totalPct = Math.round((p.total / PROPERTIES[0].total) * 100);
                const openPct  = Math.round((p.open  / PROPERTIES[0].total) * 100);
                return (
                  <div key={p.label}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                      <span style={{ fontSize: 11, color: "#94a3b8" }}>{p.label}</span>
                      <span style={{ fontSize: 11, color: "#334155" }}>{p.open} open / {p.total} total</span>
                    </div>
                    <div style={{ height: 7, background: "rgba(255,255,255,0.05)", borderRadius: 999, overflow: "hidden", marginBottom: 3 }}>
                      <div style={{ height: "100%", borderRadius: 999, width: `${totalPct}%`, background: p.color, opacity: 0.35 }} />
                    </div>
                    <div style={{ height: 5, background: "rgba(255,255,255,0.05)", borderRadius: 999, overflow: "hidden" }}>
                      <div style={{ height: "100%", borderRadius: 999, width: `${openPct}%`, background: p.color }} />
                    </div>
                  </div>
                );
              })}
              <div style={{ display: "flex", alignItems: "center", gap: 16, paddingTop: 4 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <div style={{ width: 12, height: 7, borderRadius: 3, background: "rgba(255,255,255,0.2)" }} />
                  <span style={{ fontSize: 10, color: "#334155" }}>Total</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <div style={{ width: 12, height: 5, borderRadius: 3, background: "#C9A85C" }} />
                  <span style={{ fontSize: 10, color: "#334155" }}>Open</span>
                </div>
              </div>
            </div>
          </ChartCard>

          <ChartCard title="Open Ticket Aging" sub="How long current open tickets have been unresolved">
            <div style={{ marginTop: 4 }}>
              {AGING.map(a => (
                <HBar key={a.label} label={a.label} val={a.val} max={AGING[0].val} color={a.color} />
              ))}
              <div style={{
                marginTop: 12, background: "rgba(255,255,255,0.03)", borderRadius: 8,
                padding: "10px 12px", border: "1px solid rgba(255,255,255,0.05)",
              }}>
                <div style={{ fontSize: 10, color: "#334155", marginBottom: 8 }}>Aging summary</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
                  {[
                    { num: "63%", lbl: "Under 3 days", color: "#34d399" },
                    { num: "26%", lbl: "4–14 days",    color: "#C9A85C" },
                    { num: "11%", lbl: "15+ days",     color: "#f87171" },
                  ].map(s => (
                    <div key={s.lbl} style={{ textAlign: "center" }}>
                      <div style={{ fontSize: 18, fontWeight: 700, color: s.color }}>{s.num}</div>
                      <div style={{ fontSize: 9, color: "#334155" }}>{s.lbl}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </ChartCard>
        </div>

      </main>
    </div>
  );
}