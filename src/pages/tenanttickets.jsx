import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import TenantLayout, { GOLD, PlusIcon, ClockIcon, PriorityBadge, StatusBadge } from "./tenantlayout";
import { useToast, ToastContainer } from "../components/Toast";
import { BASE_URL } from "../baseurl";

const BLUE = "#4a90d9";
const NAVY = "#1a3a6b";

// ── Icons ─────────────────────────────────────────────────────────
const CheckIcon    = () => (
  <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17 4 12"/></svg>
);
const ChevronRight = () => (
  <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6"/></svg>
);

// ── Star Rating ───────────────────────────────────────────────────
function StarIcon({ filled }) {
  return (
    <svg width={14} height={14} viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
    </svg>
  );
}

function StarRating({ value, onChange }) {
  const [hover, setHover] = useState(0);
  return (
    <div style={{ display: "flex", gap: 4 }}>
      {[1,2,3,4,5].map(i => (
        <button key={i} onClick={() => onChange(i)}
          onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(0)}
          style={{ background: "none", border: "none", cursor: "pointer", color: i <= (hover || value) ? "#f59e0b" : "#e2e8f0", transition: "color .15s" }}>
          <StarIcon filled={i <= (hover || value)} />
        </button>
      ))}
    </div>
  );
}

// ── Timeline ──────────────────────────────────────────────────────
function Timeline({ steps }) {
  return (
    <div>
      {steps.map((s, i) => (
        <div key={i} style={{ display: "flex", gap: 12 }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div style={{
              width: 20, height: 20, borderRadius: "50%", flexShrink: 0,
              display: "flex", alignItems: "center", justifyContent: "center",
              background: s.done ? "rgba(74,144,217,0.12)" : "#f8f9fb",
              color: s.done ? BLUE : "#cbd5e1",
              border: s.done ? "1px solid rgba(74,144,217,0.3)" : "1.5px solid #e2e8f0",
            }}>
              {s.done
                ? <CheckIcon />
                : <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#e2e8f0", display: "block" }} />
              }
            </div>
            {i < steps.length - 1 && (
              <div style={{ width: 1, height: 24, marginTop: 4, background: s.done ? "rgba(74,144,217,0.2)" : "#f1f5f9" }} />
            )}
          </div>
          <div style={{ paddingBottom: 16 }}>
            <div style={{ fontSize: 12, fontWeight: 500, color: s.done ? "#1a2236" : "#94a3b8" }}>{s.label}</div>
            <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 2 }}>{s.time}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Ticket Card ───────────────────────────────────────────────────
function TicketCard({ ticket, onClick, isSelected }) {
  return (
    <div
      onClick={() => onClick(ticket)}
      className="ticket-card"
      style={{
        background: isSelected ? "rgba(74,144,217,0.05)" : "#fff",
        border: isSelected ? "1.5px solid rgba(74,144,217,0.35)" : "1.5px solid #e2e8f0",
        borderRadius: 16, padding: "16px 18px", marginBottom: 12,
        cursor: "pointer",
        boxShadow: isSelected
          ? "0 4px 20px rgba(26,58,107,0.10)"
          : "0 2px 8px rgba(26,58,107,0.05)",
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: BLUE }}>{ticket.ticket_number || ticket.id}</span>
          <PriorityBadge p={ticket.priority} />
          <StatusBadge s={ticket.status} />
        </div>
        <span style={{ color: "#cbd5e1" }}><ChevronRight /></span>
      </div>
      <div style={{ fontSize: 14, fontWeight: 600, color: "#1a2236", marginBottom: 4 }}>
        {ticket.issue_type || ticket.issue}
      </div>
      <div style={{ fontSize: 12, color: "#64748b", marginBottom: 12, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
        {ticket.description}
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: 11, color: "#94a3b8" }}>
          {ticket.property_id?.property_name || ticket.property || "—"} · {ticket.unit_id?.unit_number || ticket.unit || "—"}
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: "#94a3b8" }}>
          <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z"/><path d="M12 6v6l4 2"/>
          </svg>
          <span>{ticket.updated || new Date(ticket.updatedAt).toLocaleDateString()}</span>
        </div>
      </div>
      {ticket.status === "completed" && !ticket.rating && (
        <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid #f1f5f9" }}>
          <button style={{ fontSize: 11, color: BLUE, background: "none", border: "none", cursor: "pointer" }}>⭐ Rate this service</button>
        </div>
      )}
    </div>
  );
}

// ── Timeline builder ──────────────────────────────────────────────
const STATUS_STEPS = [
  { key: "submitted",           label: "Submitted"            },
  { key: "under_review",        label: "Under Review"         },
  { key: "assigned",            label: "Contractor Assigned"  },
  { key: "contractor_notified", label: "Contractor Notified"  },
  { key: "accepted",            label: "Accepted"             },
  { key: "scheduled",           label: "Scheduled"            },
  { key: "in_progress",         label: "In Progress"          },
  { key: "waiting_on_parts",    label: "Waiting on Parts"     },
  { key: "waiting_on_approval", label: "Waiting on Approval"  },
  { key: "completed",           label: "Completed"            },
  { key: "closed",              label: "Closed"               },
];

function buildTimeline(ticket) {
  const currentIndex = STATUS_STEPS.findIndex(s => s.key === ticket.status);
  return STATUS_STEPS
    .filter((_, i) => i <= Math.max(currentIndex, 0))
    .map((s, i) => ({
      label: s.label,
      done:  i < currentIndex || s.key === ticket.status,
      time:  s.key === ticket.status
               ? new Date(ticket.updatedAt).toLocaleString()
               : s.key === "submitted"
                 ? new Date(ticket.createdAt).toLocaleString()
                 : "",
    }));
}

// ── Ticket Detail ─────────────────────────────────────────────────
function TicketDetail({ ticket, onClose, onRate }) {
  const [rating, setRating] = useState(ticket.rating || 0);
  const [rated,  setRated]  = useState(!!ticket.rating);
  const handleRate = (v) => { setRating(v); setRated(true); onRate(ticket._id, v); };

  const timelineSteps = buildTimeline(ticket);

  return (
    <div className="animate-slide-in" style={{
      background: "#fff",
      border: "1.5px solid #e2e8f0",
      borderRadius: 18,
      overflow: "hidden",
      boxShadow: "0 4px 32px rgba(26,58,107,0.10)",
    }}>
      {/* Header */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "14px 18px", borderBottom: "1.5px solid #f1f5f9",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: BLUE }}>
            {ticket.ticket_number || ticket.id}
          </span>
          <StatusBadge s={ticket.status} />
        </div>
        <button onClick={onClose} style={{
          width: 26, height: 26, borderRadius: 8,
          background: "#f8f9fb", border: "1.5px solid #e2e8f0",
          display: "flex", alignItems: "center", justifyContent: "center",
          cursor: "pointer", color: "#94a3b8",
        }}>
          <svg width={11} height={11} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div style={{ padding: 18, overflowY: "auto", maxHeight: "calc(100vh - 220px)" }}>

        {/* Issue info */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 15, fontWeight: 600, color: "#1a2236", marginBottom: 8 }}>
            {ticket.issue_type || ticket.issue}
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
            <PriorityBadge p={ticket.priority} />
            <span style={{ fontSize: 11, color: "#94a3b8" }}>
              {ticket.property_id?.property_name || ticket.property || "—"} · {ticket.unit_id?.unit_number || ticket.unit || "—"}
            </span>
          </div>
          <p style={{ fontSize: 12, color: "#64748b", lineHeight: 1.6 }}>{ticket.description}</p>
        </div>

        {/* Contractor */}
        <div style={{
          background: "rgba(74,144,217,0.05)", border: "1px solid rgba(74,144,217,0.15)",
          borderRadius: 12, padding: "12px 14px", marginBottom: 16,
        }}>
          <div style={{ fontSize: 10, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>
            Assigned Contractor
          </div>
          <div style={{ fontSize: 13, color: "#1a2236", fontWeight: 500 }}>
            {ticket.assigned_contractor_id?.company_name
              || ticket.assigned_contractor_id?.contact_name
              || ticket.contractor
              || "Not yet assigned"}
          </div>
        </div>

        {/* Timeline */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 10, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 12 }}>
            Status Timeline
          </div>
          <Timeline steps={timelineSteps} />
        </div>

        {/* Rating */}
        {(ticket.status === "completed" || ticket.status === "closed") && (
          <div style={{
            background: "rgba(245,158,11,0.05)", border: "1px solid rgba(245,158,11,0.18)",
            borderRadius: 12, padding: "12px 14px",
          }}>
            <div style={{ fontSize: 10, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8 }}>
              Rate This Service
            </div>
            {rated
              ? (
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <StarRating value={rating} onChange={() => {}} />
                  <span style={{ fontSize: 11, color: "#059669" }}>Thanks for your feedback!</span>
                </div>
              ) : (
                <>
                  <StarRating value={rating} onChange={handleRate} />
                  <p style={{ fontSize: 11, color: "#94a3b8", marginTop: 6 }}>Tap to rate your experience</p>
                </>
              )
            }
          </div>
        )}
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────
export default function TenantTickets() {
  const navigate = useNavigate();
  const { toasts, toast, removeToast } = useToast();

  const [tickets,        setTickets]        = useState([]);
  const [loading,        setLoading]        = useState(true);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [filter,         setFilter]         = useState("All");

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        setLoading(true);
        const token   = localStorage.getItem("token");
        const profile = JSON.parse(localStorage.getItem("profile"));
        const tenantId = profile._id || "";
        const res = await fetch(`${BASE_URL}/tickets/tenant/${tenantId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Failed to load tickets");
        setTickets(await res.json());
      } catch (err) {
        toast(err.message || "Could not load tickets", "error");
      } finally {
        setLoading(false);
      }
    };
    fetchTickets();
  }, []);

  const openCount = tickets.filter(t => !["completed","closed"].includes(t.status)).length;

  const filterOptions = ["All","Open","In Progress","Completed","Closed"];
  const filteredTickets =
    filter === "All"         ? tickets :
    filter === "Open"        ? tickets.filter(t => ["submitted","under_review","assigned","contractor_notified"].includes(t.status)) :
    filter === "In Progress" ? tickets.filter(t => ["accepted","scheduled","in_progress","waiting_on_parts","waiting_on_approval"].includes(t.status)) :
    filter === "Completed"   ? tickets.filter(t => t.status === "completed") :
                               tickets.filter(t => t.status === "closed");

  const handleRate = (id, rating) =>
    setTickets(prev => prev.map(t => t._id === id ? { ...t, rating } : t));

  return (
    <TenantLayout openCount={openCount}>
      <div className="animate-fade-up">

        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 22 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: "#1a2236", margin: 0 }}>My Tickets</h1>
            <p style={{ fontSize: 13, color: "#94a3b8", marginTop: 4 }}>{tickets.length} total · {openCount} open</p>
          </div>
          <button onClick={() => navigate("/tenant/submit")} style={{
            display: "flex", alignItems: "center", gap: 8, padding: "10px 18px", borderRadius: 10,
            background: "linear-gradient(135deg, #1a3a6b, #2d5a9e)", color: "#fff",
            fontSize: 13, fontWeight: 600, border: "none", cursor: "pointer",
            boxShadow: "0 4px 14px rgba(26,58,107,0.2)", transition: "background .2s, box-shadow .2s",
          }}
            onMouseEnter={e => { e.currentTarget.style.background = "linear-gradient(135deg,#22497f,#3567b5)"; e.currentTarget.style.boxShadow = "0 6px 20px rgba(26,58,107,0.28)"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "linear-gradient(135deg,#1a3a6b,#2d5a9e)"; e.currentTarget.style.boxShadow = "0 4px 14px rgba(26,58,107,0.2)"; }}
          >
            <PlusIcon /> New Request
          </button>
        </div>

        {/* Filters */}
        <div style={{ display: "flex", gap: 8, marginBottom: 18, flexWrap: "wrap" }}>
          {filterOptions.map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`filter-btn ${filter === f ? "active" : ""}`}
              style={{
                padding: "7px 14px", borderRadius: 10, fontSize: 12, fontWeight: 500, cursor: "pointer",
                background: filter === f ? "rgba(74,144,217,0.10)" : "#fff",
                border: filter === f ? "1.5px solid rgba(74,144,217,0.3)" : "1.5px solid #e2e8f0",
                color: filter === f ? NAVY : "#64748b",
                boxShadow: filter === f ? "none" : "0 1px 4px rgba(26,58,107,0.05)",
              }}>
              {f}
            </button>
          ))}
        </div>

        {/* Grid */}
        <div style={{ display: "grid", gridTemplateColumns: selectedTicket ? "1fr 420px" : "1fr", gap: 16 }}>
          <div>
            {loading
              ? (
                <div style={{ textAlign: "center", padding: "48px 0", color: "#94a3b8", fontSize: 13 }}>
                  Loading tickets…
                </div>
              )
              : filteredTickets.length === 0
                ? (
                  <div style={{
                    textAlign: "center", padding: "48px 0",
                    background: "#fff", border: "1.5px solid #e2e8f0", borderRadius: 16,
                    boxShadow: "0 2px 8px rgba(26,58,107,0.05)",
                  }}>
                    <div style={{ fontSize: 32, marginBottom: 12 }}>🎉</div>
                    <p style={{ fontSize: 13, color: "#94a3b8" }}>No tickets in this category</p>
                  </div>
                )
                : filteredTickets.map(t => (
                    <TicketCard
                      key={t._id} ticket={t}
                      isSelected={selectedTicket?._id === t._id}
                      onClick={(tk) => setSelectedTicket(prev => prev?._id === tk._id ? null : tk)}
                    />
                  ))
            }
          </div>

          {selectedTicket && (
            <TicketDetail
              ticket={selectedTicket}
              onClose={() => setSelectedTicket(null)}
              onRate={handleRate}
            />
          )}
        </div>
      </div>

      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </TenantLayout>
  );
}