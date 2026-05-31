import { useState, useEffect, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { BASE_URL } from "../baseurl";

// ── Theme ─────────────────────────────────────────────────────────
const GOLD      = "#C9A85C";
const BG_MAIN   = "#0a1224";
const BG_SIDEBAR= "#070d1a";
const BG_CARD   = "rgba(255,255,255,0.03)";
const BORDER    = "rgba(255,255,255,0.07)";

const goldBtn = {
  background: "linear-gradient(135deg, #C9A85C, #b8964a)",
  boxShadow: "0 0 20px rgba(201,168,92,0.3)",
};

// ── Helpers ───────────────────────────────────────────────────────
const fmt    = s => s?.replace(/_/g, " ") || "—";
const fmtCap = s => fmt(s).replace(/\b\w/g, c => c.toUpperCase());

// ── Icons ─────────────────────────────────────────────────────────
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
const SearchIcon  = () => <Ico size={14} d="M11 17a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM21 21l-4.35-4.35" />;
const ChevronRight= () => <Ico size={13} d="M9 18l6-6-6-6" />;
const AlertIcon   = () => <Ico size={14} d={["M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z","M12 9v4","M12 17h.01"]} />;
const EditIcon    = () => <Ico size={13} d={["M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7","M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"]} />;
const EyeIcon     = () => <Ico size={13} d={["M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8","M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"]} />;
const BarIcon     = () => <Ico size={15} d={["M18 20V10","M12 20V4","M6 20v-6"]} />;
const NoteIcon    = () => <Ico size={13} d={["M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z","M14 2v6h6","M16 13H8","M16 17H8","M10 9H8"]} />;
const LogoutIcon  = () => <Ico size={15} d={["M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4","M16 17l5-5-5-5","M21 12H9"]} />;
const SettingsIcon= () => <Ico size={15} d={["M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z","M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"]} />;
const PlusIcon    = () => <Ico size={14} d={["M12 5v14","M5 12h14"]} />;
const XIcon       = () => <Ico size={13} d="M18 6L6 18M6 6l12 12" />;

// ── Style maps (DB enums are lowercase_underscore) ────────────────
const priorityStyles = {
  emergency: "bg-red-500/10 text-red-400 border-red-500/20",
  high:      "bg-amber-500/10 text-amber-400 border-amber-500/20",
  normal:    "bg-[rgba(201,168,92,0.1)] text-[#C9A85C] border-[rgba(201,168,92,0.2)]",
};
const statusStyles = {
  submitted:           "bg-slate-500/10 text-slate-400",
  under_review:        "bg-yellow-500/10 text-yellow-400",
  assigned:            "bg-purple-500/10 text-purple-400",
  contractor_notified: "bg-[rgba(201,168,92,0.1)] text-[#C9A85C]",
  accepted:            "bg-cyan-500/10 text-cyan-400",
  scheduled:           "bg-indigo-500/10 text-indigo-400",
  in_progress:         "bg-amber-500/10 text-amber-400",
  waiting_on_parts:    "bg-orange-500/10 text-orange-400",
  waiting_on_approval: "bg-pink-500/10 text-pink-400",
  completed:           "bg-emerald-500/10 text-emerald-400",
  closed:              "bg-slate-500/10 text-slate-500",
  rejected:            "bg-red-500/10 text-red-400",
  cancelled:           "bg-slate-500/10 text-slate-400",
};
const borderPriority = {
  emergency: "border-l-red-500",
  high:      "border-l-amber-500",
  normal:    "border-l-[#C9A85C]",
};
const ALL_STATUSES = [
  "submitted","under_review","assigned","contractor_notified","accepted",
  "scheduled","in_progress","waiting_on_parts","waiting_on_approval",
  "completed","closed","rejected","cancelled",
];

// ── Sub-components ────────────────────────────────────────────────
function NavItem({ icon, label, badge, badgeColor = "bg-red-500/15 text-red-400", active, onClick }) {
  return (
    <div onClick={onClick}
      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm cursor-pointer transition-all mb-0.5 relative
        ${active ? "text-[#C9A85C]" : "text-slate-500 hover:text-slate-400 hover:bg-white/5"}`}
      style={active ? { background: "rgba(201,168,92,0.08)" } : {}}>
      {active && <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-4 rounded-r-sm" style={{ background: GOLD }} />}
      <span className="w-4 h-4 flex-shrink-0">{icon}</span>
      <span className="flex-1">{label}</span>
      {badge != null && badge > 0 && (
        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${badgeColor}`}>{badge}</span>
      )}
    </div>
  );
}

function StatCard({ icon, iconBg, iconColor, num, label, sub, subColor = "text-emerald-400" }) {
  return (
    <div className="rounded-xl p-4" style={{ background: BG_CARD, border: `1px solid ${BORDER}` }}>
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-3 ${iconBg}`}>
        <span className={iconColor}>{icon}</span>
      </div>
      <div className="text-2xl font-bold text-slate-100">{num}</div>
      <div className="text-xs text-slate-500 mt-1">{label}</div>
      {sub && <div className={`text-[10px] mt-1 font-medium ${subColor}`}>{sub}</div>}
    </div>
  );
}

function Select({ value, onChange, options }) {
  return (
    <select value={value} onChange={e => onChange(e.target.value)}
      className="rounded-lg px-3 py-2 text-xs text-slate-400 outline-none cursor-pointer"
      style={{
        background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
        fontFamily: "'Outfit',sans-serif",
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
        backgroundRepeat: "no-repeat", backgroundPosition: "right 10px center", paddingRight: 28,
      }}>
      {options.map(o => (
        <option key={o.value} value={o.value} style={{ background: BG_MAIN }}>{o.label}</option>
      ))}
    </select>
  );
}

function MiniBar({ data, max }) {
  return (
    <div className="flex items-end gap-1 h-14">
      {data.map((d, i) => (
        <div key={i} className="flex-1 flex flex-col items-center">
          <div className="w-full rounded-sm"
            style={{ height: `${max > 0 ? (d.val / max) * 48 : 4}px`, background: "rgba(201,168,92,0.55)" }} />
        </div>
      ))}
    </div>
  );
}

function Donut({ segments }) {
  let offset = 0;
  const r = 28, circ = 2 * Math.PI * r;
  return (
    <svg width={72} height={72} viewBox="0 0 72 72">
      <circle cx="36" cy="36" r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={10} />
      {segments.map((s, i) => {
        const dash = (s.pct / 100) * circ;
        const el = (
          <circle key={i} cx="36" cy="36" r={r} fill="none" stroke={s.color} strokeWidth={10}
            strokeDasharray={`${dash} ${circ - dash}`} strokeDashoffset={-offset}
            style={{ transform: "rotate(-90deg)", transformOrigin: "36px 36px" }} strokeLinecap="butt" />
        );
        offset += dash;
        return el;
      })}
    </svg>
  );
}

// ── Ticket Drawer ─────────────────────────────────────────────────
function TicketDrawer({ ticket, onClose, onStatusUpdated }) {
  const [status,     setStatus]     = useState(ticket.status || "submitted");
  const [note,       setNote]       = useState("");
  const [notes,      setNotes]      = useState([]);
  const [saving,     setSaving]     = useState(false);
  const [addingNote, setAddingNote] = useState(false);

  const tenantUser = ticket.tenant_id?.user_id  || {};
  const property   = ticket.property_id         || {};
  const unit       = ticket.unit_id             || {};
  const contractor = ticket.assigned_contractor_id || {};

  useEffect(() => {
    const load = async () => {
      try {
        const token = localStorage.getItem("token");
        const res   = await fetch(`${BASE_URL}/ticket-notes/ticket/${ticket._id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) setNotes(await res.json());
      } catch {}
    };
    load();
  }, [ticket._id]);

  const handleStatusUpdate = async () => {
    try {
      setSaving(true);
      const token = localStorage.getItem("token");
      const res   = await fetch(`${BASE_URL}/tickets/${ticket._id}/status`, {
        method:  "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body:    JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Status update failed");
      onStatusUpdated(await res.json());
    } catch (err) { alert(err.message); }
    finally { setSaving(false); }
  };

  const handleAddNote = async () => {
    if (!note.trim()) return;
    try {
      setAddingNote(true);
      const token  = localStorage.getItem("token");
      const stored = JSON.parse(localStorage.getItem("user") || "{}");
      const res    = await fetch(`${BASE_URL}/ticket-notes`, {
        method:  "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body:    JSON.stringify({ ticket_id: ticket._id, user_id: stored._id, note: note.trim(), visibility: "internal" }),
      });
      if (!res.ok) throw new Error("Failed to add note");
      const newNote = await res.json();          // ← parse here
      setNotes(prev => [newNote, ...prev]);       // ← no await needed
      setNote("");
    } catch (err) { alert(err.message); }
    finally { setAddingNote(false); }
  };

  const selectStyle = {
    background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
    fontFamily: "'Outfit',sans-serif",
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
    backgroundRepeat: "no-repeat", backgroundPosition: "right 12px center", paddingRight: 32,
  };

  return (
    <div className="flex-shrink-0 flex flex-col min-h-screen"
      style={{ width: 380, background: BG_SIDEBAR, borderLeft: `1px solid ${BORDER}` }}>

      <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: `1px solid ${BORDER}` }}>
        <div>
          <span className="text-sm font-bold" style={{ color: GOLD }}>{ticket.ticket_number || "—"}</span>
          <div className="text-[10px] text-slate-600 mt-0.5">Ticket Detail</div>
        </div>
        <button onClick={onClose}
          className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-300 transition-colors"
          style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}>
          <XIcon />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {/* Badges + description */}
        <div>
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${priorityStyles[ticket.priority] || "bg-slate-500/10 text-slate-400 border-slate-500/20"}`}>
              {fmtCap(ticket.priority)}
            </span>
            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${statusStyles[ticket.status] || "bg-slate-500/10 text-slate-400"}`}>
              {fmtCap(ticket.status)}
            </span>
          </div>
          <div className="text-base font-semibold text-slate-100 mb-1">{ticket.description || "—"}</div>
          <div className="text-[11px] text-slate-500">{fmtCap(ticket.issue_type)} · {ticket.ticket_number}</div>
        </div>

        {/* Tenant */}
        <div className="rounded-xl p-3 space-y-2" style={{ background: BG_CARD, border: `1px solid ${BORDER}` }}>
          <div className="text-[10px] text-slate-600 uppercase tracking-wider">Tenant</div>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold"
              style={{ background: "rgba(201,168,92,0.15)", color: GOLD }}>
              {tenantUser.name?.split(" ").map(n => n[0]).join("") || "T"}
            </div>
            <div>
              <div className="text-sm font-medium text-slate-300">{tenantUser.name || "—"}</div>
              <div className="text-[11px] text-slate-500">Unit {unit.unit_number || "—"} · {property.property_name || "—"}</div>
            </div>
          </div>
        </div>

        {/* Contractor */}
        {contractor._id && (
          <div className="rounded-xl p-3 space-y-2" style={{ background: BG_CARD, border: `1px solid ${BORDER}` }}>
            <div className="text-[10px] text-slate-600 uppercase tracking-wider">Assigned Contractor</div>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold text-white"
                style={{ background: "linear-gradient(135deg, #C9A85C, #8a7740)" }}>
                {contractor.company_name?.split(" ").map(w => w[0]).join("").slice(0, 2) || "C"}
              </div>
              <div>
                <div className="text-sm font-medium text-slate-300">{contractor.company_name || "—"}</div>
                <div className="text-[11px] text-slate-500 capitalize">{fmt(contractor.trade_type)}</div>
              </div>
            </div>
          </div>
        )}

        {/* Update Status */}
        <div>
          <div className="text-[10px] text-slate-600 uppercase tracking-wider mb-2">Update Status</div>
          <select value={status} onChange={e => setStatus(e.target.value)}
            className="w-full px-3 py-2.5 text-sm text-slate-400 outline-none rounded-lg cursor-pointer mb-2"
            style={selectStyle}>
            {ALL_STATUSES.map(s => (
              <option key={s} value={s} style={{ background: BG_MAIN }}>{fmtCap(s)}</option>
            ))}
          </select>
          <button onClick={handleStatusUpdate} disabled={saving}
            className="w-full py-2 rounded-lg text-xs font-semibold transition-colors"
            style={{ background: "rgba(201,168,92,0.1)", border: "1px solid rgba(201,168,92,0.25)", color: GOLD, opacity: saving ? 0.7 : 1 }}
            onMouseEnter={e => e.currentTarget.style.background = "rgba(201,168,92,0.18)"}
            onMouseLeave={e => e.currentTarget.style.background = "rgba(201,168,92,0.1)"}>
            {saving ? "Updating…" : "Apply Status Update"}
          </button>
        </div>

        {/* Notes */}
        <div>
          <div className="text-[10px] text-slate-600 uppercase tracking-wider mb-2">Internal Notes</div>
          {notes.length > 0 && (
            <div className="space-y-2 mb-2">
              {notes.map((n, i) => (
                <div key={n._id || i} className="rounded-lg px-3 py-2" style={{ background: BG_CARD, border: `1px solid ${BORDER}` }}>
                  <div className="text-xs text-slate-400 leading-relaxed">{n.note}</div>
                  <div className="text-[10px] text-slate-700 mt-1">
                    {n.user_id?.name || "Admin"} · {new Date(n.createdAt).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}
          <textarea value={note} onChange={e => setNote(e.target.value)} rows={3}
            placeholder="Add an internal note..."
            className="w-full px-3 py-2 text-xs text-slate-400 placeholder-slate-700 outline-none resize-none rounded-lg mb-2 transition-all"
            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", fontFamily: "'Outfit',sans-serif" }}
            onFocus={e => e.target.style.borderColor = "rgba(201,168,92,0.4)"}
            onBlur={e  => e.target.style.borderColor = "rgba(255,255,255,0.08)"}
          />
          <button onClick={handleAddNote} disabled={addingNote}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-slate-300 transition-colors"
            style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.09)" }}>
            <NoteIcon /> {addingNote ? "Adding…" : "Add Note"}
          </button>
        </div>

        {/* Quick actions */}
        <div className="flex gap-2 pt-2" style={{ borderTop: `1px solid ${BORDER}` }}>
          <button onClick={() => { setStatus("closed");    handleStatusUpdate(); }}
            className="flex-1 py-2 rounded-lg text-xs font-semibold bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20 transition-colors">
            Close Ticket
          </button>
          <button onClick={() => { setStatus("cancelled"); handleStatusUpdate(); }}
            className="flex-1 py-2 rounded-lg text-xs font-semibold bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-colors">
            Cancel Ticket
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main Dashboard ────────────────────────────────────────────────
export default function AdminDashboard() {
  const location = useLocation();
  const navigate = useNavigate();

  const tabFromPath = location.pathname.split("/admin/")[1] || "dashboard";
  const [activeTab, setActiveTab] = useState(tabFromPath);

  const goTo = useCallback((tab) => {
    setActiveTab(tab);
    navigate(`/admin/${tab}`);
  }, [navigate]);

  // ── Data state ──
  const [tickets,     setTickets]     = useState([]);
  const [properties,  setProperties]  = useState([]);
  const [contractors, setContractors] = useState([]);
  const [loadingT,    setLoadingT]    = useState(true);
  const [loadingP,    setLoadingP]    = useState(true);
  const [loadingC,    setLoadingC]    = useState(true);

  // ── Filter state ──
  const [search,         setSearch]         = useState("");
  const [filterStatus,   setFilterStatus]   = useState("all");
  const [filterPriority, setFilterPriority] = useState("all");
  const [selectedTicket, setSelectedTicket] = useState(null);

  // ── User ──
  const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
  const userInitials = storedUser.name
    ? storedUser.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()
    : "AD";

  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  // ── Fetch all data in parallel ──
  useEffect(() => {
    const fetchTickets = async () => {
      try {
        setLoadingT(true);
        const res = await fetch(`${BASE_URL}/tickets`, { headers });
        if (res.ok) setTickets(await res.json());
      } finally { setLoadingT(false); }
    };
    const fetchProperties = async () => {
      try {
        setLoadingP(true);
        const res = await fetch(`${BASE_URL}/properties`, { headers });
        if (res.ok) setProperties(await res.json());
      } finally { setLoadingP(false); }
    };
    const fetchContractors = async () => {
      try {
        setLoadingC(true);
        const res = await fetch(`${BASE_URL}/contractors`, { headers });
        if (res.ok) setContractors(await res.json());
      } finally { setLoadingC(false); }
    };
    fetchTickets();
    fetchProperties();
    fetchContractors();
  }, []);

  const handleStatusUpdated = (updated) => {
    setTickets(prev => prev.map(t => t._id === updated._id ? updated : t));
    if (selectedTicket?._id === updated._id) setSelectedTicket(updated);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/admin");
  };

  // ── Derived counts ──
  const emergency = tickets.filter(t => t.priority === "emergency");
  const open      = tickets.filter(t => !["completed","closed","rejected","cancelled"].includes(t.status));
  const completed = tickets.filter(t => t.status === "completed");

  // ── Filtered tickets ──
  const filtered = tickets.filter(t => {
    const tenantName = t.tenant_id?.user_id?.name || "";
    const propName   = t.property_id?.property_name || "";
    const unitNum    = t.unit_id?.unit_number || "";
    const q = search.toLowerCase();
    const matchSearch = !q
      || tenantName.toLowerCase().includes(q)
      || (t.ticket_number || "").toLowerCase().includes(q)
      || (t.description   || "").toLowerCase().includes(q)
      || String(unitNum).includes(q)
      || propName.toLowerCase().includes(q);
    return matchSearch
      && (filterStatus   === "all" || t.status   === filterStatus)
      && (filterPriority === "all" || t.priority === filterPriority);
  });

  // ── Chart data ──
  const byProperty = properties.map(p => ({
    label: p.property_name?.split(" ")[0] || "?",
    val:   tickets.filter(t => t.property_id?._id === p._id || t.property_id === p._id).length,
  }));
  const maxProp = Math.max(...byProperty.map(b => b.val), 1);

  const total = tickets.length || 1;
  const statusGroups = [
    { label: "Open",        pct: Math.round((open.length / total) * 100),      color: GOLD },
    { label: "In Progress", pct: Math.round((tickets.filter(t => t.status === "in_progress").length / total) * 100), color: "#f59e0b" },
    { label: "Completed",   pct: Math.round((completed.length / total) * 100), color: "#10b981" },
  ];

  const statusOptions = [
    { value: "all", label: "All Statuses" },
    ...ALL_STATUSES.map(s => ({ value: s, label: fmtCap(s) })),
  ];
  const priorityOptions = [
    { value: "all",       label: "All Priorities" },
    { value: "emergency", label: "Emergency" },
    { value: "high",      label: "High" },
    { value: "normal",    label: "Normal" },
  ];

  // ── Ticket table row (reused in dashboard + tickets tab) ──────
  const TicketRow = ({ t, showEye = false }) => {
    const tenantUser = t.tenant_id?.user_id  || {};
    const property   = t.property_id         || {};
    const unit       = t.unit_id             || {};
    const contractor = t.assigned_contractor_id || {};
    const isSelected = selectedTicket?._id === t._id;
    return (
      <tr onClick={() => setSelectedTicket(t)}
        className={`cursor-pointer transition-colors border-l-2 ${borderPriority[t.priority] || "border-l-slate-700"}`}
        style={{ borderBottom: "1px solid rgba(255,255,255,0.03)", background: isSelected ? "rgba(201,168,92,0.04)" : "transparent" }}
        onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = "rgba(255,255,255,0.025)"; }}
        onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = "transparent"; }}>
        <td className="px-4 py-3 text-xs font-bold whitespace-nowrap" style={{ color: GOLD }}>{t.ticket_number || "—"}</td>
        <td className="px-4 py-3">
          <div className="text-xs font-medium text-slate-300">{tenantUser.name || "—"}</div>
          <div className="text-[10px] text-slate-600">Unit {unit.unit_number || "—"} · {property.property_name || "—"}</div>
        </td>
        <td className="px-4 py-3 text-xs text-slate-400 max-w-[140px] truncate">{t.description || "—"}</td>
        <td className="px-4 py-3">
          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${priorityStyles[t.priority] || "bg-slate-500/10 text-slate-400 border-slate-500/20"}`}>
            {fmtCap(t.priority)}
          </span>
        </td>
        <td className="px-4 py-3">
          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${statusStyles[t.status] || "bg-slate-500/10 text-slate-400"}`}>
            {fmtCap(t.status)}
          </span>
        </td>
        {!showEye && <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">{contractor.company_name || <span className="text-slate-700">Unassigned</span>}</td>}
        <td className="px-4 py-3 text-slate-600">{showEye ? <EyeIcon /> : <EditIcon />}</td>
      </tr>
    );
  };

  return (
    <div className="flex min-h-screen text-slate-200" style={{ background: BG_MAIN, fontFamily: "'Outfit', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Playfair+Display:wght@600;700&display=swap');
        * { font-family: 'Outfit', sans-serif; }
        .font-display { font-family: 'Playfair Display', serif; }
        select option { background: ${BG_MAIN}; }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(201,168,92,0.2); border-radius: 2px; }
      `}</style>

      {/* ── Sidebar ── */}
      <aside className="w-52 min-h-screen flex flex-col flex-shrink-0"
        style={{ background: BG_SIDEBAR, borderRight: `1px solid ${BORDER}` }}>
        <div className="px-4 py-5" style={{ borderBottom: `1px solid ${BORDER}` }}>
          <div className="relative w-10 h-10 mb-3">
            <div className="absolute inset-0 rounded-xl" style={{ background: "rgba(201,168,92,0.3)" }} />
            <div className="relative w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, #C9A85C, #8a7740)", boxShadow: "0 4px 20px rgba(201,168,92,0.4)" }}>
              <svg width={18} height={18} viewBox="0 0 64 64" fill="none">
                <circle cx="32" cy="32" r="28" stroke="#fff" strokeWidth="2" />
                <path d="M26 30v-3a6 6 0 1 1 12 0v3" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
                <rect x="23" y="30" width="18" height="14" rx="2" stroke="#fff" strokeWidth="2.2" />
                <circle cx="32" cy="37" r="1.8" fill="#fff" />
              </svg>
            </div>
          </div>
          <div className="font-display text-[15px] text-white leading-tight">Total Property Management</div>
          <div className="text-[10px] uppercase tracking-widest mt-0.5" style={{ color: GOLD }}>Partner Portal</div>
        </div>

        <nav className="flex-1 px-2.5 py-3">
          <p className="text-[9px] uppercase tracking-widest text-slate-700 font-semibold px-2 mb-2">Overview</p>
          <NavItem active={activeTab === "dashboard"} onClick={() => goTo("dashboard")}                               icon={<DashIcon />}    label="Dashboard" />
          <NavItem active={activeTab === "tickets"}   onClick={() => { goTo("tickets"); setSelectedTicket(null); }}   icon={<TicketIcon />}  label="All Tickets"  badge={open.length}      badgeColor="bg-[rgba(201,168,92,0.15)] text-[#C9A85C]" />
          <NavItem active={activeTab === "emergency"} onClick={() => { goTo("emergency"); setSelectedTicket(null); }} icon={<AlertIcon />}   label="Emergency"    badge={emergency.length} badgeColor="bg-red-500/15 text-red-400" />

          <p className="text-[9px] uppercase tracking-widest text-slate-700 font-semibold px-2 mt-4 mb-2">Manage</p>
          <NavItem active={activeTab === "properties"}  onClick={() => goTo("properties")}  icon={<BuildingIcon />} label="Properties" />
          <NavItem active={activeTab === "contractors"} onClick={() => goTo("contractors")} icon={<ToolIcon />}     label="Contractors" />
          <NavItem active={activeTab === "tenants"}     onClick={() => goTo("tenants")}     icon={<UsersIcon />}    label="Tenants" />

          <p className="text-[9px] uppercase tracking-widest text-slate-700 font-semibold px-2 mt-4 mb-2">System</p>
          <NavItem icon={<BarIcon />}      label="Reports" />
          <NavItem icon={<BellIcon />}     label="Notifications" />
          <NavItem icon={<SettingsIcon />} label="Settings" />
        </nav>

        <div className="px-3 py-3.5" style={{ borderTop: `1px solid ${BORDER}` }}>
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold text-white flex-shrink-0"
              style={{ background: "linear-gradient(135deg, #C9A85C, #8a7740)" }}>
              {userInitials}
            </div>
            <div>
              <div className="text-sm text-slate-400 font-medium truncate max-w-[100px]">{storedUser.name || "Admin"}</div>
              <div className="text-[10px] text-slate-600 capitalize">{storedUser.role || "admin"}</div>
            </div>
          </div>
          <button onClick={handleLogout}
            className="flex items-center gap-2 text-[11px] text-slate-600 hover:text-red-400 transition-colors">
            <LogoutIcon /> Sign Out
          </button>
        </div>
      </aside>

      {/* ── Main + Drawer ── */}
      <div className="flex flex-1 overflow-hidden">
        <main className="flex-1 p-6 overflow-y-auto">

          {/* ══ DASHBOARD ══ */}
          {activeTab === "dashboard" && (
            <div>
              <div className="flex items-start justify-between mb-5">
                <div>
                  <h1 className="text-xl font-bold text-slate-100">Admin Dashboard</h1>
                  <p className="text-[13px] text-slate-500 mt-0.5">
                    Total Property Management · {new Date().toLocaleDateString("en-US",{ weekday:"short", month:"short", day:"numeric", year:"numeric" })}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button className="w-[34px] h-[34px] rounded-lg flex items-center justify-center text-slate-400 transition-colors hover:text-slate-200"
                    style={{ background: "rgba(255,255,255,0.05)", border: `1px solid ${BORDER}` }}>
                    <BellIcon />
                  </button>
                
                </div>
              </div>

              {/* Emergency banner */}
              {emergency.length > 0 && (
                <div className="rounded-xl p-4 mb-5 flex items-center gap-3"
                  style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 text-red-400"
                    style={{ background: "rgba(239,68,68,0.15)" }}><AlertIcon /></div>
                  <div className="flex-1">
                    <div className="text-sm font-semibold text-red-400">{emergency.length} Emergency Ticket{emergency.length > 1 ? "s" : ""} Active</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {emergency.slice(0, 3).map(e => `${e.ticket_number} · ${e.description?.slice(0, 30)}`).join(" — ")}
                    </div>
                  </div>
                  <button onClick={() => goTo("emergency")}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold text-red-400 hover:bg-red-500/25 transition-colors"
                    style={{ background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.25)" }}>
                    View All →
                  </button>
                </div>
              )}

              {/* Stats */}
              <div className="grid grid-cols-4 gap-3 mb-5">
                <StatCard icon={<TicketIcon />}                                              iconBg="bg-[rgba(201,168,92,0.1)]"  iconColor="text-[#C9A85C]"    num={loadingT ? "…" : open.length}      label="Open Tickets"         sub="Active issues"           subColor="text-[#C9A85C]" />
                <StatCard icon={<AlertIcon />}                                               iconBg="bg-red-500/10"              iconColor="text-red-400"      num={loadingT ? "…" : emergency.length} label="Emergency"            sub="Requires immediate action" subColor="text-red-400" />
                <StatCard icon={<BuildingIcon />}                                            iconBg="bg-indigo-500/10"           iconColor="text-indigo-400"   num={loadingP ? "…" : properties.length}label="Properties"           sub="Total managed" />
                <StatCard icon={<Ico size={16} sw={2.5} d="M20 6L9 17 4 12" />}             iconBg="bg-emerald-500/10"          iconColor="text-emerald-400"  num={loadingT ? "…" : completed.length} label="Completed"            sub="This month" />
              </div>

              <div className="grid gap-4" style={{ gridTemplateColumns: "1fr 280px" }}>
                {/* Recent tickets table */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-sm font-semibold text-slate-200">Recent Tickets</h2>
                    <button onClick={() => goTo("tickets")} className="text-xs hover:opacity-80" style={{ color: GOLD }}>View all →</button>
                  </div>
                  <div className="rounded-xl overflow-hidden" style={{ background: BG_CARD, border: `1px solid ${BORDER}` }}>
                    {loadingT ? (
                      <div className="p-4 space-y-3 animate-pulse">
                        {[...Array(5)].map((_, i) => (
                          <div key={i} className="h-3 rounded" style={{ background: "rgba(255,255,255,0.05)", width: `${60 + i * 8}%` }} />
                        ))}
                      </div>
                    ) : (
                      <table className="w-full">
                        <thead>
                          <tr style={{ borderBottom: `1px solid ${BORDER}` }}>
                            {["Ticket","Tenant / Unit","Issue","Priority","Status",""].map((h, i) => (
                              <th key={i} className="text-left px-4 py-3 text-[10px] text-slate-600 uppercase tracking-wider font-semibold">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {tickets.slice(0, 6).map(t => <TicketRow key={t._id} t={t} showEye />)}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>

                {/* Right panel */}
                <div className="flex flex-col gap-3">
                  <div className="rounded-xl p-4" style={{ background: BG_CARD, border: `1px solid ${BORDER}` }}>
                    <div className="text-xs font-semibold text-slate-300 mb-3">Tickets by Property</div>
                    {loadingP || loadingT
                      ? <div className="h-14 rounded animate-pulse" style={{ background: "rgba(255,255,255,0.04)" }} />
                      : <>
                          <MiniBar data={byProperty} max={maxProp} />
                          <div className="flex gap-1 mt-1.5">
                            {byProperty.map((b, i) => (
                              <div key={i} className="flex-1 text-center text-[9px] text-slate-600 truncate">{b.label}</div>
                            ))}
                          </div>
                        </>
                    }
                  </div>

                  <div className="rounded-xl p-4" style={{ background: BG_CARD, border: `1px solid ${BORDER}` }}>
                    <div className="text-xs font-semibold text-slate-300 mb-3">Status Breakdown</div>
                    <div className="flex items-center gap-4">
                      <Donut segments={statusGroups} />
                      <div className="flex-1 space-y-2">
                        {statusGroups.map((s, i) => (
                          <div key={i} className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                              <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: s.color }} />
                              <span className="text-[11px] text-slate-500">{s.label}</span>
                            </div>
                            <span className="text-[11px] font-semibold text-slate-400">{s.pct}%</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl p-4 grid grid-cols-2 gap-3" style={{ background: BG_CARD, border: `1px solid ${BORDER}` }}>
                    {[
                      { label: "Properties", val: loadingP ? "…" : properties.length,  color: GOLD },
                      { label: "Contractors",val: loadingC ? "…" : contractors.length,  color: "#a78bfa" },
                      { label: "Open",       val: loadingT ? "…" : open.length,         color: "#f59e0b" },
                      { label: "Completed",  val: loadingT ? "…" : completed.length,    color: "#10b981" },
                    ].map((m, i) => (
                      <div key={i} className="rounded-lg px-2.5 py-2" style={{ background: "rgba(255,255,255,0.03)" }}>
                        <div className="text-lg font-bold" style={{ color: m.color }}>{m.val}</div>
                        <div className="text-[10px] text-slate-600 mt-0.5">{m.label}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ══ ALL TICKETS / EMERGENCY ══ */}
          {(activeTab === "tickets" || activeTab === "emergency") && (
            <div>
              <div className="flex items-start justify-between mb-5">
                <div>
                  <h1 className="text-xl font-bold text-slate-100">
                    {activeTab === "emergency" ? "Emergency Tickets" : "All Tickets"}
                  </h1>
                  <p className="text-[13px] text-slate-500 mt-0.5">
                    {loadingT ? "Loading…" : `${(activeTab === "emergency" ? emergency : filtered).length} result${(activeTab === "emergency" ? emergency : filtered).length !== 1 ? "s" : ""}`}
                  </p>
                </div>
              
              </div>

              {activeTab === "tickets" && (
                <div className="flex items-center gap-2 mb-4 flex-wrap">
                  <div className="relative flex-1 min-w-[180px]">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600"><SearchIcon /></span>
                    <input value={search} onChange={e => setSearch(e.target.value)}
                      placeholder="Search tickets, tenants, units..."
                      className="w-full rounded-lg pl-9 pr-3 py-2 text-xs text-slate-400 placeholder-slate-700 outline-none transition-all"
                      style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", fontFamily: "'Outfit',sans-serif" }}
                      onFocus={e => e.target.style.borderColor = "rgba(201,168,92,0.4)"}
                      onBlur={e  => e.target.style.borderColor = "rgba(255,255,255,0.08)"}
                    />
                  </div>
                  <Select value={filterPriority} onChange={setFilterPriority} options={priorityOptions} />
                  <Select value={filterStatus}   onChange={setFilterStatus}   options={statusOptions}   />
                </div>
              )}

              {loadingT ? (
                <div className="rounded-xl overflow-hidden animate-pulse" style={{ background: BG_CARD, border: `1px solid ${BORDER}` }}>
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="flex items-center gap-4 px-4 py-3" style={{ borderBottom: "1px solid rgba(255,255,255,0.03)" }}>
                      <div className="h-3 rounded w-20" style={{ background: "rgba(201,168,92,0.1)" }} />
                      <div className="h-3 rounded flex-1" style={{ background: "rgba(255,255,255,0.05)" }} />
                      <div className="h-3 rounded w-16" style={{ background: "rgba(255,255,255,0.04)" }} />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl overflow-hidden" style={{ background: BG_CARD, border: `1px solid ${BORDER}` }}>
                  <table className="w-full">
                    <thead>
                      <tr style={{ borderBottom: `1px solid ${BORDER}` }}>
                        {["Ticket","Tenant / Unit","Issue","Priority","Status","Contractor",""].map((h, i) => (
                          <th key={i} className="text-left px-4 py-3 text-[10px] text-slate-600 uppercase tracking-wider font-semibold whitespace-nowrap">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {(activeTab === "emergency" ? emergency : filtered).map(t => (
                        <TicketRow key={t._id} t={t} />
                      ))}
                    </tbody>
                  </table>
                  {(activeTab === "emergency" ? emergency : filtered).length === 0 && (
                    <div className="text-center py-12 text-slate-600">
                      <div className="text-3xl mb-3">🔍</div>
                      <p className="text-sm">No tickets found</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ══ PROPERTIES ══ */}
          {activeTab === "properties" && (
            <div>
              <h1 className="text-xl font-bold text-slate-100 mb-1">Properties</h1>
              <p className="text-[13px] text-slate-500 mb-5">Manage all properties and units</p>
              {loadingP ? (
                <div className="grid grid-cols-3 gap-3">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="rounded-xl p-4 animate-pulse" style={{ background: BG_CARD, border: `1px solid ${BORDER}` }}>
                      <div className="w-8 h-8 rounded-lg mb-3" style={{ background: "rgba(201,168,92,0.1)" }} />
                      <div className="h-3 rounded mb-2" style={{ background: "rgba(255,255,255,0.06)", width: "70%" }} />
                      <div className="h-2 rounded" style={{ background: "rgba(255,255,255,0.04)", width: "50%" }} />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-3">
                  {properties.map(p => {
                    const count = tickets.filter(t =>
                      (t.property_id?._id || t.property_id) === p._id
                    ).length;
                    return (
                      <div key={p._id} className="rounded-xl p-4 cursor-pointer transition-all"
                        style={{ background: BG_CARD, border: `1px solid ${BORDER}` }}
                        onMouseEnter={e => e.currentTarget.style.borderColor = "rgba(201,168,92,0.3)"}
                        onMouseLeave={e => e.currentTarget.style.borderColor = BORDER}>
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center mb-3"
                          style={{ background: "rgba(201,168,92,0.1)", color: GOLD }}><BuildingIcon /></div>
                        <div className="text-sm font-semibold text-slate-200 mb-1">{p.property_name}</div>
                        <div className="text-xs text-slate-500">{p.city}{p.state ? `, ${p.state}` : ""}</div>
                        <div className="text-[11px] text-slate-600 mt-1">{count} ticket{count !== 1 ? "s" : ""}</div>
                      </div>
                    );
                  })}
                  {properties.length === 0 && <p className="col-span-3 text-sm text-slate-600">No properties found.</p>}
                </div>
              )}
            </div>
          )}

          {/* ══ CONTRACTORS ══ */}
          {activeTab === "contractors" && (
            <div>
              <h1 className="text-xl font-bold text-slate-100 mb-1">Contractors</h1>
              <p className="text-[13px] text-slate-500 mb-5">Manage contractor assignments and trades</p>
              {loadingC ? (
                <div className="grid grid-cols-2 gap-3">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="rounded-xl p-4 flex items-center gap-3 animate-pulse" style={{ background: BG_CARD, border: `1px solid ${BORDER}` }}>
                      <div className="w-10 h-10 rounded-full flex-shrink-0" style={{ background: "rgba(201,168,92,0.1)" }} />
                      <div className="flex-1 space-y-2">
                        <div className="h-3 rounded" style={{ background: "rgba(255,255,255,0.06)", width: "60%" }} />
                        <div className="h-2 rounded" style={{ background: "rgba(255,255,255,0.04)", width: "40%" }} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {contractors.map(c => {
                    const initials = c.company_name?.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase() || "??";
                    return (
                      <div key={c._id} className="rounded-xl p-4 cursor-pointer transition-all flex items-center gap-3"
                        style={{ background: BG_CARD, border: `1px solid ${BORDER}` }}
                        onMouseEnter={e => e.currentTarget.style.borderColor = "rgba(201,168,92,0.3)"}
                        onMouseLeave={e => e.currentTarget.style.borderColor = BORDER}>
                        <div className="w-10 h-10 rounded-full flex items-center justify-center text-[11px] font-bold text-white flex-shrink-0"
                          style={{ background: "linear-gradient(135deg, #C9A85C, #8a7740)" }}>
                          {initials}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-semibold text-slate-200 truncate">{c.company_name}</div>
                          <div className="text-[11px] text-slate-500 capitalize">{fmt(c.trade_type)}</div>
                        </div>
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${c.status === "active" ? "bg-emerald-500/10 text-emerald-400" : "bg-slate-500/10 text-slate-500"}`}>
                          {c.status}
                        </span>
                        <span className="text-slate-600"><ChevronRight /></span>
                      </div>
                    );
                  })}
                  {contractors.length === 0 && <p className="col-span-2 text-sm text-slate-600">No contractors found.</p>}
                </div>
              )}
            </div>
          )}

          {/* ══ TENANTS ══ */}
          {activeTab === "tenants" && (
            <div>
              <h1 className="text-xl font-bold text-slate-100 mb-1">Tenants</h1>
              <p className="text-[13px] text-slate-500 mb-5">All registered tenants and their units</p>
              <div className="rounded-xl overflow-hidden" style={{ background: BG_CARD, border: `1px solid ${BORDER}` }}>
                <table className="w-full">
                  <thead>
                    <tr style={{ borderBottom: `1px solid ${BORDER}` }}>
                      {["Tenant","Property","Unit","Tickets",""].map((h, i) => (
                        <th key={i} className="text-left px-4 py-3 text-[10px] text-slate-600 uppercase tracking-wider font-semibold">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {/* Derive unique tenants from tickets already loaded */}
                    {[...new Map(
                      tickets
                        .filter(t => t.tenant_id?.user_id)
                        .map(t => [t.tenant_id._id, t])
                    ).values()].map((t, i) => {
                      const tenantUser = t.tenant_id?.user_id || {};
                      const property   = t.property_id || {};
                      const unit       = t.unit_id || {};
                      const openCount  = tickets.filter(tk =>
                        tk.tenant_id?._id === t.tenant_id._id &&
                        !["completed","closed","rejected","cancelled"].includes(tk.status)
                      ).length;
                      const initials = tenantUser.name?.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase() || "T";
                      return (
                        <tr key={t.tenant_id._id || i}
                          className="cursor-pointer transition-colors"
                          style={{ borderBottom: "1px solid rgba(255,255,255,0.03)" }}
                          onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.02)"}
                          onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2.5">
                              <div className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold"
                                style={{ background: "rgba(201,168,92,0.12)", color: GOLD }}>
                                {initials}
                              </div>
                              <span className="text-sm font-medium text-slate-300">{tenantUser.name || "—"}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-xs text-slate-400">{property.property_name || "—"}</td>
                          <td className="px-4 py-3 text-xs text-slate-400">Unit {unit.unit_number || "—"}</td>
                          <td className="px-4 py-3">
                            {openCount > 0
                              ? <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400">{openCount} open</span>
                              : <span className="text-[10px] text-slate-600">None</span>}
                          </td>
                          <td className="px-4 py-3 text-slate-600"><ChevronRight /></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {!loadingT && tickets.length === 0 && (
                  <div className="text-center py-10 text-sm text-slate-600">No tenant data available</div>
                )}
              </div>
            </div>
          )}

        </main>

        {selectedTicket && (
          <TicketDrawer
            ticket={selectedTicket}
            onClose={() => setSelectedTicket(null)}
            onStatusUpdated={handleStatusUpdated}
          />
        )}
      </div>
    </div>
  );
}