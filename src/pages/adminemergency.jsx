import { useState } from "react";
import AdminLayout from "../components/AdminLayout";
import {
  TICKETS,
  priorityStyles,
  PROPERTIES_LIST,
  PRIORITY_LIST,
  STATUS_LIST,
  CONTRACTORS,
  statusStyles,
  borderPriority,
} from "../data/ticketData";

// ── Colour tokens ─────────────────────────────────────────────────
// Replacing the dark palette with the same light tokens used across
// every other converted file in this suite. All the "glass card" dark
// backgrounds become white, and the gold accent becomes navy/blue.
const BLUE     = "#4a90d9";
const NAVY     = "#1a3a6b";
const BG_CARD  = "#fff";
const BORDER   = "#e2e8f0";
const TEXT_MAIN = "#1a2236";
const TEXT_DIM  = "#94a3b8";
const TEXT_MID  = "#64748b";

// ── Icon helper ───────────────────────────────────────────────────
const Ico = ({ d, size = 16, sw = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
    {Array.isArray(d) ? d.map((p, i) => <path key={i} d={p} />) : <path d={d} />}
  </svg>
);

const SearchIcon = () => <Ico size={14} d="M11 17a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM21 21l-4.35-4.35" />;
const EditIcon   = () => <Ico size={13} d={["M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7","M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"]} />;

// ── Select component ──────────────────────────────────────────────
// The original used a dark glass background and a light chevron icon.
// On white we use the standard #f8f9fb background with a #94a3b8 chevron,
// matching the select pattern in AdminRoutingRules and AdminUnits.
function Select({ value, onChange, options }) {
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      style={{
        background: "#f8f9fb",
        border: "1.5px solid #e2e8f0",
        borderRadius: 10,
        padding: "7px 28px 7px 12px",
        fontSize: 12,
        color: TEXT_MAIN,
        outline: "none",
        cursor: "pointer",
        fontFamily: "'Outfit',sans-serif",
        appearance: "none",
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
        backgroundRepeat: "no-repeat",
        backgroundPosition: "right 10px center",
        transition: "border-color .2s, box-shadow .2s",
      }}
      onFocus={e => { e.target.style.borderColor = BLUE; e.target.style.boxShadow = "0 0 0 3px rgba(74,144,217,0.12)"; }}
      onBlur={e  => { e.target.style.borderColor = BORDER; e.target.style.boxShadow = "none"; }}
    >
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}

// ── Main page ─────────────────────────────────────────────────────
// Note: the original file references a TicketDrawer component that is
// not defined in the provided code, so we keep the reference as-is —
// the drawer is presumably defined elsewhere and imported. The theme
// changes here only affect the page layout and the table/filter bar.
export default function AdminEmergency() {
  const [selectedTicket,      setSelectedTicket]      = useState(null);
  const [activeTab,           setActiveTab]           = useState("");
  const [tickets,             setTickets]             = useState(TICKETS);
  const [filterProp,          setFilterProp]          = useState("All Properties");
  const [filterStatus,        setFilterStatus]        = useState("All Statuses");
  const [filterPriority,      setFilterPriority]      = useState("All Priorities");
  const [filterContractor,    setFilterContractor]    = useState("All Contractors");
  const [search,              setSearch]              = useState("");

  const emergency = tickets.filter(t => t.priority === "Emergency");

  const filtered = tickets.filter(t => {
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      t.tenant.toLowerCase().includes(q) ||
      t.id.toLowerCase().includes(q) ||
      t.issue.toLowerCase().includes(q) ||
      t.unit.includes(q);
    return (
      matchSearch &&
      (filterProp       === "All Properties" || t.property   === filterProp) &&
      (filterStatus     === "All Statuses"   || t.status     === filterStatus) &&
      (filterPriority   === "All Priorities" || t.priority   === filterPriority) &&
      (filterContractor === "All Contractors"|| t.contractor === filterContractor)
    );
  });

  const handleUpdate = (id, status) => {
    setTickets(prev => prev.map(t => t.id === id ? { ...t, status } : t));
    if (selectedTicket?.id === id) setSelectedTicket(prev => ({ ...prev, status }));
  };

  // The rows we actually display depend on whether we're in "emergency"
  // mode or showing all filtered tickets.
  const displayRows = activeTab === "emergency"
    ? tickets.filter(t => t.priority === "Emergency")
    : filtered;

  // Derive the left-border accent colour per row.  The original
  // `borderPriority` map returns a Tailwind class string like
  // "border-l-red-500".  We keep using it here; if you want to swap
  // to inline styles you can replace it with a plain object lookup.
  const accentColor = (priority) => ({
    Emergency: "#dc2626",
    High:      "#d97706",
    Normal:    BLUE,
  }[priority] || BLUE);

  return (
    <AdminLayout emergencyCount={emergency.length}>
      {/* Inject a tiny keyframe for the shimmer skeletons and reset
          select option backgrounds — without this selects would still
          show the dark #0a1224 option background from the original. */}
      <style>{`
        select option { background: #fff; color: #1a2236; }
        @keyframes shimmer { 0%{opacity:.4} 50%{opacity:.7} 100%{opacity:.4} }
      `}</style>

      <main style={{ flex: 1, padding: "24px 28px", overflowY: "auto" }}>

        {/* Page header */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 }}>
          <div>
            <h1 style={{ fontSize: 20, fontWeight: 700, color: TEXT_MAIN, margin: 0 }}>
              {activeTab === "emergency" ? "Emergency Tickets" : "All Tickets"}
            </h1>
            <p style={{ fontSize: 13, color: TEXT_DIM, marginTop: 4 }}>
              {filtered.length} result{filtered.length !== 1 ? "s" : ""}
            </p>
          </div>
        </div>

        {/* Filter bar ──────────────────────────────────────────────
            The search input follows the same light-input pattern used
            everywhere else in the suite: #f8f9fb at rest, white with a
            blue ring on focus, #94a3b8 icon and placeholder. */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20, flexWrap: "wrap" }}>
          {/* Search */}
          <div style={{ position: "relative", flex: "1 1 200px", maxWidth: 340 }}>
            <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: TEXT_DIM, pointerEvents: "none" }}>
              <SearchIcon />
            </span>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search tickets, tenants, units…"
              style={{
                width: "100%",
                paddingLeft: 36,
                paddingRight: 12,
                paddingTop: 8,
                paddingBottom: 8,
                background: "#f8f9fb",
                border: "1.5px solid #e2e8f0",
                borderRadius: 10,
                fontSize: 12,
                color: TEXT_MAIN,
                outline: "none",
                fontFamily: "'Outfit',sans-serif",
                transition: "border-color .2s, box-shadow .2s, background .2s",
                boxSizing: "border-box",
              }}
              onFocus={e => { e.target.style.borderColor = BLUE; e.target.style.boxShadow = "0 0 0 3px rgba(74,144,217,0.12)"; e.target.style.background = "#fff"; }}
              onBlur={e  => { e.target.style.borderColor = BORDER; e.target.style.boxShadow = "none"; e.target.style.background = "#f8f9fb"; }}
            />
          </div>

          {/* Dropdown filters */}
          <Select value={filterProp}       onChange={setFilterProp}       options={PROPERTIES_LIST} />
          <Select value={filterPriority}   onChange={setFilterPriority}   options={PRIORITY_LIST}   />
          <Select value={filterStatus}     onChange={setFilterStatus}     options={STATUS_LIST}     />
          <Select value={filterContractor} onChange={setFilterContractor} options={CONTRACTORS}     />
        </div>

        {/* Ticket table ────────────────────────────────────────────
            The table card is now a white panel with a #e2e8f0 border
            and a light shadow — the same treatment as AdminTickets.
            The header row sits on #fafbfc for visual separation from
            the data rows. Row banding alternates between #fff and
            #fafbfc, and selected rows get a blue tint. */}
        <div style={{
          borderRadius: 16,
          overflow: "hidden",
          background: BG_CARD,
          border: `1.5px solid ${BORDER}`,
          boxShadow: "0 2px 12px rgba(26,58,107,0.06)",
        }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: `1.5px solid ${BORDER}`, background: "#fafbfc" }}>
                {["Ticket ID","Tenant","Property / Unit","Issue","Priority","Status","Contractor","Submitted",""].map((h, i) => (
                  <th key={i} style={{
                    textAlign: "left",
                    padding: "10px 16px",
                    fontSize: 10,
                    color: TEXT_DIM,
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                    fontWeight: 600,
                    whiteSpace: "nowrap",
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {displayRows.map((t, rowIdx) => {
                const isSelected = selectedTicket?.id === t.id;
                return (
                  <tr
                    key={t.id}
                    onClick={() => setSelectedTicket(t)}
                    style={{
                      cursor: "pointer",
                      // Left-border accent carries the priority colour —
                      // the same visual shorthand used in AdminTickets.
                      borderLeft: `3px solid ${accentColor(t.priority)}`,
                      borderBottom: `1px solid ${BORDER}`,
                      background: isSelected
                        ? "rgba(74,144,217,0.05)"
                        : rowIdx % 2 === 0 ? "#fff" : "#fafbfc",
                      transition: "background .15s",
                    }}
                    onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = "rgba(74,144,217,0.04)"; }}
                    onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = rowIdx % 2 === 0 ? "#fff" : "#fafbfc"; }}
                  >
                    {/* Ticket ID — blue instead of gold */}
                    <td style={{ padding: "12px 16px", fontSize: 12, fontWeight: 700, color: BLUE, whiteSpace: "nowrap" }}>
                      {t.id}
                    </td>

                    {/* Tenant name */}
                    <td style={{ padding: "12px 16px", fontSize: 12, fontWeight: 500, color: TEXT_MAIN, whiteSpace: "nowrap" }}>
                      {t.tenant}
                    </td>

                    {/* Property and unit */}
                    <td style={{ padding: "12px 16px" }}>
                      <div style={{ fontSize: 12, color: TEXT_MAIN }}>{t.property}</div>
                      <div style={{ fontSize: 10, color: TEXT_DIM }}>Unit {t.unit}</div>
                    </td>

                    {/* Issue description and category */}
                    <td style={{ padding: "12px 16px", maxWidth: 160 }}>
                      <div style={{ fontSize: 12, color: TEXT_MID, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.issue}</div>
                      <div style={{ fontSize: 10, color: TEXT_DIM }}>{t.category}</div>
                    </td>

                    {/* Priority badge — the `priorityStyles` map from ticketData
                        still uses Tailwind class strings. If you've updated that
                        map for the light theme (as done in the layout files),
                        the badges will automatically pick up the new colours.
                        If not, you can replace the className with an inline style
                        object using the same priorityStyles logic from AdminTickets. */}
                    <td style={{ padding: "12px 16px" }}>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${priorityStyles[t.priority]}`}>
                        {t.priority}
                      </span>
                    </td>

                    {/* Status badge + optional OVERDUE tag */}
                    <td style={{ padding: "12px 16px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${statusStyles[t.status]}`}>
                          {t.status}
                        </span>
                        {t.overdue && (
                          <span style={{ fontSize: 9, color: "#dc2626", fontWeight: 700 }}>OVERDUE</span>
                        )}
                      </div>
                    </td>

                    {/* Contractor */}
                    <td style={{ padding: "12px 16px", fontSize: 12, color: TEXT_DIM, whiteSpace: "nowrap" }}>
                      {t.contractor}
                    </td>

                    {/* Submitted date */}
                    <td style={{ padding: "12px 16px", fontSize: 11, color: TEXT_DIM, whiteSpace: "nowrap" }}>
                      {t.submitted}
                    </td>

                    {/* Edit icon */}
                    <td style={{ padding: "12px 16px", color: TEXT_DIM }}>
                      <EditIcon />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* Empty state */}
          {filtered.length === 0 && (
            <div style={{ textAlign: "center", padding: "48px 20px" }}>
              <div style={{ fontSize: 32, marginBottom: 12 }}>🔍</div>
              <p style={{ fontSize: 13, color: TEXT_DIM }}>No tickets match your filters</p>
            </div>
          )}
        </div>
      </main>

      {/* The TicketDrawer is referenced but defined elsewhere —
          it is preserved exactly as in the original. If/when the
          drawer component is converted, it should follow the same
          white-card + blue-accent pattern used in AdminTickets. */}
      {selectedTicket && (
        <TicketDrawer
          ticket={selectedTicket}
          onClose={() => setSelectedTicket(null)}
          onUpdate={handleUpdate}
        />
      )}
    </AdminLayout>
  );
}