import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import TenantLayout, { GOLD, PlusIcon, ClockIcon, PriorityBadge, StatusBadge } from "./tenantlayout";
import { useToast, ToastContainer } from "../components/Toast";
import { BASE_URL } from "../baseurl" // adjust path if needed

// ── Icons ─────────────────────────────────────────────────────────
const CheckIcon    = () => (
  <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17 4 12"/></svg>
);
const ChevronRight = () => (
  <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6"/></svg>
);
const UploadIcon   = () => (
  <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M17 8l-5-5-5 5"/><path d="M12 3v12"/>
  </svg>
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
          style={{ background: "none", border: "none", cursor: "pointer", color: i <= (hover || value) ? GOLD : "#334155", transition: "color .15s" }}>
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
              background: s.done ? "rgba(201,168,92,0.2)" : "rgba(255,255,255,0.04)",
              color: s.done ? GOLD : "#334155",
              border: s.done ? `1px solid rgba(201,168,92,0.4)` : "1px solid rgba(255,255,255,0.08)"
            }}>
              {s.done ? <CheckIcon /> : <span style={{ width: 6, height: 6, borderRadius: "50%", background: "currentColor", display: "block" }} />}
            </div>
            {i < steps.length - 1 && (
              <div style={{ width: 1, height: 24, marginTop: 4, background: s.done ? "rgba(201,168,92,0.3)" : "rgba(255,255,255,0.06)" }} />
            )}
          </div>
          <div style={{ paddingBottom: 16 }}>
            <div style={{ fontSize: 12, fontWeight: 500, color: s.done ? "#e2e8f0" : "#475569" }}>{s.label}</div>
            <div style={{ fontSize: 11, color: "#334155", marginTop: 2 }}>{s.time}</div>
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
        background: isSelected ? "rgba(201,168,92,0.06)" : "rgba(19,29,46,0.6)",
        border: isSelected ? "1px solid rgba(201,168,92,0.3)" : "1px solid rgba(255,255,255,0.07)",
        borderRadius: 16, padding: "16px 18px", marginBottom: 12,
        cursor: "pointer", backdropFilter: "blur(10px)"
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: GOLD }}>{ticket.id}</span>
          <PriorityBadge p={ticket.priority} />
          <StatusBadge s={ticket.status} />
        </div>
        <span style={{ color: "#334155" }}><ChevronRight /></span>
      </div>
      <div style={{ fontSize: 14, fontWeight: 600, color: "#e2e8f0", marginBottom: 4 }}>{ticket.issue}</div>
      <div style={{ fontSize: 12, color: "#475569", marginBottom: 12, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
        {ticket.description}
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: 11, color: "#334155" }}>{ticket.property} · {ticket.unit}</span>
        <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: "#334155" }}>
          <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z"/><path d="M12 6v6l4 2"/></svg>
          <span>{ticket.updated}</span>
        </div>
      </div>
      {ticket.status === "completed" && !ticket.rating && (
        <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid rgba(255,255,255,0.05)" }}>
          <button style={{ fontSize: 11, color: GOLD, background: "none", border: "none", cursor: "pointer" }}>⭐ Rate this service</button>
        </div>
      )}
    </div>
  );
}

// ── Ticket Detail ─────────────────────────────────────────────────
// ── Build timeline from real ticket status ────────────────────────
const STATUS_STEPS = [
    { key: "submitted",            label: "Submitted" },
    { key: "under_review",         label: "Under Review" },
    { key: "assigned",             label: "Contractor Assigned" },
    { key: "contractor_notified",  label: "Contractor Notified" },
    { key: "accepted",             label: "Accepted" },
    { key: "scheduled",            label: "Scheduled" },
    { key: "in_progress",          label: "In Progress" },
    { key: "waiting_on_parts",     label: "Waiting on Parts" },
    { key: "waiting_on_approval",  label: "Waiting on Approval" },
    { key: "completed",            label: "Completed" },
    { key: "closed",               label: "Closed" },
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
  
  function TicketDetail({ ticket, onClose, onRate }) {
    const [rating, setRating] = useState(ticket.rating || 0);
    const [rated,  setRated]  = useState(!!ticket.rating);
    const handleRate = (v) => { setRating(v); setRated(true); onRate(ticket._id, v); };
  
    const timelineSteps = buildTimeline(ticket);

  return (
    <div className="animate-slide-in" style={{
      background: "rgba(19,29,46,0.88)", border: "1px solid rgba(201,168,92,0.2)",
      borderRadius: 18, overflow: "hidden", backdropFilter: "blur(20px)",
      boxShadow: "0 0 40px rgba(201,168,92,0.08)"
    }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 18px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: GOLD }}>{ticket.id}</span>
          <StatusBadge s={ticket.status} />
        </div>
        <button onClick={onClose} style={{
          width: 26, height: 26, borderRadius: 8, background: "rgba(255,255,255,0.04)",
          border: "1px solid rgba(255,255,255,0.08)", display: "flex", alignItems: "center",
          justifyContent: "center", cursor: "pointer", color: "#64748b"
        }}>
          <svg width={11} height={11} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round"><path d="M18 6L6 18M6 6l12 12" /></svg>
        </button>
      </div>
      <div style={{ padding: 18, overflowY: "auto", maxHeight: "calc(100vh - 220px)" }}>
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 15, fontWeight: 600, color: "#f1f5f9", marginBottom: 8 }}>{ticket.issue}</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
            <PriorityBadge p={ticket.priority} />
            <span style={{ fontSize: 11, color: "#475569" }}>{ticket.property} · {ticket.unit}</span>
          </div>
          <p style={{ fontSize: 12, color: "#64748b", lineHeight: 1.6 }}>{ticket.description}</p>
        </div>

        <div style={{ background: "rgba(201,168,92,0.05)", border: "1px solid rgba(201,168,92,0.15)", borderRadius: 12, padding: "12px 14px", marginBottom: 16 }}>
          <div style={{ fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Assigned Contractor</div>
          <div style={{ fontSize: 13, color: "#e2e8f0", fontWeight: 500 }}>
  {ticket.assigned_contractor_id?.company_name || ticket.assigned_contractor_id?.contact_name || "Not yet assigned"}
</div>
        </div>

        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 12 }}>Status Timeline</div>
          <Timeline steps={timelineSteps} />
        </div>

        {(ticket.status === "completed" || ticket.status === "closed") && (
          <div style={{ background: "rgba(201,168,92,0.05)", border: "1px solid rgba(201,168,92,0.15)", borderRadius: 12, padding: "12px 14px" }}>
            <div style={{ fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8 }}>Rate This Service</div>
            {rated
              ? <div style={{ display: "flex", alignItems: "center", gap: 8 }}><StarRating value={rating} onChange={() => {}} /><span style={{ fontSize: 11, color: "#34d399" }}>Thanks for your feedback!</span></div>
              : <><StarRating value={rating} onChange={handleRate} /><p style={{ fontSize: 11, color: "#334155", marginTop: 6 }}>Tap to rate your experience</p></>
            }
          </div>
        )}
{/* {ticket.status !== "completed" && ticket.status !== "closed" && (
          <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 12, padding: "12px 14px" }}>
            <div style={{ fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8 }}>Add Photos</div>
            <div style={{
              border: "1px dashed rgba(201,168,92,0.25)", borderRadius: 10, padding: 16,
              textAlign: "center", cursor: "pointer"
            }}>
              <div style={{ color: "#334155", display: "flex", justifyContent: "center", marginBottom: 6 }}><UploadIcon /></div>
              <p style={{ fontSize: 11, color: "#475569" }}>Upload additional photos</p>
            </div>
          </div>
        )} */}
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
          const user = JSON.parse(localStorage.getItem("user") || "{}");
          const token = localStorage.getItem("token");
          const profile = JSON.parse(localStorage.getItem("profile"));
       
          const tenantId = profile._id || "";
          const res = await fetch(`${BASE_URL}/tickets/tenant/${tenantId}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
  
          if (!res.ok) throw new Error("Failed to load tickets");
  
          const data = await res.json();
          setTickets(data);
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
    setTickets(prev => prev.map(t => t.id === id ? { ...t, rating } : t));

  return (
    <TenantLayout openCount={openCount}>
      <div className="animate-fade-up">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 22 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: "#f1f5f9", margin: 0 }}>My Tickets</h1>
            <p style={{ fontSize: 13, color: "#475569", marginTop: 4 }}>{tickets.length} total · {openCount} open</p>
          </div>
          <button onClick={() => navigate("/tenant/submit")} className="gold-glow" style={{
            display: "flex", alignItems: "center", gap: 8, padding: "10px 18px", borderRadius: 12,
            background: "linear-gradient(135deg, #C9A85C, #b8964a)", color: "#fff",
            fontSize: 13, fontWeight: 600, border: "none", cursor: "pointer"
          }}>
            <PlusIcon /> New Request
          </button>
        </div>

        <div style={{ display: "flex", gap: 8, marginBottom: 18, flexWrap: "wrap" }}>
          {filterOptions.map(f => (
            <button key={f} onClick={() => setFilter(f)} className={`filter-btn ${filter===f?"active":""}`}
              style={{
                padding: "7px 14px", borderRadius: 10, fontSize: 12, fontWeight: 500, cursor: "pointer",
                background: filter===f ? "rgba(201,168,92,0.15)" : "rgba(255,255,255,0.04)",
                border: filter===f ? "1px solid rgba(201,168,92,0.35)" : "1px solid rgba(255,255,255,0.07)",
                color: filter===f ? GOLD : "#64748b"
              }}>
              {f}
            </button>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: selectedTicket ? "1fr 420px" : "1fr", gap: 16 }}>
        <div>
          {loading
            ? <div style={{ textAlign: "center", padding: "48px 0", color: "#475569", fontSize: 13 }}>Loading tickets…</div>
            : filteredTickets.length === 0
              ? <div style={{ textAlign: "center", padding: "48px 0", color: "#334155" }}><div style={{ fontSize: 32, marginBottom: 12 }}>🎉</div><p style={{ fontSize: 13 }}>No tickets in this category</p></div>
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