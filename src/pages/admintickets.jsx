import { useState, useEffect } from "react";
import AdminLayout from "../components/AdminLayout";
import { BASE_URL } from "../baseurl";

const GOLD     = "#C9A85C";
const BG_MAIN  = "#0a1224";
const BG_CARD  = "rgba(255,255,255,0.03)";
const BG_MODAL = "#0d1829";
const BORDER   = "rgba(255,255,255,0.07)";

const goldBtn = {
  background: "linear-gradient(135deg, #C9A85C, #b8964a)",
  boxShadow: "0 0 20px rgba(201,168,92,0.3)",
};

// ── Icons ─────────────────────────────────────────────────────────
const Ico = ({ d, size = 16, sw = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
    {Array.isArray(d) ? d.map((p, i) => <path key={i} d={p} />) : <path d={d} />}
  </svg>
);
const SearchIcon  = () => <Ico size={14} d="M11 17a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM21 21l-4.35-4.35" />;
const EditIcon    = () => <Ico size={13} d={["M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7","M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"]} />;
const PlusIcon    = () => <Ico size={14} d={["M12 5v14","M5 12h14"]} />;
const XIcon       = () => <Ico size={14} d="M18 6L6 18M6 6l12 12" />;
const NoteIcon    = () => <Ico size={13} d={["M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z","M14 2v6h6","M16 13H8","M16 17H8","M10 9H8"]} />;
const AlertIcon   = () => <Ico size={13} d={["M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z","M12 9v4","M12 17h.01"]} />;

// ── Style maps ────────────────────────────────────────────────────
const priorityStyles = {
  emergency: "bg-red-500/10 text-red-400 border-red-500/20",
  high:      "bg-amber-500/10 text-amber-400 border-amber-500/20",
  normal:    "bg-[rgba(201,168,92,0.1)] text-[#C9A85C] border-[rgba(201,168,92,0.2)]",
};
const statusStyles = {
  submitted:            "bg-slate-500/10 text-slate-400",
  under_review:         "bg-yellow-500/10 text-yellow-400",
  assigned:             "bg-purple-500/10 text-purple-400",
  contractor_notified:  "bg-[rgba(201,168,92,0.1)] text-[#C9A85C]",
  accepted:             "bg-cyan-500/10 text-cyan-400",
  scheduled:            "bg-indigo-500/10 text-indigo-400",
  in_progress:          "bg-amber-500/10 text-amber-400",
  waiting_on_parts:     "bg-orange-500/10 text-orange-400",
  waiting_on_approval:  "bg-pink-500/10 text-pink-400",
  completed:            "bg-emerald-500/10 text-emerald-400",
  closed:               "bg-slate-500/10 text-slate-500",
  rejected:             "bg-red-500/10 text-red-400",
  cancelled:            "bg-slate-500/10 text-slate-400",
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

// ── Helpers ───────────────────────────────────────────────────────
const fmt   = s => s?.replace(/_/g, " ") || "—";
const cap   = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : "—";
const fmtCap = s => fmt(s).replace(/\b\w/g, c => c.toUpperCase());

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
      {options.map(o => <option key={o.value} value={o.value} style={{ background: BG_MAIN }}>{o.label}</option>)}
    </select>
  );
}

// ── Ticket Drawer ─────────────────────────────────────────────────
function TicketDrawer({ ticket, onClose, onStatusUpdated }) {
  const [status,  setStatus]  = useState(ticket.status || "submitted");
  const [note,    setNote]    = useState("");
  const [notes,   setNotes]   = useState([]);
  const [saving,  setSaving]  = useState(false);
  const [addingNote, setAddingNote] = useState(false);

  // Populated fields
  const tenant     = ticket.tenant_id     || {};
  const tenantUser = tenant.user_id       || {};
  const property   = ticket.property_id   || {};
  const unit       = ticket.unit_id       || {};
  const contractor = ticket.assigned_contractor_id || {};

  // Load existing notes on open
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
      const updated = await res.json();
      onStatusUpdated(updated);
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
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
        body:    JSON.stringify({
          ticket_id:  ticket._id,
          user_id:    stored._id,
          note:       note.trim(),
          visibility: "internal",
        }),
      });
      if (!res.ok) throw new Error("Failed to add note");
      const saved = await res.json();
      setNotes(prev => [saved, ...prev]);
      setNote("");
    } catch (err) {
      alert(err.message);
    } finally {
      setAddingNote(false);
    }
  };

  const selectStyle = {
    background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
    fontFamily: "'Outfit',sans-serif",
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
    backgroundRepeat: "no-repeat", backgroundPosition: "right 12px center", paddingRight: 32,
  };

  return (
    <div className="flex-shrink-0 flex flex-col min-h-screen"
      style={{ width: 380, background: BG_MODAL, borderLeft: `1px solid ${BORDER}` }}>

      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4"
        style={{ borderBottom: `1px solid ${BORDER}` }}>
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
        {/* Priority + Status badges */}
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
              <div className="text-[11px] text-slate-500">
                Unit {unit.unit_number || "—"} · {property.property_name || "—"}
              </div>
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

        {/* Internal Notes */}
        <div>
          <div className="text-[10px] text-slate-600 uppercase tracking-wider mb-2">Internal Notes</div>
          {notes.length > 0 && (
            <div className="space-y-2 mb-2">
              {notes.map((n, i) => (
                <div key={n._id || i} className="rounded-lg px-3 py-2"
                  style={{ background: BG_CARD, border: `1px solid ${BORDER}` }}>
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

        {/* Actions */}
        <div className="flex gap-2 pt-2" style={{ borderTop: `1px solid ${BORDER}` }}>
          <button onClick={() => { setStatus("closed"); handleStatusUpdate(); }}
            className="flex-1 py-2 rounded-lg text-xs font-semibold transition-colors bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20">
            Close Ticket
          </button>
          <button onClick={() => { setStatus("cancelled"); handleStatusUpdate(); }}
            className="flex-1 py-2 rounded-lg text-xs font-semibold transition-colors bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20">
            Cancel Ticket
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────
export default function AdminTickets() {
  const [tickets,  setTickets]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState("");
  const [selected, setSelected] = useState(null);

  // Filter state
  const [search,            setSearch]            = useState("");
  const [filterStatus,      setFilterStatus]      = useState("all");
  const [filterPriority,    setFilterPriority]    = useState("all");

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");
        const res   = await fetch(`${BASE_URL}/tickets`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Failed to load tickets");
     
        setTickets(await res.json());
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleStatusUpdated = (updated) => {
    setTickets(prev => prev.map(t => t._id === updated._id ? updated : t));
    if (selected?._id === updated._id) setSelected(updated);
  };

  // Build filter options dynamically from real data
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

  const filtered = tickets.filter(t => {
    const tenantName = t.tenant_id?.user_id?.name || "";
    const propName   = t.property_id?.property_name || "";
    const unitNum    = t.unit_id?.unit_number || "";
    const q = search.toLowerCase();
    const matchSearch = !q
      || tenantName.toLowerCase().includes(q)
      || (t.ticket_number || "").toLowerCase().includes(q)
      || (t.description   || "").toLowerCase().includes(q)
      || unitNum.includes(q)
      || propName.toLowerCase().includes(q);
    return matchSearch
      && (filterStatus   === "all" || t.status   === filterStatus)
      && (filterPriority === "all" || t.priority === filterPriority);
  });

  const openCount = tickets.filter(t => !["completed","closed","rejected","cancelled"].includes(t.status)).length;

  return (
    <AdminLayout openCount={openCount}>
      <main className="flex-1 p-6 overflow-y-auto">

        {/* Page header */}
        <div className="flex items-start justify-between mb-5">
          <div>
            <h1 className="text-xl font-bold text-slate-100">All Tickets</h1>
            <p className="text-[13px] text-slate-500 mt-0.5">
              {loading ? "Loading…" : `${filtered.length} result${filtered.length !== 1 ? "s" : ""}`}
            </p>
          </div>
       
        </div>

        {/* Filters */}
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

        {/* Error */}
        {error && (
          <div className="rounded-xl p-4 mb-4 text-sm text-red-400"
            style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
            {error}
          </div>
        )}

        {/* Loading skeleton */}
        {loading && (
          <div className="rounded-xl overflow-hidden animate-pulse" style={{ background: BG_CARD, border: `1px solid ${BORDER}` }}>
            {[...Array(6)].map((_, i) => (
              <div key={i} className="flex items-center gap-4 px-4 py-3" style={{ borderBottom: "1px solid rgba(255,255,255,0.03)" }}>
                <div className="h-3 rounded w-20" style={{ background: "rgba(201,168,92,0.1)" }} />
                <div className="h-3 rounded w-28" style={{ background: "rgba(255,255,255,0.05)" }} />
                <div className="h-3 rounded flex-1" style={{ background: "rgba(255,255,255,0.04)" }} />
                <div className="h-3 rounded w-16" style={{ background: "rgba(255,255,255,0.04)" }} />
                <div className="h-3 rounded w-20" style={{ background: "rgba(255,255,255,0.04)" }} />
              </div>
            ))}
          </div>
        )}

        {/* Table */}
        {!loading && (
          <div className="rounded-xl overflow-hidden" style={{ background: BG_CARD, border: `1px solid ${BORDER}` }}>
            <table className="w-full">
              <thead>
                <tr style={{ borderBottom: `1px solid ${BORDER}` }}>
                  {["Ticket","Tenant","Property / Unit","Issue","Priority","Status","Contractor",""].map((h, i) => (
                    <th key={i} className="text-left px-4 py-3 text-[10px] text-slate-600 uppercase tracking-wider font-semibold whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(t => {
                  const tenantUser = t.tenant_id?.user_id  || {};
                  const property   = t.property_id         || {};
                  const unit       = t.unit_id             || {};
                  const contractor = t.assigned_contractor_id || {};
                  const isSelected = selected?._id === t._id;

                  return (
                    <tr key={t._id} onClick={() => setSelected(t)}
                      className={`cursor-pointer transition-colors border-l-2 ${borderPriority[t.priority] || "border-l-slate-700"}`}
                      style={{
                        borderBottom: "1px solid rgba(255,255,255,0.035)",
                        background: isSelected ? "rgba(201,168,92,0.04)" : "transparent",
                      }}
                      onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = "rgba(255,255,255,0.02)"; }}
                      onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = "transparent"; }}>

                      <td className="px-4 py-3 text-xs font-bold whitespace-nowrap" style={{ color: GOLD }}>
                        {t.ticket_number || "—"}
                      </td>
                      <td className="px-4 py-3 text-xs font-medium text-slate-300 whitespace-nowrap">
                        {tenantUser.name || "—"}
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-xs text-slate-400">{property.property_name || "—"}</div>
                        <div className="text-[10px] text-slate-600">Unit {unit.unit_number || "—"}</div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-400 max-w-[140px]">
                        <div className="truncate">{t.description || "—"}</div>
                        <div className="text-[10px] text-slate-600 capitalize">{fmt(t.issue_type)}</div>
                      </td>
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
                      <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                        {contractor.company_name || <span className="text-slate-700">Unassigned</span>}
                      </td>
                      <td className="px-4 py-3 text-slate-600 hover:text-slate-400 transition-colors">
                        <EditIcon />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {!loading && filtered.length === 0 && (
              <div className="text-center py-12 text-slate-600">
                <div className="text-3xl mb-3">🔍</div>
                <p className="text-sm">No tickets match your filters</p>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Drawer */}
      {selected && (
        <TicketDrawer
          ticket={selected}
          onClose={() => setSelected(null)}
          onStatusUpdated={handleStatusUpdated}
        />
      )}
    </AdminLayout>
  );
}