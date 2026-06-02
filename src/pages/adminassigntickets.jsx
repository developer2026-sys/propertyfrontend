import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { BASE_URL } from "../baseurl";
import AdminLayout from "../components/AdminLayout";

// ── Colour tokens ─────────────────────────────────────────────────
// Every dark token is replaced with the light-theme equivalents used
// across the converted suite. The full-page shell background that was
// "#080f18" becomes "#f8f9fb"; the card backgrounds that were
// "rgba(15,25,35,0.9)" become "#fff" with a light border.
const BLUE      = "#4a90d9";
const NAVY      = "#1a3a6b";
const BG_PAGE   = "#f8f9fb";
const BG_CARD   = "#fff";
const BG_FILTER = "#fff";
const BORDER    = "#e2e8f0";
const TEXT_MAIN = "#1a2236";
const TEXT_DIM  = "#94a3b8";
const TEXT_MID  = "#64748b";

// ── Trade colours ─────────────────────────────────────────────────
// The original neon-on-dark colours (#60a5fa, #fbbf24, etc.) look
// washed-out on a white background because they are calibrated to
// "glow" against near-black. We shift every colour to a darker,
// more saturated variant in the same hue family that maintains
// readability on white. The bg tint is kept very light (0.08–0.10
// opacity) so it reads as a badge without looking like a warning.
const TRADE_COLORS = {
  plumbing:     { bg: "rgba(37,99,235,0.08)",   border: "rgba(37,99,235,0.25)",   text: "#2563eb", dot: "#2563eb"  },
  electrical:   { bg: "rgba(202,138,4,0.08)",   border: "rgba(202,138,4,0.25)",   text: "#ca8a04", dot: "#ca8a04"  },
  hvac:         { bg: "rgba(109,40,217,0.08)",  border: "rgba(109,40,217,0.25)",  text: "#7c3aed", dot: "#7c3aed"  },
  roofing:      { bg: "rgba(5,150,105,0.08)",   border: "rgba(5,150,105,0.25)",   text: "#059669", dot: "#059669"  },
  locksmith:    { bg: "rgba(220,38,38,0.08)",   border: "rgba(220,38,38,0.25)",   text: "#dc2626", dot: "#dc2626"  },
  pest_control: { bg: "rgba(194,65,12,0.08)",   border: "rgba(194,65,12,0.25)",   text: "#c2410c", dot: "#c2410c"  },
  handyman:     { bg: "rgba(100,116,139,0.08)", border: "rgba(100,116,139,0.25)", text: "#64748b", dot: "#64748b"  },
};

// ── Priority colours ──────────────────────────────────────────────
// Same logic: original text colours like "#f87171" are too pale on
// white, so we shift them to their darker accessible equivalents.
const PRIORITY_CONFIG = {
  emergency: { label: "Emergency", bg: "rgba(220,38,38,0.08)",  border: "rgba(220,38,38,0.25)",  text: "#dc2626" },
  high:      { label: "High",      bg: "rgba(194,65,12,0.08)",  border: "rgba(194,65,12,0.25)",  text: "#c2410c" },
  normal:    { label: "Normal",    bg: "rgba(5,150,105,0.08)",  border: "rgba(5,150,105,0.25)",  text: "#059669" },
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
  plumbing: "💧", electrical: "⚡", hvac: "❄️",
  roofing:  "🏠", locksmith:  "🔒", pest_control: "🐛", handyman: "🔧",
};

// ── Shared field/focus helpers ────────────────────────────────────
// All inputs and selects in this file use the same #f8f9fb → #fff
// + blue ring pattern as the Register page.
const fieldBase = {
  background: "#f8f9fb",
  border: `1.5px solid ${BORDER}`,
  borderRadius: 10,
  color: TEXT_MAIN,
  outline: "none",
  fontFamily: "'Outfit', sans-serif",
  transition: "border-color .2s, box-shadow .2s, background .2s",
};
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

// ── Badge ─────────────────────────────────────────────────────────
// A small pill badge used for trade type and priority throughout
// the card grid and the assignment modal.
function Badge({ children, style }) {
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 4,
      padding: "2px 8px", borderRadius: 99,
      fontSize: 11, fontWeight: 600,
      ...style,
    }}>
      {children}
    </span>
  );
}

// ── AssignModal ───────────────────────────────────────────────────
// The modal that lets the admin pick a contractor for a ticket.
// Converted from a dark "#0f1923" card to a white card on a
// semi-transparent navy backdrop, matching every other modal in
// the suite. The contractor selection buttons use trade colours
// as background tints; selected state deepens the tint and adds
// a border, which is readable on white without needing dark glass.
function AssignModal({ ticket, contractors, onClose, onAssigned, token }) {
  const [selected, setSelected] = useState(
    ticket.assigned_contractor_id?._id || ticket.assigned_contractor_id || ""
  );
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");

  // Contractors whose trade type matches the ticket come first,
  // giving the admin the most relevant choices at the top.
  const relevant = contractors.filter(c => c.trade_type === ticket.issue_type && c.status === "active");
  const others   = contractors.filter(c => c.trade_type !== ticket.issue_type && c.status === "active");

  const handleAssign = async () => {
    if (!selected) { setError("Please select a contractor."); return; }
    setLoading(true); setError("");
    try {
      const res  = await fetch(`${BASE_URL}/tickets/${ticket._id}/assign`, {
        method:  "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body:    JSON.stringify({ contractor_id: selected }),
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
  const pc = PRIORITY_CONFIG[ticket.priority] || PRIORITY_CONFIG.normal;

  return (
    // Semi-transparent navy backdrop — same as AdminUnits, AdminTenants, etc.
    <div style={{
      position: "fixed", inset: 0, zIndex: 50,
      display: "flex", alignItems: "center", justifyContent: "center", padding: 16,
      background: "rgba(26,34,54,0.55)", backdropFilter: "blur(4px)",
    }}
      onClick={e => e.target === e.currentTarget && onClose()}>

      <div style={{
        width: "100%", maxWidth: 520, borderRadius: 20, overflow: "hidden",
        background: BG_CARD,
        border: `1.5px solid ${BORDER}`,
        boxShadow: "0 24px 64px rgba(26,58,107,0.15)",
        animation: "modalIn .25s cubic-bezier(.2,.8,.4,1) forwards",
      }}>

        {/* Modal header — ticket summary */}
        <div style={{ padding: "20px 24px", borderBottom: `1.5px solid ${BORDER}` }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6, flexWrap: "wrap" }}>
                <span style={{ fontSize: 18 }}>{ISSUE_ICONS[ticket.issue_type]}</span>
                {/* Ticket number — blue instead of gold */}
                <span style={{ fontSize: 12, fontFamily: "monospace", fontWeight: 600, color: BLUE }}>
                  {ticket.ticket_number}
                </span>
                <Badge style={{ background: pc.bg, border: `1px solid ${pc.border}`, color: pc.text }}>
                  {pc.label}
                </Badge>
              </div>
              <h2 style={{ fontSize: 17, fontWeight: 700, color: TEXT_MAIN, margin: "0 0 4px", textTransform: "capitalize" }}>
                {ticket.issue_type?.replace("_", " ")} Issue
              </h2>
              <p style={{ fontSize: 13, color: TEXT_MID, margin: 0, lineHeight: 1.5,
                overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
                {ticket.description}
              </p>
            </div>
            <button onClick={onClose} style={{
              width: 28, height: 28, borderRadius: 8, flexShrink: 0, marginTop: 2,
              display: "flex", alignItems: "center", justifyContent: "center",
              background: "#f8f9fb", border: `1.5px solid ${BORDER}`,
              color: TEXT_DIM, cursor: "pointer", transition: "all .15s",
            }}
              onMouseEnter={e => { e.currentTarget.style.color = TEXT_MAIN; e.currentTarget.style.borderColor = "#cbd5e1"; }}
              onMouseLeave={e => { e.currentTarget.style.color = TEXT_DIM;  e.currentTarget.style.borderColor = BORDER; }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
        </div>

        {/* Scrollable contractor list */}
        <div style={{ padding: "20px 24px", maxHeight: "55vh", overflowY: "auto",
          display: "flex", flexDirection: "column", gap: 20 }}>

          {/* Matching trade contractors first */}
          {relevant.length > 0 && (
            <div>
              <p style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.1em",
                fontWeight: 600, color: tc.text, margin: "0 0 10px" }}>
                {ISSUE_ICONS[ticket.issue_type]} Matching Trade — {ticket.issue_type?.replace("_", " ")}
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {relevant.map(c => (
                  <ContractorOption key={c._id} c={c} selected={selected} onSelect={setSelected} tc={tc} />
                ))}
              </div>
            </div>
          )}

          {/* Other active contractors */}
          {others.length > 0 && (
            <div>
              <p style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.1em",
                fontWeight: 600, color: TEXT_DIM, margin: "0 0 10px" }}>
                Other Active Contractors
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {others.map(c => (
                  <ContractorOption key={c._id} c={c} selected={selected} onSelect={setSelected}
                    tc={TRADE_COLORS[c.trade_type] || TRADE_COLORS.handyman} />
                ))}
              </div>
            </div>
          )}

          {/* Empty state */}
          {contractors.filter(c => c.status === "active").length === 0 && (
            <div style={{ textAlign: "center", padding: "32px 0", color: TEXT_DIM, fontSize: 13 }}>
              No active contractors available.
            </div>
          )}
        </div>

        {/* Modal footer */}
        <div style={{ padding: "16px 24px", borderTop: `1.5px solid ${BORDER}` }}>
          {error && (
            <p style={{ fontSize: 12, marginBottom: 12, padding: "10px 12px", borderRadius: 10,
              background: "rgba(220,38,38,0.06)", color: "#dc2626", border: "1px solid rgba(220,38,38,0.18)" }}>
              {error}
            </p>
          )}
          <div style={{ display: "flex", gap: 10 }}>
            {/* Cancel */}
            <button onClick={onClose} disabled={loading} style={{
              flex: 1, padding: "10px 0", borderRadius: 10, fontSize: 13, fontWeight: 600,
              cursor: "pointer", background: "#f8f9fb", border: `1.5px solid ${BORDER}`,
              color: TEXT_MID, transition: "all .15s",
            }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = "#cbd5e1"; e.currentTarget.style.color = TEXT_MAIN; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = BORDER;    e.currentTarget.style.color = TEXT_MID; }}>
              Cancel
            </button>
            {/* Confirm — navy gradient CTA */}
            <button onClick={handleAssign} disabled={loading || !selected} style={{
              flex: 1, padding: "10px 0", borderRadius: 10, fontSize: 13, fontWeight: 700,
              cursor: loading || !selected ? "not-allowed" : "pointer",
              background: loading || !selected ? "#e2e8f0" : "linear-gradient(135deg,#1a3a6b,#2d5a9e)",
              color: loading || !selected ? TEXT_DIM : "#fff", border: "none",
              boxShadow: loading || !selected ? "none" : "0 4px 14px rgba(26,58,107,0.22)",
              opacity: !selected ? 0.6 : 1,
              display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
              transition: "background .2s",
            }}>
              {loading ? (
                <>
                  <svg style={{ animation: "spin 1s linear infinite" }} width="15" height="15"
                    viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
                  </svg>
                  Assigning…
                </>
              ) : "Confirm Assignment"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── ContractorOption ──────────────────────────────────────────────
// Each selectable contractor row inside the assignment modal. On a
// dark background the original used a solid tinted glass for the
// selected state. On white we use the trade colour as a very light
// background tint (0.08 opacity) with a coloured border, which is
// clearly visible without overpowering the white surface.
function ContractorOption({ c, selected, onSelect, tc }) {
  const isSelected = selected === c._id;
  return (
    <button onClick={() => onSelect(c._id)} style={{
      width: "100%", textAlign: "left",
      padding: "12px 14px", borderRadius: 12,
      cursor: "pointer",
      background: isSelected ? tc.bg : "#f8f9fb",
      border: `1.5px solid ${isSelected ? tc.border : BORDER}`,
      transition: "all .15s",
    }}
      onMouseEnter={e => { if (!isSelected) { e.currentTarget.style.background = tc.bg; e.currentTarget.style.borderColor = tc.border; } }}
      onMouseLeave={e => { if (!isSelected) { e.currentTarget.style.background = "#f8f9fb"; e.currentTarget.style.borderColor = BORDER; } }}>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
          {/* Avatar tile — uses the trade colour as tint */}
          <div style={{
            width: 36, height: 36, borderRadius: 10, flexShrink: 0,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 13, fontWeight: 700,
            background: tc.bg, border: `1px solid ${tc.border}`, color: tc.text,
          }}>
            {c.contact_name?.[0]?.toUpperCase() || "?"}
          </div>
          <div style={{ minWidth: 0 }}>
            <p style={{ fontSize: 13, fontWeight: 600, color: TEXT_MAIN, margin: 0,
              overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {c.contact_name}
            </p>
            <p style={{ fontSize: 11, color: TEXT_DIM, margin: 0,
              overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {c.company_name}
            </p>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
          <Badge style={{ background: tc.bg, border: `1px solid ${tc.border}`, color: tc.text }}>
            {c.trade_type?.replace("_", " ")}
          </Badge>
          {/* Check mark when selected */}
          {isSelected && (
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
              stroke={tc.text} strokeWidth="2.5">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          )}
        </div>
      </div>

      {/* Service area */}
      {c.service_area && (
        <p style={{ fontSize: 11, color: TEXT_DIM, margin: "6px 0 0", paddingLeft: 48 }}>
          📍 {c.service_area}
        </p>
      )}
    </button>
  );
}

// ── TicketCard ────────────────────────────────────────────────────
// Each ticket in the grid is a white card with a light border. On
// hover it lifts 2px (the same micro-interaction as AdminProperties
// cards) and the border turns blue to indicate interactivity.
// The Assign/Reassign button follows the suit's CTA pattern:
// navy gradient for unassigned, blue tint for already-assigned.
function TicketCard({ ticket, onAssign }) {
  const tc  = TRADE_COLORS[ticket.issue_type] || TRADE_COLORS.handyman;
  const pc  = PRIORITY_CONFIG[ticket.priority] || PRIORITY_CONFIG.normal;
  const assigned       = ticket.assigned_contractor_id;
  const contractorName = assigned?.contact_name || assigned?.company_name;

  return (
    <div style={{
      borderRadius: 16,
      padding: 20,
      background: BG_CARD,
      border: "1.5px solid #e2e8f0",
      boxShadow: "0 2px 8px rgba(26,58,107,0.05)",
      transition: "border-color .2s, transform .2s, box-shadow .2s",
      display: "flex", flexDirection: "column", gap: 0,
    }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = "rgba(74,144,217,0.35)";
        e.currentTarget.style.transform   = "translateY(-2px)";
        e.currentTarget.style.boxShadow   = "0 8px 24px rgba(26,58,107,0.10)";
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = "#e2e8f0";
        e.currentTarget.style.transform   = "translateY(0)";
        e.currentTarget.style.boxShadow   = "0 2px 8px rgba(26,58,107,0.05)";
      }}>

      {/* Card top row: issue icon, ticket number, priority badge, trade badge */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, marginBottom: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span style={{ fontSize: 15 }}>{ISSUE_ICONS[ticket.issue_type]}</span>
          {/* Ticket number — blue replaces gold */}
          <span style={{ fontSize: 11, fontFamily: "monospace", fontWeight: 700, color: BLUE }}>
            {ticket.ticket_number}
          </span>
          <Badge style={{ background: pc.bg, border: `1px solid ${pc.border}`, color: pc.text }}>
            {pc.label}
          </Badge>
          <Badge style={{ background: tc.bg, border: `1px solid ${tc.border}`, color: tc.text }}>
            {ticket.issue_type?.replace("_", " ")}
          </Badge>
        </div>
        {/* Status label — right-aligned, small, muted */}
        <span style={{ fontSize: 11, color: TEXT_DIM, flexShrink: 0 }}>
          {STATUS_LABELS[ticket.status] || ticket.status}
        </span>
      </div>

      {/* Description */}
      <p style={{ fontSize: 13, color: TEXT_MID, marginBottom: 12, lineHeight: 1.55,
        overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
        {ticket.description}
      </p>

      {/* Meta row: property, unit, submitted date */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 16px", fontSize: 11, color: TEXT_DIM, marginBottom: 14 }}>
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

      {/* Assigned contractor strip.  On dark it used another glass card;
          on white we use a #f8f9fb strip with a border. */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12,
        padding: "10px 12px", borderRadius: 10, marginBottom: 12,
        background: "#f8f9fb", border: `1.5px solid ${BORDER}`,
      }}>
        {contractorName ? (
          <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
            {/* Mini avatar tile using trade colour */}
            <div style={{
              width: 24, height: 24, borderRadius: 7, flexShrink: 0,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 10, fontWeight: 700,
              background: tc.bg, border: `1px solid ${tc.border}`, color: tc.text,
            }}>
              {contractorName[0]?.toUpperCase()}
            </div>
            <span style={{ fontSize: 13, color: TEXT_MAIN, fontWeight: 500,
              overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {contractorName}
            </span>
            {assigned?.company_name && assigned?.contact_name && (
              <span style={{ fontSize: 11, color: TEXT_DIM,
                overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                · {assigned.company_name}
              </span>
            )}
          </div>
        ) : (
          <div style={{ display: "flex", alignItems: "center", gap: 8, color: TEXT_DIM, fontSize: 13 }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="8" x2="12" y2="12"/>
              <circle cx="12" cy="16" r="0.5" fill="currentColor"/>
            </svg>
            Unassigned
          </div>
        )}
        <span style={{ fontSize: 10, color: TEXT_DIM, flexShrink: 0 }}>
          {contractorName ? "assigned" : "no contractor"}
        </span>
      </div>

      {/* Action button:
          - Unassigned: navy gradient CTA (same as every primary button)
          - Already assigned: blue tint secondary button (same as "Update Status" in AdminTickets) */}
      <button onClick={() => onAssign(ticket)} style={{
        width: "100%", padding: "10px 0", borderRadius: 10,
        fontSize: 13, fontWeight: 600, cursor: "pointer",
        border: contractorName ? "1.5px solid rgba(74,144,217,0.25)" : "none",
        background: contractorName
          ? "rgba(74,144,217,0.07)"
          : "linear-gradient(135deg,#1a3a6b,#2d5a9e)",
        color: contractorName ? NAVY : "#fff",
        boxShadow: contractorName ? "none" : "0 4px 14px rgba(26,58,107,0.2)",
        transition: "background .2s",
      }}
        onMouseEnter={e => {
          if (contractorName) e.currentTarget.style.background = "rgba(74,144,217,0.13)";
          else { e.currentTarget.style.background = "linear-gradient(135deg,#22497f,#3567b5)"; }
        }}
        onMouseLeave={e => {
          if (contractorName) e.currentTarget.style.background = "rgba(74,144,217,0.07)";
          else e.currentTarget.style.background = "linear-gradient(135deg,#1a3a6b,#2d5a9e)";
        }}>
        {contractorName ? "Reassign Contractor" : "Assign Contractor"}
      </button>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────
export default function AdminAssignTickets() {
  const navigate = useNavigate();
  const token    = localStorage.getItem("token");

  const [tickets,       setTickets]       = useState([]);
  const [contractors,   setContractors]   = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [error,         setError]         = useState("");
  const [modal,         setModal]         = useState(null);

  const [search,         setSearch]         = useState("");
  const [filterStatus,   setFilterStatus]   = useState("all");
  const [filterPriority, setFilterPriority] = useState("all");
  const [filterTrade,    setFilterTrade]    = useState("all");
  const [filterAssigned, setFilterAssigned] = useState("all");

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

  useEffect(() => {
    if (!token) { navigate("/admin"); return; }
    fetchData();
  }, [fetchData, navigate, token]);

  const handleAssigned = (ticketId, contractorId, updatedTicket) => {
    setTickets(prev => prev.map(t => {
      if (t._id !== ticketId) return t;
      const contractor = contractors.find(c => c._id === contractorId);
      return updatedTicket?._id
        ? updatedTicket
        : { ...t, assigned_contractor_id: contractor || contractorId, status: "assigned" };
    }));
  };

  const filtered = tickets.filter(t => {
    const term = search.toLowerCase();
    const matchSearch = !term || (
      t.ticket_number?.toLowerCase().includes(term) ||
      t.description?.toLowerCase().includes(term) ||
      t.issue_type?.toLowerCase().includes(term) ||
      t.assigned_contractor_id?.contact_name?.toLowerCase().includes(term) ||
      t.assigned_contractor_id?.company_name?.toLowerCase().includes(term)
    );
    const matchStatus   = filterStatus   === "all" || t.status     === filterStatus;
    const matchPriority = filterPriority === "all" || t.priority   === filterPriority;
    const matchTrade    = filterTrade    === "all" || t.issue_type === filterTrade;
    const matchAssigned = filterAssigned === "all" ||
      (filterAssigned === "assigned"   &&  t.assigned_contractor_id) ||
      (filterAssigned === "unassigned" && !t.assigned_contractor_id);
    return matchSearch && matchStatus && matchPriority && matchTrade && matchAssigned;
  });

  // Quick stats for the summary strip at the top of the page.
  const stats = {
    total:      tickets.length,
    unassigned: tickets.filter(t => !t.assigned_contractor_id).length,
    emergency:  tickets.filter(t => t.priority === "emergency").length,
    assigned:   tickets.filter(t =>  t.assigned_contractor_id).length,
  };

  const hasFilters = search || filterStatus !== "all" || filterPriority !== "all"
    || filterTrade !== "all" || filterAssigned !== "all";

  return (
    <AdminLayout>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap');
        * { box-sizing: border-box; }
        @keyframes fadeUp  { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes spin    { to { transform: rotate(360deg); } }
        @keyframes modalIn { from{opacity:0;transform:scale(.96)} to{opacity:1;transform:scale(1)} }
        .fade-up { animation: fadeUp .4s ease both; }
        /* Webkit line-clamp utility — used for descriptions */
        .lc-2 { display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
        /* Override browser's yellow autofill background */
        input:-webkit-autofill { -webkit-box-shadow: 0 0 0px 1000px #f8f9fb inset; -webkit-text-fill-color: #1a2236; }
        select option { background: #fff; color: #1a2236; }
        /* Light scrollbar to match the page theme */
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: #f1f5f9; }
        ::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 3px; }
      `}</style>

      {/* Page shell — the original was a full dark page; now it uses the same
          #f8f9fb page background as every other admin page in the suite. */}
      <div style={{ minHeight: "100vh", background: BG_PAGE, color: TEXT_MAIN, fontFamily: "'Outfit', sans-serif" }}>

        {/* ── Sticky nav ──────────────────────────────────────────
            On dark the nav was almost invisible against "#080f18".
            On white we use a white-with-border bar, giving a clean
            separation between the breadcrumb and the page content. */}
        <div style={{
          position: "sticky", top: 0, zIndex: 30,
          padding: "12px 24px",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          background: "rgba(255,255,255,0.92)", backdropFilter: "blur(12px)",
          borderBottom: `1.5px solid ${BORDER}`,
          boxShadow: "0 1px 8px rgba(26,58,107,0.06)",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <button onClick={() => navigate("/admin/dashboard")}
              style={{
                display: "flex", alignItems: "center", gap: 5, fontSize: 13,
                color: TEXT_MID, background: "none", border: "none", cursor: "pointer",
                transition: "color .15s", fontFamily: "'Outfit',sans-serif",
              }}
              onMouseEnter={e => e.currentTarget.style.color = NAVY}
              onMouseLeave={e => e.currentTarget.style.color = TEXT_MID}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="15 18 9 12 15 6"/>
              </svg>
              Dashboard
            </button>
            <span style={{ color: BORDER, fontWeight: 300 }}>/</span>
            <span style={{ fontSize: 13, fontWeight: 600, color: TEXT_MAIN }}>Assign Tickets</span>
          </div>

          {/* Refresh button — white card with hover, same as AdminProperties */}
          <button onClick={fetchData} style={{
            display: "flex", alignItems: "center", gap: 6, fontSize: 13,
            color: TEXT_MID, padding: "6px 12px", borderRadius: 9,
            background: "#f8f9fb", border: `1.5px solid ${BORDER}`,
            cursor: "pointer", transition: "all .15s", fontFamily: "'Outfit',sans-serif",
          }}
            onMouseEnter={e => { e.currentTarget.style.color = NAVY; e.currentTarget.style.borderColor = "rgba(74,144,217,0.3)"; e.currentTarget.style.background = "rgba(74,144,217,0.07)"; }}
            onMouseLeave={e => { e.currentTarget.style.color = TEXT_MID; e.currentTarget.style.borderColor = BORDER; e.currentTarget.style.background = "#f8f9fb"; }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="23 4 23 10 17 10"/>
              <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
            </svg>
            Refresh
          </button>
        </div>

        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 24px" }}>

          {/* Page header */}
          <div className="fade-up" style={{ marginBottom: 28 }}>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: TEXT_MAIN, margin: "0 0 4px" }}>
              Contractor Assignment
            </h1>
            <p style={{ fontSize: 13, color: TEXT_DIM, margin: 0 }}>
              Review tickets and assign or reassign contractors.
            </p>
          </div>

          {/* Stats strip ─────────────────────────────────────────
              The original dark glass cards become white cards with
              light borders, matching the stat cards in AdminDashboard.
              The stat value colours are semantically meaningful:
              blue for total (neutral), red for unassigned (needs action),
              amber for emergency (urgent), green for assigned (done). */}
          <div className="fade-up" style={{
            display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 24,
            animationDelay: "0.05s",
          }}>
            {[
              { label: "Total Tickets", value: stats.total,      color: BLUE,      icon: "🎫" },
              { label: "Unassigned",    value: stats.unassigned,  color: "#dc2626", icon: "⚠️" },
              { label: "Emergency",     value: stats.emergency,   color: "#c2410c", icon: "🚨" },
              { label: "Assigned",      value: stats.assigned,    color: "#059669", icon: "✅" },
            ].map(s => (
              <div key={s.label} style={{
                borderRadius: 14, padding: "16px 18px",
                background: BG_CARD,
                border: `1.5px solid ${BORDER}`,
                boxShadow: "0 2px 8px rgba(26,58,107,0.04)",
              }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                  <span style={{ fontSize: 11, color: TEXT_DIM, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                    {s.label}
                  </span>
                  <span style={{ fontSize: 15 }}>{s.icon}</span>
                </div>
                <span style={{ fontSize: 24, fontWeight: 700, color: s.color }}>{s.value}</span>
              </div>
            ))}
          </div>

          {/* Filter strip ─────────────────────────────────────────
              The original dark glass container becomes a white card
              matching the filter rows in AdminTickets and AdminRoutingRules. */}
          <div className="fade-up" style={{
            borderRadius: 14, padding: 16, marginBottom: 20,
            background: BG_FILTER,
            border: `1.5px solid ${BORDER}`,
            boxShadow: "0 2px 8px rgba(26,58,107,0.04)",
            animationDelay: "0.10s",
          }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>

              {/* Search input */}
              <div style={{ position: "relative", flex: "1 1 220px", maxWidth: 360 }}>
                <svg style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: TEXT_DIM, pointerEvents: "none" }}
                  width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
                <input value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="Search tickets, contractors…"
                  style={{ ...fieldBase, width: "100%", padding: "8px 12px 8px 36px", fontSize: 13 }}
                  onFocus={onFocus} onBlur={onBlur}
                />
              </div>

              {/* Dropdown filters — all use the same light select style */}
              {[
                { val: filterAssigned,  set: setFilterAssigned,  opts: [["all","All Assignment"],["unassigned","Unassigned"],["assigned","Assigned"]] },
                { val: filterPriority,  set: setFilterPriority,  opts: [["all","All Priority"],["emergency","Emergency"],["high","High"],["normal","Normal"]] },
                { val: filterTrade,     set: setFilterTrade,     opts: [["all","All Trades"],["plumbing","Plumbing"],["electrical","Electrical"],["hvac","HVAC"],["roofing","Roofing"],["locksmith","Locksmith"],["pest_control","Pest Control"],["handyman","Handyman"]] },
                { val: filterStatus,    set: setFilterStatus,    opts: [["all","All Status"],...Object.entries(STATUS_LABELS)] },
              ].map(({ val, set: s, opts }, i) => (
                <select key={i} value={val} onChange={e => s(e.target.value)}
                  style={{
                    ...fieldBase, padding: "8px 28px 8px 12px", fontSize: 13,
                    minWidth: 140, cursor: "pointer", appearance: "none",
                    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
                    backgroundRepeat: "no-repeat", backgroundPosition: "right 10px center",
                  }}
                  onFocus={onFocus} onBlur={onBlur}>
                  {opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              ))}

              {/* Clear all filters — only shown when at least one is active */}
              {hasFilters && (
                <button
                  onClick={() => { setSearch(""); setFilterStatus("all"); setFilterPriority("all"); setFilterTrade("all"); setFilterAssigned("all"); }}
                  style={{
                    padding: "8px 14px", borderRadius: 10, fontSize: 12, fontWeight: 600,
                    cursor: "pointer",
                    background: "rgba(220,38,38,0.06)", border: "1px solid rgba(220,38,38,0.18)",
                    color: "#dc2626", transition: "background .15s",
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = "rgba(220,38,38,0.12)"}
                  onMouseLeave={e => e.currentTarget.style.background = "rgba(220,38,38,0.06)"}>
                  Clear
                </button>
              )}
            </div>
            <p style={{ fontSize: 11, color: TEXT_DIM, margin: "10px 0 0" }}>
              Showing {filtered.length} of {tickets.length} tickets
            </p>
          </div>

          {/* Main content area: loading / error / card grid */}
          {loading ? (
            // Loading spinner — navy instead of gold
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "80px 0", gap: 16 }}>
              <svg style={{ animation: "spin 1s linear infinite" }} width="32" height="32"
                viewBox="0 0 24 24" fill="none" stroke={BLUE} strokeWidth="2">
                <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
              </svg>
              <p style={{ fontSize: 13, color: TEXT_DIM }}>Loading tickets…</p>
            </div>
          ) : error ? (
            <div style={{ textAlign: "center", padding: "60px 20px" }}>
              <p style={{ color: "#dc2626", marginBottom: 16, fontSize: 13 }}>{error}</p>
              <button onClick={fetchData} style={{
                padding: "10px 20px", borderRadius: 10, border: "none", cursor: "pointer",
                background: "linear-gradient(135deg,#1a3a6b,#2d5a9e)",
                color: "#fff", fontSize: 13, fontWeight: 700,
                boxShadow: "0 4px 14px rgba(26,58,107,0.2)",
              }}>Retry</button>
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 20px" }}>
              <p style={{ fontSize: 36, marginBottom: 12 }}>🎉</p>
              <p style={{ fontSize: 16, fontWeight: 600, color: TEXT_MAIN, marginBottom: 6 }}>
                No tickets match your filters
              </p>
              <p style={{ fontSize: 13, color: TEXT_DIM }}>Try adjusting your search or filter criteria.</p>
            </div>
          ) : (
            // Ticket card grid — responsive 1/2/3 column layout
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))", gap: 16 }}>
              {filtered.map((ticket, i) => (
                <div key={ticket._id} className="fade-up"
                  style={{ animationDelay: `${Math.min(i * 0.03, 0.3)}s` }}>
                  <TicketCard ticket={ticket} onAssign={setModal} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Assignment modal — rendered outside the scroll container */}
      {modal && (
        <AssignModal
          ticket={modal}
          contractors={contractors}
          token={token}
          onClose={() => setModal(null)}
          onAssigned={handleAssigned}
        />
      )}
    </AdminLayout>
  );
}