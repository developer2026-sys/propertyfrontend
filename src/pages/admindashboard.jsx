import { useState, useEffect, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { BASE_URL } from "../baseurl";

// ── Colour tokens ─────────────────────────────────────────────────
// The entire dark palette is replaced with the same light tokens used
// across every other converted file in the suite. This component is
// special in that it *is* the AdminLayout for itself — it includes the
// sidebar rather than importing one — so we need to convert that too.
const BLUE        = "#4a90d9";
const NAVY        = "#1a3a6b";
const BG_MAIN     = "#f8f9fb";      // page background
const BG_SIDEBAR  = "#fff";         // sidebar background (was #070d1a)
const BG_CARD     = "#fff";         // card background (was rgba glass)
const BORDER      = "#e2e8f0";      // border (was rgba white near-invisible)
const TEXT_MAIN   = "#1a2236";
const TEXT_DIM    = "#94a3b8";
const TEXT_MID    = "#64748b";

// ── Helpers ───────────────────────────────────────────────────────
const fmt    = s => s?.replace(/_/g, " ") || "—";
const fmtCap = s => fmt(s).replace(/\b\w/g, c => c.toUpperCase());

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
const SearchIcon  = () => <Ico size={14} d="M11 17a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM21 21l-4.35-4.35" />;
const ChevronRight= () => <Ico size={13} d="M9 18l6-6-6-6" />;
const AlertIcon   = () => <Ico size={14} d={["M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z","M12 9v4","M12 17h.01"]} />;
const EditIcon    = () => <Ico size={13} d={["M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7","M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"]} />;
const EyeIcon     = () => <Ico size={13} d={["M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8","M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"]} />;
const BarIcon     = () => <Ico size={15} d={["M18 20V10","M12 20V4","M6 20v-6"]} />;
const NoteIcon    = () => <Ico size={13} d={["M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z","M14 2v6h6","M16 13H8","M16 17H8","M10 9H8"]} />;
const LogoutIcon  = () => <Ico size={15} d={["M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4","M16 17l5-5-5-5","M21 12H9"]} />;
const SettingsIcon= () => <Ico size={15} d={["M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z","M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"]} />;
const XIcon       = () => <Ico size={13} d="M18 6L6 18M6 6l12 12" />;

// ── Badge style maps — all adjusted for white backgrounds ─────────
// On dark backgrounds, washed-out colours like "text-red-400" (#f87171)
// look fine. On white, they're too pale. We use darker saturated values.
const priorityStyles = {
  emergency: { bg: "rgba(220,38,38,0.08)",  text: "#dc2626", border: "rgba(220,38,38,0.22)"  },
  high:      { bg: "rgba(245,158,11,0.08)", text: "#d97706", border: "rgba(245,158,11,0.22)" },
  normal:    { bg: "rgba(74,144,217,0.08)", text: "#2563eb", border: "rgba(74,144,217,0.22)" },
};
const statusStyles = {
  submitted:            { bg: "rgba(100,116,139,0.08)", text: "#64748b" },
  under_review:         { bg: "rgba(234,179,8,0.08)",   text: "#ca8a04" },
  assigned:             { bg: "rgba(168,85,247,0.08)",  text: "#7c3aed" },
  contractor_notified:  { bg: "rgba(74,144,217,0.08)",  text: "#2563eb" },
  accepted:             { bg: "rgba(6,182,212,0.08)",   text: "#0891b2" },
  scheduled:            { bg: "rgba(99,102,241,0.08)",  text: "#4f46e5" },
  in_progress:          { bg: "rgba(245,158,11,0.08)",  text: "#d97706" },
  waiting_on_parts:     { bg: "rgba(249,115,22,0.08)",  text: "#c2410c" },
  waiting_on_approval:  { bg: "rgba(236,72,153,0.08)",  text: "#be185d" },
  completed:            { bg: "rgba(16,185,129,0.08)",  text: "#059669" },
  closed:               { bg: "rgba(100,116,139,0.08)", text: "#94a3b8" },
  rejected:             { bg: "rgba(220,38,38,0.08)",   text: "#dc2626" },
  cancelled:            { bg: "rgba(100,116,139,0.08)", text: "#94a3b8" },
};

// Left-border accent colour per priority row — applied as inline borderLeft.
const accentColor = p => ({ emergency: "#dc2626", high: "#d97706", normal: BLUE }[p] || BLUE);

const ALL_STATUSES = [
  "submitted","under_review","assigned","contractor_notified","accepted",
  "scheduled","in_progress","waiting_on_parts","waiting_on_approval",
  "completed","closed","rejected","cancelled",
];

// ── Badge components ──────────────────────────────────────────────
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

// ── Shared input/focus helpers ────────────────────────────────────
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

// ── NavItem ───────────────────────────────────────────────────────
function NavItem({ icon, label, badge, badgeColor, active, onClick }) {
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
      onMouseEnter={e => { if (!active) { e.currentTarget.style.background = "#f8f9fb"; e.currentTarget.style.color = TEXT_MAIN; } }}
      onMouseLeave={e => { if (!active) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = TEXT_MID; } }}>
      {active && (
        <span style={{ position: "absolute", left: 0, top: "50%", transform: "translateY(-50%)",
          width: 3, height: 16, borderRadius: "0 2px 2px 0", background: NAVY }} />
      )}
      <span style={{ width: 16, height: 16, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        {icon}
      </span>
      <span style={{ flex: 1 }}>{label}</span>
      {badge != null && badge > 0 && (
        <span style={badgeColor}>{badge}</span>
      )}
    </div>
  );
}

// ── StatCard ──────────────────────────────────────────────────────
function StatCard({ iconEl, iconBg, iconColor, num, label, sub, subColor }) {
  return (
    <div style={{ borderRadius: 14, padding: 16, background: BG_CARD,
      border: `1.5px solid ${BORDER}`, boxShadow: "0 2px 8px rgba(26,58,107,0.04)" }}>
      <div style={{ width: 32, height: 32, borderRadius: 9, display: "flex", alignItems: "center",
        justifyContent: "center", marginBottom: 12, background: iconBg }}>
        <span style={{ color: iconColor }}>{iconEl}</span>
      </div>
      <div style={{ fontSize: 24, fontWeight: 700, color: TEXT_MAIN }}>{num}</div>
      <div style={{ fontSize: 11, color: TEXT_DIM, marginTop: 3 }}>{label}</div>
      {sub && <div style={{ fontSize: 10, marginTop: 3, fontWeight: 600, color: subColor }}>{sub}</div>}
    </div>
  );
}

// ── Select ────────────────────────────────────────────────────────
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

// ── MiniBar ───────────────────────────────────────────────────────
// Bar fill changes from gold tint to a blue gradient — visually
// distinct on a white background where the original gold was invisible.
function MiniBar({ data, max }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 4, height: 56 }}>
      {data.map((d, i) => (
        <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{
            width: "100%", borderRadius: "3px 3px 0 0",
            height: `${max > 0 ? (d.val / max) * 48 : 4}px`,
            background: "linear-gradient(180deg,#4a90d9,#2d6bb5)",
          }} />
        </div>
      ))}
    </div>
  );
}

// ── Donut ─────────────────────────────────────────────────────────
// Track circle changes from near-invisible white to #f1f5f9,
// which is actually visible on a white background.
function Donut({ segments }) {
  let offset = 0;
  const r = 28, circ = 2 * Math.PI * r;
  return (
    <svg width={72} height={72} viewBox="0 0 72 72">
      <circle cx="36" cy="36" r={r} fill="none" stroke="#f1f5f9" strokeWidth={10} />
      {segments.map((s, i) => {
        const dash = (s.pct / 100) * circ;
        const el = (
          <circle key={i} cx="36" cy="36" r={r} fill="none"
            stroke={s.color} strokeWidth={10}
            strokeDasharray={`${dash} ${circ - dash}`}
            strokeDashoffset={-offset}
            style={{ transform: "rotate(-90deg)", transformOrigin: "36px 36px" }}
            strokeLinecap="butt" />
        );
        offset += dash;
        return el;
      })}
    </svg>
  );
}

// ── TicketDrawer ──────────────────────────────────────────────────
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
      width: 380, flexShrink: 0, display: "flex", flexDirection: "column", minHeight: "100vh",
      background: "#fff", borderLeft: `3px solid ${accent}`,
      boxShadow: "-4px 0 24px rgba(26,58,107,0.08)",
    }}>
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

        <div style={{ background: "#f8f9fb", border: `1.5px solid ${BORDER}`, borderRadius: 12, padding: "12px 14px" }}>
          <div style={{ fontSize: 10, color: TEXT_DIM, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 10 }}>Tenant</div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: "50%", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700, background: "rgba(74,144,217,0.12)", color: BLUE }}>
              {tenantUser.name?.split(" ").map(n => n[0]).join("") || "T"}
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 500, color: TEXT_MAIN }}>{tenantUser.name || "—"}</div>
              <div style={{ fontSize: 11, color: TEXT_DIM }}>Unit {unit.unit_number || "—"} · {property.property_name || "—"}</div>
            </div>
          </div>
        </div>

        {contractor._id && (
          <div style={{ background: "#f8f9fb", border: `1.5px solid ${BORDER}`, borderRadius: 12, padding: "12px 14px" }}>
            <div style={{ fontSize: 10, color: TEXT_DIM, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 10 }}>Assigned Contractor</div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 32, height: 32, borderRadius: "50%", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700, background: "linear-gradient(135deg,#1a3a6b,#2d5a9e)", color: "#fff" }}>
                {contractor.company_name?.split(" ").map(w => w[0]).join("").slice(0, 2) || "C"}
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 500, color: TEXT_MAIN }}>{contractor.company_name || "—"}</div>
                <div style={{ fontSize: 11, color: TEXT_DIM, textTransform: "capitalize" }}>{fmt(contractor.trade_type)}</div>
              </div>
            </div>
          </div>
        )}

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
              transition: "border-color .2s, box-shadow .2s, background .2s",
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
export default function AdminDashboard() {
  const location = useLocation();
  const navigate = useNavigate();

  const tabFromPath = location.pathname.split("/admin/")[1] || "dashboard";
  const [activeTab, setActiveTab] = useState(tabFromPath);

  const goTo = useCallback((tab) => {
    setActiveTab(tab);
    navigate(`/admin/${tab}`);
  }, [navigate]);

  const [tickets,     setTickets]     = useState([]);
  const [properties,  setProperties]  = useState([]);
  const [contractors, setContractors] = useState([]);
  const [loadingT,    setLoadingT]    = useState(true);
  const [loadingP,    setLoadingP]    = useState(true);
  const [loadingC,    setLoadingC]    = useState(true);

  const [search,         setSearch]         = useState("");
  const [filterStatus,   setFilterStatus]   = useState("all");
  const [filterPriority, setFilterPriority] = useState("all");
  const [selectedTicket, setSelectedTicket] = useState(null);

  const storedUser   = JSON.parse(localStorage.getItem("user") || "{}");
  const userInitials = storedUser.name
    ? storedUser.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()
    : "AD";

  const token   = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    const fetchTickets = async () => {
      try { setLoadingT(true); const res = await fetch(`${BASE_URL}/tickets`, { headers }); if (res.ok) setTickets(await res.json()); } finally { setLoadingT(false); }
    };
    const fetchProperties = async () => {
      try { setLoadingP(true); const res = await fetch(`${BASE_URL}/properties`, { headers }); if (res.ok) setProperties(await res.json()); } finally { setLoadingP(false); }
    };
    const fetchContractors = async () => {
      try { setLoadingC(true); const res = await fetch(`${BASE_URL}/contractors`, { headers }); if (res.ok) setContractors(await res.json()); } finally { setLoadingC(false); }
    };
    fetchTickets(); fetchProperties(); fetchContractors();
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

  const emergency = tickets.filter(t => t.priority === "emergency");
  const open      = tickets.filter(t => !["completed","closed","rejected","cancelled"].includes(t.status));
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

  const byProperty = properties.map(p => ({
    label: p.property_name?.split(" ")[0] || "?",
    val:   tickets.filter(t => t.property_id?._id === p._id || t.property_id === p._id).length,
  }));
  const maxProp = Math.max(...byProperty.map(b => b.val), 1);

  const total = tickets.length || 1;
  const statusGroups = [
    { label: "Open",        pct: Math.round((open.length / total) * 100),                                                            color: BLUE      },
    { label: "In Progress", pct: Math.round((tickets.filter(t => t.status === "in_progress").length / total) * 100),                 color: "#d97706" },
    { label: "Completed",   pct: Math.round((completed.length / total) * 100),                                                       color: "#059669" },
  ];

  const statusOptions   = [{ value: "all", label: "All Statuses"   }, ...ALL_STATUSES.map(s => ({ value: s, label: fmtCap(s) }))];
  const priorityOptions = [{ value: "all", label: "All Priorities" }, { value: "emergency", label: "Emergency" }, { value: "high", label: "High" }, { value: "normal", label: "Normal" }];

  const TicketRow = ({ t, rowIdx = 0, showEye = false }) => {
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
        <td style={{ padding: "11px 14px", fontSize: 12, fontWeight: 700, color: BLUE, whiteSpace: "nowrap" }}>{t.ticket_number || "—"}</td>
        <td style={{ padding: "11px 14px" }}>
          <div style={{ fontSize: 12, fontWeight: 500, color: TEXT_MAIN }}>{tenantUser.name || "—"}</div>
          <div style={{ fontSize: 10, color: TEXT_DIM }}>Unit {unit.unit_number || "—"} · {property.property_name || "—"}</div>
        </td>
        <td style={{ padding: "11px 14px", fontSize: 12, color: TEXT_MID, maxWidth: 140, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.description || "—"}</td>
        <td style={{ padding: "11px 14px" }}><PriorityBadge priority={t.priority} /></td>
        <td style={{ padding: "11px 14px" }}><StatusBadge status={t.status} /></td>
        {!showEye && (
          <td style={{ padding: "11px 14px", fontSize: 12, color: TEXT_DIM, whiteSpace: "nowrap" }}>
            {contractor.company_name || <span style={{ color: "#cbd5e1" }}>Unassigned</span>}
          </td>
        )}
        <td style={{ padding: "11px 14px", color: TEXT_DIM }}>{showEye ? <EyeIcon /> : <EditIcon />}</td>
      </tr>
    );
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", color: TEXT_MAIN, background: BG_MAIN, fontFamily: "'Outfit', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Playfair+Display:wght@600;700&display=swap');
        * { font-family: 'Outfit', sans-serif; }
        .font-display { font-family: 'Playfair Display', serif; }
        select option { background: #fff; color: #1a2236; }
        @keyframes shimmer { 0%{opacity:.4} 50%{opacity:.7} 100%{opacity:.4} }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: #f1f5f9; }
        ::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 2px; }
      `}</style>

      {/* ── Sidebar ── */}
      <aside style={{
        width: 208, minHeight: "100vh", display: "flex", flexDirection: "column", flexShrink: 0,
        background: BG_SIDEBAR, borderRight: `1.5px solid ${BORDER}`,
        boxShadow: "2px 0 12px rgba(26,58,107,0.05)",
      }}>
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
          <div className="font-display" style={{ fontSize: 14, color: TEXT_MAIN, fontWeight: 700, lineHeight: 1.2 }}>
            Total Property Management
          </div>
          <div style={{ fontSize: 9, textTransform: "uppercase", letterSpacing: "0.2em", marginTop: 3, color: BLUE, fontWeight: 600 }}>
            Partner Portal
          </div>
        </div>

        <nav style={{ flex: 1, padding: "12px 10px" }}>
          <p style={{ fontSize: 9, textTransform: "uppercase", letterSpacing: "0.12em", color: TEXT_DIM, fontWeight: 700, padding: "0 8px", marginBottom: 6 }}>Overview</p>
          <NavItem active={activeTab === "dashboard"} onClick={() => goTo("dashboard")} icon={<DashIcon />} label="Dashboard" />
          <NavItem active={activeTab === "tickets"}   onClick={() => { goTo("tickets"); setSelectedTicket(null); }} icon={<TicketIcon />} label="All Tickets"
            badge={open.length} badgeColor={{ fontSize: 10, fontWeight: 700, padding: "1px 6px", borderRadius: 99, background: "rgba(74,144,217,0.12)", color: BLUE }} />
          <NavItem active={activeTab === "emergency"} onClick={() => { goTo("emergency"); setSelectedTicket(null); }} icon={<AlertIcon />} label="Emergency"
            badge={emergency.length} badgeColor={{ fontSize: 10, fontWeight: 700, padding: "1px 6px", borderRadius: 99, background: "rgba(220,38,38,0.10)", color: "#dc2626" }} />

          <p style={{ fontSize: 9, textTransform: "uppercase", letterSpacing: "0.12em", color: TEXT_DIM, fontWeight: 700, padding: "0 8px", margin: "16px 0 6px" }}>Manage</p>
          <NavItem active={activeTab === "properties"}  onClick={() => goTo("properties")}  icon={<BuildingIcon />} label="Properties" />
          <NavItem active={activeTab === "contractors"} onClick={() => goTo("contractors")} icon={<ToolIcon />}     label="Contractors" />
          <NavItem active={activeTab === "tenants"}     onClick={() => goTo("tenants")}     icon={<UsersIcon />}    label="Tenants" />

          <p style={{ fontSize: 9, textTransform: "uppercase", letterSpacing: "0.12em", color: TEXT_DIM, fontWeight: 700, padding: "0 8px", margin: "16px 0 6px" }}>System</p>
          <NavItem icon={<BarIcon />}      label="Reports" />
          <NavItem icon={<BellIcon />}     label="Notifications" />
          <NavItem icon={<SettingsIcon />} label="Settings" />
        </nav>

        <div style={{ padding: "12px 14px", borderTop: `1.5px solid ${BORDER}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: "50%", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700, color: "#fff", background: "linear-gradient(135deg,#1a3a6b,#2d5a9e)" }}>
              {userInitials}
            </div>
            <div>
              <div style={{ fontSize: 13, color: TEXT_MAIN, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 100 }}>
                {storedUser.name || "Admin"}
              </div>
              <div style={{ fontSize: 10, color: TEXT_DIM, textTransform: "capitalize" }}>{storedUser.role || "admin"}</div>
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

      {/* ── Main + Drawer ── */}
      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        <main style={{ flex: 1, padding: "24px 28px", overflowY: "auto" }}>

          {/* ══ DASHBOARD ══ */}
          {activeTab === "dashboard" && (
            <div>
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 }}>
                <div>
                  <h1 style={{ fontSize: 20, fontWeight: 700, color: TEXT_MAIN, margin: 0 }}>Admin Dashboard</h1>
                  <p style={{ fontSize: 13, color: TEXT_DIM, marginTop: 4 }}>
                    Total Property Management · {new Date().toLocaleDateString("en-US",{ weekday:"short", month:"short", day:"numeric", year:"numeric" })}
                  </p>
                </div>
                <button style={{
                  width: 34, height: 34, borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center",
                  background: "#f8f9fb", border: `1.5px solid ${BORDER}`, color: TEXT_DIM, cursor: "pointer", transition: "all .15s",
                }}
                  onMouseEnter={e => { e.currentTarget.style.color = NAVY; e.currentTarget.style.borderColor = "rgba(74,144,217,0.3)"; }}
                  onMouseLeave={e => { e.currentTarget.style.color = TEXT_DIM; e.currentTarget.style.borderColor = BORDER; }}>
                  <BellIcon />
                </button>
              </div>

              {emergency.length > 0 && (
                <div style={{ borderRadius: 12, padding: "14px 16px", marginBottom: 20, display: "flex", alignItems: "center", gap: 12, background: "rgba(220,38,38,0.06)", border: "1px solid rgba(220,38,38,0.18)" }}>
                  <div style={{ width: 32, height: 32, borderRadius: 9, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(220,38,38,0.10)", color: "#dc2626" }}>
                    <AlertIcon />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "#dc2626" }}>{emergency.length} Emergency Ticket{emergency.length > 1 ? "s" : ""} Active</div>
                    <div style={{ fontSize: 11, color: TEXT_MID, marginTop: 3 }}>
                      {emergency.slice(0, 3).map(e => `${e.ticket_number} · ${e.description?.slice(0, 30)}`).join(" — ")}
                    </div>
                  </div>
                  <button onClick={() => goTo("emergency")} style={{
                    padding: "6px 12px", borderRadius: 9, fontSize: 12, fontWeight: 600, cursor: "pointer",
                    background: "rgba(220,38,38,0.08)", border: "1px solid rgba(220,38,38,0.2)", color: "#dc2626", transition: "background .15s",
                  }}
                    onMouseEnter={e => e.currentTarget.style.background = "rgba(220,38,38,0.14)"}
                    onMouseLeave={e => e.currentTarget.style.background = "rgba(220,38,38,0.08)"}>
                    View All →
                  </button>
                </div>
              )}

              <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 20 }}>
                <StatCard iconEl={<TicketIcon />}                                          iconBg="rgba(74,144,217,0.10)"  iconColor={BLUE}    num={loadingT ? "…" : open.length}      label="Open Tickets"  sub="Active issues"             subColor={BLUE} />
                <StatCard iconEl={<AlertIcon />}                                           iconBg="rgba(220,38,38,0.10)"  iconColor="#dc2626" num={loadingT ? "…" : emergency.length} label="Emergency"     sub="Requires immediate action" subColor="#dc2626" />
                <StatCard iconEl={<BuildingIcon />}                                        iconBg="rgba(99,102,241,0.10)" iconColor="#4f46e5" num={loadingP ? "…" : properties.length}label="Properties"    sub="Total managed"             subColor={TEXT_DIM} />
                <StatCard iconEl={<Ico size={16} sw={2.5} d="M20 6L9 17 4 12" />}         iconBg="rgba(16,185,129,0.10)" iconColor="#059669" num={loadingT ? "…" : completed.length} label="Completed"     sub="This month"                subColor="#059669" />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 280px", gap: 16 }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                    <h2 style={{ fontSize: 13, fontWeight: 600, color: TEXT_MAIN, margin: 0 }}>Recent Tickets</h2>
                    <button onClick={() => goTo("tickets")} style={{ fontSize: 12, color: BLUE, background: "none", border: "none", cursor: "pointer", fontFamily: "'Outfit',sans-serif" }}>View all →</button>
                  </div>
                  <div style={{ borderRadius: 14, overflow: "hidden", background: BG_CARD, border: `1.5px solid ${BORDER}`, boxShadow: "0 2px 8px rgba(26,58,107,0.04)" }}>
                    {loadingT ? (
                      <div style={{ padding: 16 }}>
                        {[...Array(5)].map((_, i) => (
                          <div key={i} style={{ height: 12, borderRadius: 6, background: "#f1f5f9", width: `${60 + i * 8}%`, marginBottom: 12, animation: "shimmer 1.4s ease-in-out infinite", animationDelay: `${i * 0.1}s` }} />
                        ))}
                      </div>
                    ) : (
                      <table style={{ width: "100%", borderCollapse: "collapse" }}>
                        <thead>
                          <tr style={{ borderBottom: `1.5px solid ${BORDER}`, background: "#fafbfc" }}>
                            {["Ticket","Tenant / Unit","Issue","Priority","Status",""].map((h, i) => (
                              <th key={i} style={{ textAlign: "left", padding: "9px 14px", fontSize: 10, color: TEXT_DIM, textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 600 }}>{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {tickets.slice(0, 6).map((t, i) => <TicketRow key={t._id} t={t} rowIdx={i} showEye />)}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <div style={{ borderRadius: 14, padding: 16, background: BG_CARD, border: `1.5px solid ${BORDER}`, boxShadow: "0 2px 8px rgba(26,58,107,0.04)" }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: TEXT_MAIN, marginBottom: 12 }}>Tickets by Property</div>
                    {loadingP || loadingT ? (
                      <div style={{ height: 56, borderRadius: 8, background: "#f1f5f9", animation: "shimmer 1.4s ease-in-out infinite" }} />
                    ) : (
                      <>
                        <MiniBar data={byProperty} max={maxProp} />
                        <div style={{ display: "flex", gap: 4, marginTop: 6 }}>
                          {byProperty.map((b, i) => (
                            <div key={i} style={{ flex: 1, textAlign: "center", fontSize: 9, color: TEXT_DIM, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{b.label}</div>
                          ))}
                        </div>
                      </>
                    )}
                  </div>

                  <div style={{ borderRadius: 14, padding: 16, background: BG_CARD, border: `1.5px solid ${BORDER}`, boxShadow: "0 2px 8px rgba(26,58,107,0.04)" }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: TEXT_MAIN, marginBottom: 12 }}>Status Breakdown</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                      <Donut segments={statusGroups} />
                      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
                        {statusGroups.map((s, i) => (
                          <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                              <span style={{ width: 8, height: 8, borderRadius: "50%", background: s.color, flexShrink: 0 }} />
                              <span style={{ fontSize: 11, color: TEXT_MID }}>{s.label}</span>
                            </div>
                            <span style={{ fontSize: 11, fontWeight: 600, color: TEXT_MAIN }}>{s.pct}%</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div style={{ borderRadius: 14, padding: 16, background: BG_CARD, border: `1.5px solid ${BORDER}`, boxShadow: "0 2px 8px rgba(26,58,107,0.04)", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                    {[
                      { label: "Properties", val: loadingP ? "…" : properties.length, color: BLUE    },
                      { label: "Contractors",val: loadingC ? "…" : contractors.length, color: "#7c3aed" },
                      { label: "Open",       val: loadingT ? "…" : open.length,        color: "#d97706" },
                      { label: "Completed",  val: loadingT ? "…" : completed.length,   color: "#059669" },
                    ].map((m, i) => (
                      <div key={i} style={{ borderRadius: 10, padding: "10px 12px", background: "#f8f9fb" }}>
                        <div style={{ fontSize: 18, fontWeight: 700, color: m.color }}>{m.val}</div>
                        <div style={{ fontSize: 10, color: TEXT_DIM, marginTop: 2 }}>{m.label}</div>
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
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 }}>
                <div>
                  <h1 style={{ fontSize: 20, fontWeight: 700, color: TEXT_MAIN, margin: 0 }}>
                    {activeTab === "emergency" ? "Emergency Tickets" : "All Tickets"}
                  </h1>
                  <p style={{ fontSize: 13, color: TEXT_DIM, marginTop: 4 }}>
                    {loadingT ? "Loading…" : `${(activeTab === "emergency" ? emergency : filtered).length} result${(activeTab === "emergency" ? emergency : filtered).length !== 1 ? "s" : ""}`}
                  </p>
                </div>
              </div>

              {activeTab === "tickets" && (
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20, flexWrap: "wrap" }}>
                  <div style={{ position: "relative", flex: "1 1 200px", maxWidth: 340 }}>
                    <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: TEXT_DIM, pointerEvents: "none" }}><SearchIcon /></span>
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
                  <Select value={filterPriority} onChange={setFilterPriority} options={priorityOptions} />
                  <Select value={filterStatus}   onChange={setFilterStatus}   options={statusOptions}   />
                </div>
              )}

              {loadingT ? (
                <div style={{ borderRadius: 14, overflow: "hidden", background: BG_CARD, border: `1.5px solid ${BORDER}` }}>
                  {[...Array(6)].map((_, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 16, padding: "12px 16px", borderBottom: `1px solid ${BORDER}`, animation: "shimmer 1.4s ease-in-out infinite", animationDelay: `${i * 0.1}s` }}>
                      {[80, 130, "1fr", 70, 90].map((w, j) => (
                        <div key={j} style={{ height: 10, borderRadius: 6, background: "#f1f5f9", flex: w === "1fr" ? 1 : undefined, width: w === "1fr" ? undefined : w }} />
                      ))}
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ borderRadius: 14, overflow: "hidden", background: BG_CARD, border: `1.5px solid ${BORDER}`, boxShadow: "0 2px 12px rgba(26,58,107,0.06)" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                      <tr style={{ borderBottom: `1.5px solid ${BORDER}`, background: "#fafbfc" }}>
                        {["Ticket","Tenant / Unit","Issue","Priority","Status","Contractor",""].map((h, i) => (
                          <th key={i} style={{ textAlign: "left", padding: "10px 14px", fontSize: 10, color: TEXT_DIM, textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 600, whiteSpace: "nowrap" }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {(activeTab === "emergency" ? emergency : filtered).map((t, i) => <TicketRow key={t._id} t={t} rowIdx={i} />)}
                    </tbody>
                  </table>
                  {(activeTab === "emergency" ? emergency : filtered).length === 0 && (
                    <div style={{ textAlign: "center", padding: "48px 20px" }}>
                      <div style={{ fontSize: 32, marginBottom: 12 }}>🔍</div>
                      <p style={{ fontSize: 13, color: TEXT_DIM }}>No tickets found</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ══ PROPERTIES ══ */}
          {activeTab === "properties" && (
            <div>
              <h1 style={{ fontSize: 20, fontWeight: 700, color: TEXT_MAIN, margin: "0 0 4px" }}>Properties</h1>
              <p style={{ fontSize: 13, color: TEXT_DIM, margin: "0 0 24px" }}>Manage all properties and units</p>
              {loadingP ? (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
                  {[...Array(6)].map((_, i) => (
                    <div key={i} style={{ borderRadius: 14, padding: 16, background: BG_CARD, border: `1.5px solid ${BORDER}`, height: 110, animation: "shimmer 1.4s ease-in-out infinite", animationDelay: `${i * 0.1}s` }} />
                  ))}
                </div>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
                  {properties.map(p => {
                    const count = tickets.filter(t => (t.property_id?._id || t.property_id) === p._id).length;
                    return (
                      <div key={p._id} style={{ borderRadius: 14, padding: 16, cursor: "pointer", background: BG_CARD, border: "1.5px solid #e2e8f0", boxShadow: "0 2px 8px rgba(26,58,107,0.04)", transition: "border-color .2s, transform .2s, box-shadow .2s" }}
                        onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(74,144,217,0.35)"; e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(26,58,107,0.10)"; }}
                        onMouseLeave={e => { e.currentTarget.style.borderColor = "#e2e8f0"; e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 2px 8px rgba(26,58,107,0.04)"; }}>
                        <div style={{ width: 32, height: 32, borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 12, background: "rgba(74,144,217,0.10)", color: BLUE }}><BuildingIcon /></div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: TEXT_MAIN, marginBottom: 4 }}>{p.property_name}</div>
                        <div style={{ fontSize: 11, color: TEXT_DIM }}>{p.city}{p.state ? `, ${p.state}` : ""}</div>
                        <div style={{ fontSize: 10, color: TEXT_DIM, marginTop: 4 }}>{count} ticket{count !== 1 ? "s" : ""}</div>
                      </div>
                    );
                  })}
                  {properties.length === 0 && <p style={{ gridColumn: "1 / -1", fontSize: 13, color: TEXT_DIM }}>No properties found.</p>}
                </div>
              )}
            </div>
          )}

          {/* ══ CONTRACTORS ══ */}
          {activeTab === "contractors" && (
            <div>
              <h1 style={{ fontSize: 20, fontWeight: 700, color: TEXT_MAIN, margin: "0 0 4px" }}>Contractors</h1>
              <p style={{ fontSize: 13, color: TEXT_DIM, margin: "0 0 24px" }}>Manage contractor assignments and trades</p>
              {loadingC ? (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  {[...Array(4)].map((_, i) => (
                    <div key={i} style={{ borderRadius: 14, padding: 16, display: "flex", alignItems: "center", gap: 12, background: BG_CARD, border: `1.5px solid ${BORDER}`, animation: "shimmer 1.4s ease-in-out infinite", animationDelay: `${i * 0.1}s` }}>
                      <div style={{ width: 40, height: 40, borderRadius: "50%", flexShrink: 0, background: "#f1f5f9" }} />
                      <div style={{ flex: 1 }}>
                        <div style={{ height: 12, borderRadius: 6, background: "#f1f5f9", width: "60%", marginBottom: 8 }} />
                        <div style={{ height: 10, borderRadius: 6, background: "#f1f5f9", width: "40%" }} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  {contractors.map(c => {
                    const initials = c.company_name?.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase() || "??";
                    return (
                      <div key={c._id} style={{ borderRadius: 14, padding: 16, cursor: "pointer", display: "flex", alignItems: "center", gap: 12, background: BG_CARD, border: "1.5px solid #e2e8f0", boxShadow: "0 2px 8px rgba(26,58,107,0.04)", transition: "border-color .2s, box-shadow .2s" }}
                        onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(74,144,217,0.35)"; e.currentTarget.style.boxShadow = "0 4px 16px rgba(26,58,107,0.09)"; }}
                        onMouseLeave={e => { e.currentTarget.style.borderColor = "#e2e8f0"; e.currentTarget.style.boxShadow = "0 2px 8px rgba(26,58,107,0.04)"; }}>
                        <div style={{ width: 40, height: 40, borderRadius: "50%", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700, color: "#fff", background: "linear-gradient(135deg,#1a3a6b,#2d5a9e)" }}>{initials}</div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: 13, fontWeight: 600, color: TEXT_MAIN, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.company_name}</div>
                          <div style={{ fontSize: 11, color: TEXT_DIM, textTransform: "capitalize" }}>{fmt(c.trade_type)}</div>
                        </div>
                        <span style={{ fontSize: 10, fontWeight: 600, padding: "2px 8px", borderRadius: 99, background: c.status === "active" ? "rgba(16,185,129,0.08)" : "rgba(100,116,139,0.08)", color: c.status === "active" ? "#059669" : TEXT_DIM }}>{c.status}</span>
                        <span style={{ color: TEXT_DIM }}><ChevronRight /></span>
                      </div>
                    );
                  })}
                  {contractors.length === 0 && <p style={{ gridColumn: "1 / -1", fontSize: 13, color: TEXT_DIM }}>No contractors found.</p>}
                </div>
              )}
            </div>
          )}

          {/* ══ TENANTS ══ */}
          {activeTab === "tenants" && (
            <div>
              <h1 style={{ fontSize: 20, fontWeight: 700, color: TEXT_MAIN, margin: "0 0 4px" }}>Tenants</h1>
              <p style={{ fontSize: 13, color: TEXT_DIM, margin: "0 0 24px" }}>All registered tenants and their units</p>
              <div style={{ borderRadius: 14, overflow: "hidden", background: BG_CARD, border: `1.5px solid ${BORDER}`, boxShadow: "0 2px 12px rgba(26,58,107,0.06)" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ borderBottom: `1.5px solid ${BORDER}`, background: "#fafbfc" }}>
                      {["Tenant","Property","Unit","Tickets",""].map((h, i) => (
                        <th key={i} style={{ textAlign: "left", padding: "10px 14px", fontSize: 10, color: TEXT_DIM, textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 600 }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {[...new Map(
                      tickets.filter(t => t.tenant_id?.user_id).map(t => [t.tenant_id._id, t])
                    ).values()].map((t, i) => {
                      const tenantUser = t.tenant_id?.user_id || {};
                      const property   = t.property_id || {};
                      const unit       = t.unit_id || {};
                      const openCount  = tickets.filter(tk => tk.tenant_id?._id === t.tenant_id._id && !["completed","closed","rejected","cancelled"].includes(tk.status)).length;
                      const initials   = tenantUser.name?.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase() || "T";
                      return (
                        <tr key={t.tenant_id._id || i} style={{ cursor: "pointer", borderBottom: `1px solid ${BORDER}`, background: i % 2 === 0 ? "#fff" : "#fafbfc", transition: "background .15s" }}
                          onMouseEnter={e => e.currentTarget.style.background = "rgba(74,144,217,0.04)"}
                          onMouseLeave={e => e.currentTarget.style.background = i % 2 === 0 ? "#fff" : "#fafbfc"}>
                          <td style={{ padding: "12px 14px" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                              <div style={{ width: 28, height: 28, borderRadius: "50%", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700, background: "rgba(74,144,217,0.12)", color: BLUE }}>{initials}</div>
                              <span style={{ fontSize: 13, fontWeight: 500, color: TEXT_MAIN }}>{tenantUser.name || "—"}</span>
                            </div>
                          </td>
                          <td style={{ padding: "12px 14px", fontSize: 12, color: TEXT_MID }}>{property.property_name || "—"}</td>
                          <td style={{ padding: "12px 14px", fontSize: 12, color: TEXT_MID }}>Unit {unit.unit_number || "—"}</td>
                          <td style={{ padding: "12px 14px" }}>
                            {openCount > 0 ? (
                              <span style={{ fontSize: 10, fontWeight: 600, padding: "2px 8px", borderRadius: 99, background: "rgba(245,158,11,0.08)", color: "#d97706" }}>{openCount} open</span>
                            ) : (
                              <span style={{ fontSize: 10, color: TEXT_DIM }}>None</span>
                            )}
                          </td>
                          <td style={{ padding: "12px 14px", color: TEXT_DIM }}><ChevronRight /></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {!loadingT && tickets.length === 0 && (
                  <div style={{ textAlign: "center", padding: "40px 20px", fontSize: 13, color: TEXT_DIM }}>No tenant data available</div>
                )}
              </div>
            </div>
          )}
        </main>

        {selectedTicket && (
          <TicketDrawer ticket={selectedTicket} onClose={() => setSelectedTicket(null)} onStatusUpdated={handleStatusUpdated} />
        )}
      </div>
    </div>
  );
}