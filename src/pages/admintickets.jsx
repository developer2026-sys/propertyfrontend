import { useState, useEffect } from "react";
import AdminLayout from "../components/AdminLayout";
import { BASE_URL } from "../baseurl";

// ── Colour tokens — identical to AdminDashboard ───────────────────
const BLUE      = "#4a90d9";
const NAVY      = "#1a3a6b";
const BG_CARD   = "#fff";
const BG_MODAL  = "#fff";
const BORDER    = "#e2e8f0";
const TEXT_MAIN = "#1a2236";
const TEXT_DIM  = "#94a3b8";
const TEXT_MID  = "#64748b";

// ── Helpers ───────────────────────────────────────────────────────
const fmt    = s => s?.replace(/_/g, " ") || "—";
const fmtCap = s => fmt(s).replace(/\b\w/g, c => c.toUpperCase());

// ── Icon helper — identical to AdminDashboard ─────────────────────
const Ico = ({ d, size = 16, sw = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
    {Array.isArray(d) ? d.map((p, i) => <path key={i} d={p} />) : <path d={d} />}
  </svg>
);

const SearchIcon   = () => <Ico size={14} d="M11 17a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM21 21l-4.35-4.35" />;
const EditIcon     = () => <Ico size={13} d={["M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7","M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"]} />;
const NoteIcon     = () => <Ico size={13} d={["M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z","M14 2v6h6","M16 13H8","M16 17H8","M10 9H8"]} />;
const XIcon        = () => <Ico size={13} d="M18 6L6 18M6 6l12 12" />;
const AlertIcon    = () => <Ico size={14} d={["M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z","M12 9v4","M12 17h.01"]} />;
const ChevronDown  = () => <Ico size={13} d="M6 9l6 6 6-6" />;
const FilterIcon   = () => <Ico size={14} d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z" />;
const TicketIcon   = () => <Ico size={14} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 0 0-2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3a2 2 0 0 0 0-4V7a2 2 0 0 0-2-2H5z" />;

// ── Status / Priority lists ───────────────────────────────────────
const ALL_STATUSES = [
  "submitted","under_review","assigned","contractor_notified","accepted",
  "scheduled","in_progress","waiting_on_parts","waiting_on_approval",
  "completed","closed","rejected","cancelled",
];

// ── Badge style maps — identical to AdminDashboard ────────────────
const priorityStyles = {
  emergency: { bg: "rgba(220,38,38,0.08)",  text: "#dc2626", border: "rgba(220,38,38,0.22)"  },
  high:      { bg: "rgba(245,158,11,0.08)", text: "#d97706", border: "rgba(245,158,11,0.22)" },
  normal:    { bg: "rgba(74,144,217,0.08)", text: "#2563eb", border: "rgba(74,144,217,0.22)" },
};
const statusStyles = {
  submitted:           { bg: "rgba(100,116,139,0.08)", text: "#64748b" },
  under_review:        { bg: "rgba(234,179,8,0.08)",   text: "#ca8a04" },
  assigned:            { bg: "rgba(168,85,247,0.08)",  text: "#7c3aed" },
  contractor_notified: { bg: "rgba(74,144,217,0.08)",  text: "#2563eb" },
  accepted:            { bg: "rgba(6,182,212,0.08)",   text: "#0891b2" },
  scheduled:           { bg: "rgba(99,102,241,0.08)",  text: "#4f46e5" },
  in_progress:         { bg: "rgba(245,158,11,0.08)",  text: "#d97706" },
  waiting_on_parts:    { bg: "rgba(249,115,22,0.08)",  text: "#c2410c" },
  waiting_on_approval: { bg: "rgba(236,72,153,0.08)",  text: "#be185d" },
  completed:           { bg: "rgba(16,185,129,0.08)",  text: "#059669" },
  closed:              { bg: "rgba(100,116,139,0.08)", text: "#94a3b8" },
  rejected:            { bg: "rgba(220,38,38,0.08)",   text: "#dc2626" },
  cancelled:           { bg: "rgba(100,116,139,0.08)", text: "#94a3b8" },
};

const accentColor = p => ({ emergency: "#dc2626", high: "#d97706", normal: BLUE }[p] || BLUE);

// ── Badges ────────────────────────────────────────────────────────
function PriorityBadge({ priority }) {
  const s = priorityStyles[priority] || priorityStyles.normal;
  return (
    <span style={{ fontSize: 10, fontWeight: 600, padding: "2px 8px", borderRadius: 99,
      background: s.bg, color: s.text, border: `1px solid ${s.border}` }}>
      {fmtCap(priority)}
    </span>
  );
}

function StatusBadge({ status }) {
  const s = statusStyles[status] || statusStyles.submitted;
  return (
    <span style={{ fontSize: 10, fontWeight: 600, padding: "2px 8px", borderRadius: 99,
      background: s.bg, color: s.text }}>
      {fmtCap(status)}
    </span>
  );
}

// ── Shared input focus helpers — identical to AdminDashboard ──────
const onFocus = e => {
  e.target.style.borderColor = BLUE;
  e.target.style.boxShadow   = "0 0 0 3px rgba(74,144,217,0.12)";
  e.target.style.background  = "#fff";
};
const onBlur = e => {
  e.target.style.borderColor = BORDER;
  e.target.style.boxShadow   = "none";
  e.target.style.background  = "#f8f9fb";
};

// ── Select — identical to AdminDashboard ─────────────────────────
function Select({ value, onChange, options }) {
  return (
    <select value={value} onChange={e => onChange(e.target.value)}
      style={{
        background: "#f8f9fb", border: `1.5px solid ${BORDER}`, borderRadius: 10,
        padding: "7px 28px 7px 12px", fontSize: 12, color: TEXT_MAIN,
        outline: "none", cursor: "pointer", fontFamily: "'Outfit',sans-serif",
        appearance: "none",
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
        backgroundRepeat: "no-repeat", backgroundPosition: "right 10px center",
        transition: "border-color .2s, box-shadow .2s",
      }}
      onFocus={onFocus} onBlur={onBlur}>
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

// ── TicketDrawer — pulled directly from AdminDashboard ────────────
function TicketDrawer({ ticket, onClose, onStatusUpdated }) {
  const [status,     setStatus]     = useState(ticket.status || "submitted");
  const [note,       setNote]       = useState("");
  const [notes,      setNotes]      = useState([]);
  const [saving,     setSaving]     = useState(false);
  const [addingNote, setAddingNote] = useState(false);

  const tenantUser = ticket.tenant_id?.user_id     || {};
  const property   = ticket.property_id            || {};
  const unit       = ticket.unit_id                || {};
  const contractor = ticket.assigned_contractor_id || {};
  const accent     = accentColor(ticket.priority);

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
      const newNote = await res.json();
      setNotes(prev => [newNote, ...prev]);
      setNote("");
    } catch (err) { alert(err.message); }
    finally { setAddingNote(false); }
  };

  return (
    <div style={{
      width: 380, flexShrink: 0, display: "flex", flexDirection: "column", minHeight: "100%",
      background: "#fff", borderLeft: `3px solid ${accent}`,
      boxShadow: "-4px 0 24px rgba(26,58,107,0.08)",
    }}>
      {/* Drawer header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "16px 20px", borderBottom: `1.5px solid ${BORDER}` }}>
        <div>
          <span style={{ fontSize: 13, fontWeight: 700, color: BLUE }}>{ticket.ticket_number || "—"}</span>
          <div style={{ fontSize: 10, color: TEXT_DIM, marginTop: 2, textTransform: "uppercase", letterSpacing: "0.08em" }}>
            Ticket Detail
          </div>
        </div>
        <button onClick={onClose} style={{
          width: 28, height: 28, borderRadius: 8,
          display: "flex", alignItems: "center", justifyContent: "center",
          background: "#f8f9fb", border: `1.5px solid ${BORDER}`,
          color: TEXT_DIM, cursor: "pointer", transition: "all .15s",
        }}
          onMouseEnter={e => { e.currentTarget.style.color = TEXT_MAIN; e.currentTarget.style.borderColor = "#cbd5e1"; }}
          onMouseLeave={e => { e.currentTarget.style.color = TEXT_DIM;  e.currentTarget.style.borderColor = BORDER; }}>
          <XIcon />
        </button>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: 20, display: "flex", flexDirection: "column", gap: 20 }}>
        {/* Title / badges */}
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
            <PriorityBadge priority={ticket.priority} />
            <StatusBadge   status={ticket.status} />
          </div>
          <div style={{ fontSize: 14, fontWeight: 600, color: TEXT_MAIN, marginBottom: 4 }}>
            {ticket.description || "—"}
          </div>
          <div style={{ fontSize: 11, color: TEXT_DIM }}>
            {fmtCap(ticket.issue_type)} · {ticket.ticket_number}
          </div>
        </div>

        {/* Tenant info */}
        <div style={{ background: "#f8f9fb", border: `1.5px solid ${BORDER}`, borderRadius: 12, padding: "12px 14px" }}>
          <div style={{ fontSize: 10, color: TEXT_DIM, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 10 }}>Tenant</div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: "50%", flexShrink: 0, display: "flex", alignItems: "center",
              justifyContent: "center", fontSize: 10, fontWeight: 700, background: "rgba(74,144,217,0.12)", color: BLUE }}>
              {tenantUser.name?.split(" ").map(n => n[0]).join("") || "T"}
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 500, color: TEXT_MAIN }}>{tenantUser.name || "—"}</div>
              <div style={{ fontSize: 11, color: TEXT_DIM }}>Unit {unit.unit_number || "—"} · {property.property_name || "—"}</div>
            </div>
          </div>
        </div>

        {/* Contractor info — only when assigned */}
        {contractor._id && (
          <div style={{ background: "#f8f9fb", border: `1.5px solid ${BORDER}`, borderRadius: 12, padding: "12px 14px" }}>
            <div style={{ fontSize: 10, color: TEXT_DIM, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 10 }}>Assigned Contractor</div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 32, height: 32, borderRadius: "50%", flexShrink: 0, display: "flex", alignItems: "center",
                justifyContent: "center", fontSize: 10, fontWeight: 700,
                background: "linear-gradient(135deg,#1a3a6b,#2d5a9e)", color: "#fff" }}>
                {contractor.company_name?.split(" ").map(w => w[0]).join("").slice(0, 2) || "C"}
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 500, color: TEXT_MAIN }}>{contractor.company_name || "—"}</div>
                <div style={{ fontSize: 11, color: TEXT_DIM, textTransform: "capitalize" }}>{fmt(contractor.trade_type)}</div>
              </div>
            </div>
          </div>
        )}

        {/* Status update */}
        <div>
          <div style={{ fontSize: 10, color: TEXT_DIM, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8 }}>Update Status</div>
          <select value={status} onChange={e => setStatus(e.target.value)}
            style={{
              width: "100%", padding: "9px 32px 9px 12px", borderRadius: 10, marginBottom: 10,
              background: "#f8f9fb", border: `1.5px solid ${BORDER}`, color: TEXT_MAIN,
              fontSize: 13, outline: "none", fontFamily: "'Outfit',sans-serif", cursor: "pointer",
              appearance: "none",
              backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
              backgroundRepeat: "no-repeat", backgroundPosition: "right 12px center",
              transition: "border-color .2s, box-shadow .2s",
            }}
            onFocus={onFocus} onBlur={onBlur}>
            {ALL_STATUSES.map(s => <option key={s} value={s}>{fmtCap(s)}</option>)}
          </select>
          <button onClick={handleStatusUpdate} disabled={saving} style={{
            width: "100%", padding: "9px 0", borderRadius: 10, fontSize: 12, fontWeight: 600,
            cursor: saving ? "not-allowed" : "pointer",
            background: saving ? "#f1f5f9" : "rgba(74,144,217,0.08)",
            color: saving ? TEXT_DIM : NAVY,
            border: `1.5px solid ${saving ? BORDER : "rgba(74,144,217,0.25)"}`,
            opacity: saving ? 0.7 : 1, transition: "all .15s",
          }}
            onMouseEnter={e => { if (!saving) e.currentTarget.style.background = "rgba(74,144,217,0.14)"; }}
            onMouseLeave={e => { if (!saving) e.currentTarget.style.background = "rgba(74,144,217,0.08)"; }}>
            {saving ? "Updating…" : "Apply Status Update"}
          </button>
        </div>

        {/* Internal notes */}
        <div>
          <div style={{ fontSize: 10, color: TEXT_DIM, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8 }}>Internal Notes</div>
          {notes.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 10 }}>
              {notes.map((n, i) => (
                <div key={n._id || i} style={{ background: "#f8f9fb", border: `1.5px solid ${BORDER}`, borderRadius: 10, padding: "10px 12px" }}>
                  <div style={{ fontSize: 12, color: TEXT_MID, lineHeight: 1.5 }}>{n.note}</div>
                  <div style={{ fontSize: 10, color: TEXT_DIM, marginTop: 5 }}>
                    {n.user_id?.name || "Admin"} · {new Date(n.createdAt).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}
          <textarea value={note} onChange={e => setNote(e.target.value)} rows={3}
            placeholder="Add an internal note…"
            style={{
              width: "100%", padding: "9px 12px", borderRadius: 10, marginBottom: 8,
              background: "#f8f9fb", border: `1.5px solid ${BORDER}`, color: TEXT_MAIN,
              fontSize: 12, outline: "none", resize: "none", fontFamily: "'Outfit',sans-serif",
              transition: "border-color .2s, box-shadow .2s, background .2s", boxSizing: "border-box",
            }}
            onFocus={onFocus} onBlur={onBlur}
          />
          <button onClick={handleAddNote} disabled={addingNote} style={{
            display: "flex", alignItems: "center", gap: 6, padding: "7px 14px", borderRadius: 10, fontSize: 12,
            background: "#f8f9fb", border: `1.5px solid ${BORDER}`,
            color: addingNote ? TEXT_DIM : TEXT_MID, cursor: "pointer", transition: "all .15s",
          }}
            onMouseEnter={e => { e.currentTarget.style.color = NAVY; e.currentTarget.style.borderColor = "rgba(74,144,217,0.3)"; e.currentTarget.style.background = "rgba(74,144,217,0.07)"; }}
            onMouseLeave={e => { e.currentTarget.style.color = TEXT_MID; e.currentTarget.style.borderColor = BORDER; e.currentTarget.style.background = "#f8f9fb"; }}>
            <NoteIcon /> {addingNote ? "Adding…" : "Add Note"}
          </button>
        </div>

        {/* Quick actions */}
        <div style={{ display: "flex", gap: 8, paddingTop: 16, borderTop: `1.5px solid ${BORDER}` }}>
          <button onClick={() => { setStatus("closed"); handleStatusUpdate(); }} style={{
            flex: 1, padding: "9px 0", borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: "pointer",
            background: "rgba(16,185,129,0.07)", border: "1px solid rgba(16,185,129,0.2)", color: "#059669",
            transition: "background .15s",
          }}
            onMouseEnter={e => e.currentTarget.style.background = "rgba(16,185,129,0.13)"}
            onMouseLeave={e => e.currentTarget.style.background = "rgba(16,185,129,0.07)"}>
            Close Ticket
          </button>
          <button onClick={() => { setStatus("cancelled"); handleStatusUpdate(); }} style={{
            flex: 1, padding: "9px 0", borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: "pointer",
            background: "rgba(220,38,38,0.06)", border: "1px solid rgba(220,38,38,0.18)", color: "#dc2626",
            transition: "background .15s",
          }}
            onMouseEnter={e => e.currentTarget.style.background = "rgba(220,38,38,0.12)"}
            onMouseLeave={e => e.currentTarget.style.background = "rgba(220,38,38,0.06)"}>
            Cancel Ticket
          </button>
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════
export default function AdminTickets() {
  const [tickets,        setTickets]        = useState([]);
  const [loading,        setLoading]        = useState(true);
  const [error,          setError]          = useState("");
  const [search,         setSearch]         = useState("");
  const [filterStatus,   setFilterStatus]   = useState("all");
  const [filterPriority, setFilterPriority] = useState("all");
  const [selectedTicket, setSelectedTicket] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");
        const res   = await fetch(`${BASE_URL}/tickets`, { headers: { Authorization: `Bearer ${token}` } });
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
    if (selectedTicket?._id === updated._id) setSelectedTicket(updated);
  };

  const open      = tickets.filter(t => !["completed","closed","rejected","cancelled"].includes(t.status));
  const emergency = tickets.filter(t => t.priority === "emergency");
  const completed = tickets.filter(t => t.status === "completed");

  const filtered = tickets.filter(t => {
    const q = search.toLowerCase();
    const matchSearch = !q
      || (t.tenant_id?.user_id?.name || "").toLowerCase().includes(q)
      || (t.ticket_number || "").toLowerCase().includes(q)
      || (t.description || "").toLowerCase().includes(q)
      || String(t.unit_id?.unit_number || "").includes(q)
      || (t.property_id?.property_name || "").toLowerCase().includes(q);
    return matchSearch
      && (filterStatus   === "all" || t.status   === filterStatus)
      && (filterPriority === "all" || t.priority === filterPriority);
  });

  const statusOptions   = [{ value: "all", label: "All Statuses"   }, ...ALL_STATUSES.map(s => ({ value: s, label: fmtCap(s) }))];
  const priorityOptions = [
    { value: "all",       label: "All Priorities" },
    { value: "emergency", label: "Emergency"       },
    { value: "high",      label: "High"            },
    { value: "normal",    label: "Normal"          },
  ];

  // ── TicketRow — identical structure to AdminDashboard ────────────
  const TicketRow = ({ t, rowIdx = 0 }) => {
    const tenantUser = t.tenant_id?.user_id     || {};
    const property   = t.property_id            || {};
    const unit       = t.unit_id                || {};
    const contractor = t.assigned_contractor_id || {};
    const isSelected = selectedTicket?._id === t._id;

    return (
      <tr onClick={() => setSelectedTicket(t)} style={{
        cursor: "pointer",
        borderLeft: `3px solid ${accentColor(t.priority)}`,
        borderBottom: `1px solid ${BORDER}`,
        background: isSelected ? "rgba(74,144,217,0.05)" : rowIdx % 2 === 0 ? "#fff" : "#fafbfc",
        transition: "background .15s",
      }}
        onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = "rgba(74,144,217,0.04)"; }}
        onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = rowIdx % 2 === 0 ? "#fff" : "#fafbfc"; }}>
        <td style={{ padding: "11px 14px", fontSize: 12, fontWeight: 700, color: BLUE, whiteSpace: "nowrap" }}>
          {t.ticket_number || "—"}
        </td>
        <td style={{ padding: "11px 14px" }}>
          <div style={{ fontSize: 12, fontWeight: 500, color: TEXT_MAIN }}>{tenantUser.name || "—"}</div>
          <div style={{ fontSize: 10, color: TEXT_DIM }}>Unit {unit.unit_number || "—"} · {property.property_name || "—"}</div>
        </td>
        <td style={{ padding: "11px 14px", fontSize: 12, color: TEXT_MID, maxWidth: 160,
          overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {t.description || "—"}
        </td>
        <td style={{ padding: "11px 14px" }}><PriorityBadge priority={t.priority} /></td>
        <td style={{ padding: "11px 14px" }}><StatusBadge   status={t.status}   /></td>
        <td style={{ padding: "11px 14px", fontSize: 12, color: TEXT_DIM, whiteSpace: "nowrap" }}>
          {contractor.company_name || <span style={{ color: "#cbd5e1" }}>Unassigned</span>}
        </td>
        <td style={{ padding: "11px 14px", color: TEXT_DIM }}><EditIcon /></td>
      </tr>
    );
  };

  return (
    <AdminLayout>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Playfair+Display:wght@600;700&display=swap');
        * { font-family: 'Outfit', sans-serif; }
        select option { background: #fff; color: #1a2236; }
        @keyframes shimmer { 0%{opacity:.4} 50%{opacity:.7} 100%{opacity:.4} }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: #f1f5f9; }
        ::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 2px; }
      `}</style>

      {/* Main + Drawer wrapper */}
      <div style={{ display: "flex", flex: 1, overflow: "hidden", minHeight: "100vh" }}>
        <main style={{ flex: 1, padding: "24px 28px", overflowY: "auto", background: "#f8f9fb" }}>

          {/* ── Page header ── */}
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 }}>
            <div>
              <h1 style={{ fontSize: 20, fontWeight: 700, color: TEXT_MAIN, margin: 0 }}>All Tickets</h1>
              <p style={{ fontSize: 13, color: TEXT_DIM, marginTop: 4 }}>
                {loading ? "Loading…" : `${filtered.length} result${filtered.length !== 1 ? "s" : ""}`}
              </p>
            </div>

            {/* Summary pills — quick glance stats matching dashboard cards */}
            {!loading && (
              <div style={{ display: "flex", gap: 8 }}>
                {[
                  { label: "Open",      val: open.length,      bg: "rgba(74,144,217,0.08)",  color: BLUE       },
                  { label: "Emergency", val: emergency.length, bg: "rgba(220,38,38,0.08)",  color: "#dc2626"  },
                  { label: "Done",      val: completed.length, bg: "rgba(16,185,129,0.08)", color: "#059669"  },
                ].map((s, i) => (
                  <div key={i} style={{
                    display: "flex", alignItems: "center", gap: 6, padding: "6px 12px",
                    borderRadius: 10, background: s.bg, border: `1px solid ${s.bg.replace("0.08","0.2")}`,
                  }}>
                    <span style={{ fontSize: 14, fontWeight: 700, color: s.color }}>{s.val}</span>
                    <span style={{ fontSize: 11, color: TEXT_MID }}>{s.label}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ── Emergency banner — same as AdminDashboard ── */}
          {!loading && emergency.length > 0 && (
            <div style={{ borderRadius: 12, padding: "14px 16px", marginBottom: 20, display: "flex",
              alignItems: "center", gap: 12, background: "rgba(220,38,38,0.06)", border: "1px solid rgba(220,38,38,0.18)" }}>
              <div style={{ width: 32, height: 32, borderRadius: 9, flexShrink: 0, display: "flex", alignItems: "center",
                justifyContent: "center", background: "rgba(220,38,38,0.10)", color: "#dc2626" }}>
                <AlertIcon />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#dc2626" }}>
                  {emergency.length} Emergency Ticket{emergency.length > 1 ? "s" : ""} Active
                </div>
                <div style={{ fontSize: 11, color: TEXT_MID, marginTop: 3 }}>
                  {emergency.slice(0, 3).map(e => `${e.ticket_number} · ${e.description?.slice(0, 30)}`).join(" — ")}
                </div>
              </div>
              <button onClick={() => setFilterPriority("emergency")} style={{
                padding: "6px 12px", borderRadius: 9, fontSize: 12, fontWeight: 600, cursor: "pointer",
                background: "rgba(220,38,38,0.08)", border: "1px solid rgba(220,38,38,0.2)", color: "#dc2626",
                transition: "background .15s",
              }}
                onMouseEnter={e => e.currentTarget.style.background = "rgba(220,38,38,0.14)"}
                onMouseLeave={e => e.currentTarget.style.background = "rgba(220,38,38,0.08)"}>
                Filter →
              </button>
            </div>
          )}

          {/* ── Search + filter bar — identical to AdminDashboard ── */}
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20, flexWrap: "wrap" }}>
            <div style={{ position: "relative", flex: "1 1 200px", maxWidth: 340 }}>
              <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)",
                color: TEXT_DIM, pointerEvents: "none" }}><SearchIcon /></span>
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search tickets, tenants, units…"
                style={{
                  width: "100%", paddingLeft: 36, paddingRight: 12, paddingTop: 8, paddingBottom: 8,
                  background: "#f8f9fb", border: `1.5px solid ${BORDER}`, borderRadius: 10,
                  fontSize: 12, color: TEXT_MAIN, outline: "none", fontFamily: "'Outfit',sans-serif",
                  transition: "border-color .2s, box-shadow .2s, background .2s", boxSizing: "border-box",
                }}
                onFocus={onFocus} onBlur={onBlur}
              />
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, color: TEXT_DIM }}>
              <FilterIcon />
            </div>
            <Select value={filterPriority} onChange={setFilterPriority} options={priorityOptions} />
            <Select value={filterStatus}   onChange={setFilterStatus}   options={statusOptions}   />
            {(filterStatus !== "all" || filterPriority !== "all" || search) && (
              <button onClick={() => { setSearch(""); setFilterStatus("all"); setFilterPriority("all"); }} style={{
                padding: "7px 12px", borderRadius: 10, fontSize: 12, cursor: "pointer",
                background: "#f8f9fb", border: `1.5px solid ${BORDER}`, color: TEXT_MID,
                transition: "all .15s", display: "flex", alignItems: "center", gap: 5,
              }}
                onMouseEnter={e => { e.currentTarget.style.color = TEXT_MAIN; e.currentTarget.style.borderColor = "#cbd5e1"; }}
                onMouseLeave={e => { e.currentTarget.style.color = TEXT_MID;  e.currentTarget.style.borderColor = BORDER; }}>
                <XIcon /> Clear
              </button>
            )}
          </div>

          {/* ── Error ── */}
          {!loading && error && (
            <div style={{ borderRadius: 12, padding: "12px 16px", fontSize: 13, color: "#dc2626",
              background: "rgba(220,38,38,0.06)", border: "1px solid rgba(220,38,38,0.18)", marginBottom: 20 }}>
              {error}
            </div>
          )}

          {/* ── Loading skeleton — identical to AdminDashboard ── */}
          {loading && (
            <div style={{ borderRadius: 14, overflow: "hidden", background: BG_CARD, border: `1.5px solid ${BORDER}` }}>
              {[...Array(8)].map((_, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 16, padding: "12px 16px",
                  borderBottom: `1px solid ${BORDER}`,
                  animation: "shimmer 1.4s ease-in-out infinite", animationDelay: `${i * 0.1}s` }}>
                  {[80, 130, 160, 70, 90, 110].map((w, j) => (
                    <div key={j} style={{ height: 10, borderRadius: 6, background: "#f1f5f9", width: w }} />
                  ))}
                </div>
              ))}
            </div>
          )}

          {/* ── Tickets table — identical markup to AdminDashboard ── */}
          {!loading && !error && (
            <div style={{ borderRadius: 14, overflow: "hidden", background: BG_CARD,
              border: `1.5px solid ${BORDER}`, boxShadow: "0 2px 12px rgba(26,58,107,0.06)" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ borderBottom: `1.5px solid ${BORDER}`, background: "#fafbfc" }}>
                    {["Ticket","Tenant / Unit","Issue","Priority","Status","Contractor",""].map((h, i) => (
                      <th key={i} style={{ textAlign: "left", padding: "10px 14px", fontSize: 10,
                        color: TEXT_DIM, textTransform: "uppercase", letterSpacing: "0.08em",
                        fontWeight: 600, whiteSpace: "nowrap" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((t, i) => <TicketRow key={t._id} t={t} rowIdx={i} />)}
                </tbody>
              </table>

              {filtered.length === 0 && (
                <div style={{ textAlign: "center", padding: "56px 20px" }}>
                  <div style={{ fontSize: 36, marginBottom: 12 }}>🔍</div>
                  <p style={{ fontSize: 13, color: TEXT_DIM, margin: 0 }}>No tickets found</p>
                  {(search || filterStatus !== "all" || filterPriority !== "all") && (
                    <button onClick={() => { setSearch(""); setFilterStatus("all"); setFilterPriority("all"); }}
                      style={{ marginTop: 12, padding: "7px 16px", borderRadius: 10, fontSize: 12, cursor: "pointer",
                        background: "rgba(74,144,217,0.08)", border: "1.5px solid rgba(74,144,217,0.25)", color: NAVY,
                        transition: "background .15s" }}
                      onMouseEnter={e => e.currentTarget.style.background = "rgba(74,144,217,0.14)"}
                      onMouseLeave={e => e.currentTarget.style.background = "rgba(74,144,217,0.08)"}>
                      Clear filters
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </main>

        {/* ── Ticket drawer — slides in from the right ── */}
        {selectedTicket && (
          <TicketDrawer
            ticket={selectedTicket}
            onClose={() => setSelectedTicket(null)}
            onStatusUpdated={handleStatusUpdated}
          />
        )}
      </div>
    </AdminLayout>
  );
}