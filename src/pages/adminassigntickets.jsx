import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { BASE_URL } from "../baseurl";
import AdminLayout from "../components/AdminLayout";
// ─── helpers ────────────────────────────────────────────────────────────────
const TRADE_COLORS = {
  plumbing:     { bg: "rgba(59,130,246,0.15)",  border: "rgba(59,130,246,0.4)",  text: "#60a5fa",  dot: "#3b82f6"  },
  electrical:   { bg: "rgba(251,191,36,0.15)",  border: "rgba(251,191,36,0.4)",  text: "#fbbf24",  dot: "#f59e0b"  },
  hvac:         { bg: "rgba(167,139,250,0.15)",  border: "rgba(167,139,250,0.4)", text: "#a78bfa",  dot: "#8b5cf6"  },
  roofing:      { bg: "rgba(52,211,153,0.15)",   border: "rgba(52,211,153,0.4)",  text: "#34d399",  dot: "#10b981"  },
  locksmith:    { bg: "rgba(251,113,133,0.15)",  border: "rgba(251,113,133,0.4)", text: "#fb7185",  dot: "#f43f5e"  },
  pest_control: { bg: "rgba(251,146,60,0.15)",   border: "rgba(251,146,60,0.4)",  text: "#fb923c",  dot: "#f97316"  },
  handyman:     { bg: "rgba(148,163,184,0.15)",  border: "rgba(148,163,184,0.4)", text: "#94a3b8",  dot: "#64748b"  },
};

const PRIORITY_CONFIG = {
  emergency: { label: "Emergency", bg: "rgba(239,68,68,0.15)",  border: "rgba(239,68,68,0.5)",  text: "#f87171"  },
  high:      { label: "High",      bg: "rgba(251,146,60,0.15)", border: "rgba(251,146,60,0.5)", text: "#fb923c"  },
  normal:    { label: "Normal",    bg: "rgba(74,222,128,0.15)", border: "rgba(74,222,128,0.5)", text: "#4ade80"  },
};

const STATUS_LABELS = {
  submitted:            "Submitted",
  under_review:         "Under Review",
  assigned:             "Assigned",
  contractor_notified:  "Notified",
  accepted:             "Accepted",
  scheduled:            "Scheduled",
  in_progress:          "In Progress",
  waiting_on_parts:     "Waiting Parts",
  waiting_on_approval:  "Waiting Approval",
  completed:            "Completed",
  closed:               "Closed",
  rejected:             "Rejected",
  cancelled:            "Cancelled",
};

const ISSUE_ICONS = {
  plumbing:     "💧", electrical: "⚡", hvac: "❄️",
  roofing:      "🏠", locksmith:  "🔒", pest_control: "🐛", handyman: "🔧",
};

function Badge({ children, style }) {
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium" style={style}>
      {children}
    </span>
  );
}

// ─── Assign Modal ────────────────────────────────────────────────────────────
function AssignModal({ ticket, contractors, onClose, onAssigned, token }) {
  const [selected, setSelected]   = useState(ticket.assigned_contractor_id?._id || ticket.assigned_contractor_id || "");
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState("");

  // filter to matching trade
  const relevant = contractors.filter(c => c.trade_type === ticket.issue_type && c.status === "active");
  const others   = contractors.filter(c => c.trade_type !== ticket.issue_type && c.status === "active");

  const handleAssign = async () => {
    if (!selected) { setError("Please select a contractor."); return; }
    setLoading(true); setError("");
    try {
      const res = await fetch(`${BASE_URL}/tickets/${ticket._id}/assign`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ contractor_id: selected }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Assignment failed");
      onAssigned(ticket._id, selected, data.ticket || data);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const tc = TRADE_COLORS[ticket.issue_type] || TRADE_COLORS.handyman;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(4px)" }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div
        className="w-full max-w-lg rounded-2xl overflow-hidden"
        style={{ background: "#0f1923", border: "1px solid rgba(255,255,255,0.1)", boxShadow: "0 30px 80px rgba(0,0,0,0.7)" }}
      >
        {/* Header */}
        <div className="px-6 py-5" style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-lg">{ISSUE_ICONS[ticket.issue_type]}</span>
                <span className="text-xs font-mono" style={{ color: "#C9A85C" }}>{ticket.ticket_number}</span>
                <Badge style={{ background: PRIORITY_CONFIG[ticket.priority]?.bg, border: `1px solid ${PRIORITY_CONFIG[ticket.priority]?.border}`, color: PRIORITY_CONFIG[ticket.priority]?.text }}>
                  {PRIORITY_CONFIG[ticket.priority]?.label}
                </Badge>
              </div>
              <h2 className="text-white font-semibold text-lg leading-tight capitalize">
                {ticket.issue_type?.replace("_", " ")} Issue
              </h2>
              <p className="text-slate-400 text-sm mt-0.5 line-clamp-2">{ticket.description}</p>
            </div>
            <button onClick={onClose} className="text-slate-500 hover:text-slate-300 transition-colors mt-1 shrink-0">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
        </div>

        {/* Contractor list */}
        <div className="px-6 py-5 max-h-[55vh] overflow-y-auto space-y-5">
          {relevant.length > 0 && (
            <div>
              <p className="text-xs uppercase tracking-widest mb-3 font-medium" style={{ color: tc.text }}>
                {ISSUE_ICONS[ticket.issue_type]} Matching Trade — {ticket.issue_type?.replace("_", " ")}
              </p>
              <div className="space-y-2">
                {relevant.map(c => (
                  <ContractorOption key={c._id} c={c} selected={selected} onSelect={setSelected} tc={tc} />
                ))}
              </div>
            </div>
          )}

          {others.length > 0 && (
            <div>
              <p className="text-xs uppercase tracking-widest mb-3 font-medium text-slate-500">Other Active Contractors</p>
              <div className="space-y-2">
                {others.map(c => (
                  <ContractorOption key={c._id} c={c} selected={selected} onSelect={setSelected}
                    tc={TRADE_COLORS[c.trade_type] || TRADE_COLORS.handyman} />
                ))}
              </div>
            </div>
          )}

          {contractors.filter(c => c.status === "active").length === 0 && (
            <div className="text-center py-8 text-slate-500">No active contractors available.</div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4" style={{ borderTop: "1px solid rgba(255,255,255,0.07)" }}>
          {error && (
            <p className="text-sm mb-3 px-3 py-2 rounded-lg" style={{ background: "rgba(239,68,68,0.1)", color: "#fca5a5", border: "1px solid rgba(239,68,68,0.3)" }}>
              {error}
            </p>
          )}
          <div className="flex gap-3">
            <button onClick={onClose} disabled={loading}
              className="flex-1 py-2.5 rounded-xl text-sm font-medium text-slate-300 transition-all"
              style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)" }}>
              Cancel
            </button>
            <button onClick={handleAssign} disabled={loading || !selected}
              className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              style={{ background: "linear-gradient(135deg,#C9A85C,#b8964a)", boxShadow: "0 0 24px rgba(201,168,92,0.3)" }}>
              {loading ? (
                <><svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg> Assigning...</>
              ) : "Confirm Assignment"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ContractorOption({ c, selected, onSelect, tc }) {
  const isSelected = selected === c._id;
  return (
    <button
      onClick={() => onSelect(c._id)}
      className="w-full text-left px-4 py-3 rounded-xl transition-all duration-150"
      style={{
        background: isSelected ? tc.bg : "rgba(255,255,255,0.04)",
        border: `1px solid ${isSelected ? tc.border : "rgba(255,255,255,0.08)"}`,
      }}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-sm font-bold"
            style={{ background: tc.bg, border: `1px solid ${tc.border}`, color: tc.text }}>
            {c.contact_name?.[0]?.toUpperCase() || "?"}
          </div>
          <div className="min-w-0">
            <p className="text-white text-sm font-medium truncate">{c.contact_name}</p>
            <p className="text-slate-400 text-xs truncate">{c.company_name}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Badge style={{ background: tc.bg, border: `1px solid ${tc.border}`, color: tc.text }}>
            {c.trade_type?.replace("_", " ")}
          </Badge>
          {isSelected && (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={tc.text} strokeWidth="2.5">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          )}
        </div>
      </div>
      {c.service_area && (
        <p className="text-slate-500 text-xs mt-1 ml-12">📍 {c.service_area}</p>
      )}
    </button>
  );
}

// ─── Ticket Card ─────────────────────────────────────────────────────────────
function TicketCard({ ticket, onAssign }) {
  const tc  = TRADE_COLORS[ticket.issue_type] || TRADE_COLORS.handyman;
  const pc  = PRIORITY_CONFIG[ticket.priority] || PRIORITY_CONFIG.normal;
  const assigned = ticket.assigned_contractor_id;
  const contractorName = assigned?.contact_name || assigned?.company_name;

  return (
    <div
      className="rounded-2xl p-5 transition-all duration-200 hover:translate-y-[-2px] group"
      style={{
        background: "rgba(15,25,35,0.9)",
        border: "1px solid rgba(255,255,255,0.07)",
        boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
      }}
    >
      {/* Top row */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-base">{ISSUE_ICONS[ticket.issue_type]}</span>
          <span className="text-xs font-mono font-medium" style={{ color: "#C9A85C" }}>
            {ticket.ticket_number}
          </span>
          <Badge style={{ background: pc.bg, border: `1px solid ${pc.border}`, color: pc.text }}>
            {pc.label}
          </Badge>
          <Badge style={{ background: tc.bg, border: `1px solid ${tc.border}`, color: tc.text }}>
            {ticket.issue_type?.replace("_", " ")}
          </Badge>
        </div>
        <span className="text-xs text-slate-500 shrink-0">{STATUS_LABELS[ticket.status] || ticket.status}</span>
      </div>

      {/* Description */}
      <p className="text-slate-300 text-sm mb-3 line-clamp-2 leading-relaxed">{ticket.description}</p>

      {/* Meta */}
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 mb-4">
        {(ticket.property_id?.property_name || ticket.property_id) && (
          <span>🏢 {ticket.property_id?.property_name || "Property"}</span>
        )}
        {(ticket.unit_id?.unit_number || ticket.unit_id) && (
          <span>🚪 Unit {ticket.unit_id?.unit_number || ""}</span>
        )}
        {ticket.createdAt && (
          <span>📅 {new Date(ticket.createdAt).toLocaleDateString()}</span>
        )}
      </div>

      {/* Assigned contractor strip */}
      <div
        className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl mb-3"
        style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}
      >
        {contractorName ? (
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold shrink-0"
              style={{ background: tc.bg, border: `1px solid ${tc.border}`, color: tc.text }}>
              {contractorName[0]?.toUpperCase()}
            </div>
            <span className="text-sm text-slate-300 truncate">{contractorName}</span>
            {assigned?.company_name && assigned?.contact_name && (
              <span className="text-xs text-slate-500 truncate hidden sm:block">· {assigned.company_name}</span>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2 text-slate-500 text-sm">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><circle cx="12" cy="16" r="0.5" fill="currentColor"/>
            </svg>
            Unassigned
          </div>
        )}
        <span className="text-xs text-slate-600 shrink-0">{contractorName ? "assigned" : "no contractor"}</span>
      </div>

      {/* Action */}
      <button
        onClick={() => onAssign(ticket)}
        className="w-full py-2 rounded-xl text-sm font-semibold transition-all duration-200"
        style={{
          background: contractorName ? "rgba(201,168,92,0.1)" : "linear-gradient(135deg,#C9A85C,#b8964a)",
          border: contractorName ? "1px solid rgba(201,168,92,0.3)" : "none",
          color: contractorName ? "#C9A85C" : "#fff",
          boxShadow: contractorName ? "none" : "0 0 20px rgba(201,168,92,0.25)",
        }}
      >
        {contractorName ? "Reassign Contractor" : "Assign Contractor"}
      </button>
    </div>
  );
}

// ─── Main Page ───────────────────────────────────────────────────────────────
export default function AdminAssignTickets() {
  const navigate = useNavigate();
  const token    = localStorage.getItem("token");

  const [tickets,     setTickets]     = useState([]);
  const [contractors, setContractors] = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState("");
  const [modal,       setModal]       = useState(null); // ticket being assigned

  // Filters
  const [search,        setSearch]        = useState("");
  const [filterStatus,  setFilterStatus]  = useState("all");
  const [filterPriority,setFilterPriority]= useState("all");
  const [filterTrade,   setFilterTrade]   = useState("all");
  const [filterAssigned,setFilterAssigned]= useState("all"); // all | assigned | unassigned

  const fetchData = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const [tRes, cRes] = await Promise.all([
        fetch(`${BASE_URL}/tickets`,     { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${BASE_URL}/contractors`, { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      if (!tRes.ok) throw new Error("Failed to fetch tickets");
      if (!cRes.ok) throw new Error("Failed to fetch contractors");
      const [tData, cData] = await Promise.all([tRes.json(), cRes.json()]);
      setTickets(Array.isArray(tData) ? tData : tData.tickets || []);
      setContractors(Array.isArray(cData) ? cData : cData.contractors || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { if (!token) { navigate("/admin"); return; } fetchData(); }, [fetchData, navigate, token]);

  const handleAssigned = (ticketId, contractorId, updatedTicket) => {
    setTickets(prev => prev.map(t => {
      if (t._id !== ticketId) return t;
      const contractor = contractors.find(c => c._id === contractorId);
      return updatedTicket?._id ? updatedTicket : { ...t, assigned_contractor_id: contractor || contractorId, status: "assigned" };
    }));
  };

  // Filtered + searched list
  const filtered = tickets.filter(t => {
    const term = search.toLowerCase();
    const matchSearch = !term || (
      t.ticket_number?.toLowerCase().includes(term) ||
      t.description?.toLowerCase().includes(term) ||
      t.issue_type?.toLowerCase().includes(term) ||
      t.assigned_contractor_id?.contact_name?.toLowerCase().includes(term) ||
      t.assigned_contractor_id?.company_name?.toLowerCase().includes(term)
    );
    const matchStatus   = filterStatus   === "all" || t.status === filterStatus;
    const matchPriority = filterPriority === "all" || t.priority === filterPriority;
    const matchTrade    = filterTrade    === "all" || t.issue_type === filterTrade;
    const matchAssigned = filterAssigned === "all" ||
      (filterAssigned === "assigned"   && t.assigned_contractor_id) ||
      (filterAssigned === "unassigned" && !t.assigned_contractor_id);
    return matchSearch && matchStatus && matchPriority && matchTrade && matchAssigned;
  });

  // Stats
  const stats = {
    total:      tickets.length,
    unassigned: tickets.filter(t => !t.assigned_contractor_id).length,
    emergency:  tickets.filter(t => t.priority === "emergency").length,
    assigned:   tickets.filter(t => t.assigned_contractor_id).length,
  };

  const inputStyle = {
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.1)",
    color: "#f1f5f9",
    outline: "none",
  };

  return (
<AdminLayout>
<div className="min-h-screen" style={{ background: "#080f18", color: "#f1f5f9", fontFamily: "'Outfit', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 6px; } ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 3px; }
        .line-clamp-2 { display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
        select option { background: #0f1923; }
        @keyframes fadeUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        .fade-up { animation: fadeUp .4s ease both; }
      `}</style>

      {/* Nav */}
      <div style={{ borderBottom: "1px solid rgba(255,255,255,0.07)", background: "rgba(8,15,24,0.95)", backdropFilter: "blur(12px)" }}
        className="sticky top-0 z-30 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate("/admin/dashboard")}
            className="flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors text-sm">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="15 18 9 12 15 6"/>
            </svg>
            Dashboard
          </button>
          <span className="text-slate-700">/</span>
          <span className="text-white font-semibold text-sm">Assign Tickets</span>
        </div>
        <button onClick={fetchData}
          className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors px-3 py-1.5 rounded-lg"
          style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
          </svg>
          Refresh
        </button>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">

        {/* Header */}
        <div className="mb-8 fade-up">
          <h1 className="text-2xl font-bold text-white mb-1">Contractor Assignment</h1>
          <p className="text-slate-400 text-sm">Review tickets and assign or reassign contractors.</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8 fade-up" style={{ animationDelay: "0.05s" }}>
          {[
            { label: "Total Tickets",  value: stats.total,      color: "#C9A85C", icon: "🎫" },
            { label: "Unassigned",     value: stats.unassigned,  color: "#f87171", icon: "⚠️" },
            { label: "Emergency",      value: stats.emergency,   color: "#fb923c", icon: "🚨" },
            { label: "Assigned",       value: stats.assigned,    color: "#4ade80", icon: "✅" },
          ].map(s => (
            <div key={s.label} className="rounded-2xl p-4"
              style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-slate-400 text-xs">{s.label}</span>
                <span className="text-base">{s.icon}</span>
              </div>
              <span className="text-2xl font-bold" style={{ color: s.color }}>{s.value}</span>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="rounded-2xl p-4 mb-6 fade-up" style={{ animationDelay: "0.1s", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
          <div className="flex flex-wrap gap-3">
            {/* Search */}
            <div className="relative flex-1 min-w-[200px]">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search tickets, contractors…"
                className="w-full pl-9 pr-4 py-2 rounded-xl text-sm"
                style={{ ...inputStyle, fontFamily: "inherit" }} />
            </div>

            {/* Selects */}
            {[
              { val: filterAssigned,  set: setFilterAssigned,  opts: [["all","All Assignment"],["unassigned","Unassigned"],["assigned","Assigned"]] },
              { val: filterPriority,  set: setFilterPriority,  opts: [["all","All Priority"],["emergency","Emergency"],["high","High"],["normal","Normal"]] },
              { val: filterTrade,     set: setFilterTrade,     opts: [["all","All Trades"],["plumbing","Plumbing"],["electrical","Electrical"],["hvac","HVAC"],["roofing","Roofing"],["locksmith","Locksmith"],["pest_control","Pest Control"],["handyman","Handyman"]] },
              { val: filterStatus,    set: setFilterStatus,    opts: [["all","All Status"],...Object.entries(STATUS_LABELS)] },
            ].map(({ val, set, opts }, i) => (
              <select key={i} value={val} onChange={e => set(e.target.value)}
                className="px-3 py-2 rounded-xl text-sm appearance-none cursor-pointer"
                style={{ ...inputStyle, fontFamily: "inherit", minWidth: 140 }}>
                {opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            ))}

            {/* Clear */}
            {(search || filterStatus !== "all" || filterPriority !== "all" || filterTrade !== "all" || filterAssigned !== "all") && (
              <button onClick={() => { setSearch(""); setFilterStatus("all"); setFilterPriority("all"); setFilterTrade("all"); setFilterAssigned("all"); }}
                className="px-3 py-2 rounded-xl text-sm text-slate-400 hover:text-white transition-colors"
                style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)" }}>
                Clear
              </button>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-2">Showing {filtered.length} of {tickets.length} tickets</p>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <svg className="animate-spin" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#C9A85C" strokeWidth="2">
              <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
            </svg>
            <p className="text-slate-400 text-sm">Loading tickets…</p>
          </div>
        ) : error ? (
          <div className="text-center py-20">
            <p className="text-red-400 mb-4">{error}</p>
            <button onClick={fetchData} className="px-4 py-2 rounded-xl text-sm text-white"
              style={{ background: "linear-gradient(135deg,#C9A85C,#b8964a)" }}>Retry</button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-slate-500">
            <p className="text-4xl mb-3">🎉</p>
            <p className="text-lg font-medium text-slate-400 mb-1">No tickets match your filters</p>
            <p className="text-sm">Try adjusting your search or filter criteria.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((ticket, i) => (
              <div key={ticket._id} className="fade-up" style={{ animationDelay: `${Math.min(i * 0.03, 0.3)}s` }}>
                <TicketCard ticket={ticket} onAssign={setModal} />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Assignment Modal */}
      {modal && (
        <AssignModal
          ticket={modal}
          contractors={contractors}
          token={token}
          onClose={() => setModal(null)}
          onAssigned={handleAssigned}
        />
      )}
    </div>
</AdminLayout>
  );
}