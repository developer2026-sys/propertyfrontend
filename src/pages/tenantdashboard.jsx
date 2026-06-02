import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import TenantLayout, { GOLD, PlusIcon, ClockIcon, PriorityBadge, StatusBadge } from "./tenantlayout";
import { useToast, ToastContainer } from "../components/Toast";
import { BASE_URL } from "../baseurl";

const BLUE  = "#4a90d9";
const NAVY  = "#1a3a6b";

// ── Stat Card ─────────────────────────────────────────────────────
function StatCard({ icon, num, label, accent }) {
  return (
    <div style={{
      background: "#fff",
      border: "1.5px solid #e2e8f0",
      borderRadius: 16,
      padding: "18px 20px",
      boxShadow: "0 2px 12px rgba(26,58,107,0.06)",
    }}>
      <div style={{
        width: 36, height: 36, borderRadius: 10, marginBottom: 14,
        display: "flex", alignItems: "center", justifyContent: "center",
        background: `${accent}18`, color: accent,
        border: `1px solid ${accent}30`,
      }}>{icon}</div>
      <div style={{ fontSize: 26, fontWeight: 700, color: "#1a2236" }}>{num}</div>
      <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 4 }}>{label}</div>
    </div>
  );
}

// ── Ticket Card ───────────────────────────────────────────────────
function TicketCard({ ticket, onClick }) {
  return (
    <div onClick={() => onClick(ticket)} className="ticket-card" style={{
      background: "#fff",
      border: "1.5px solid #e2e8f0",
      borderRadius: 16,
      padding: "16px 18px",
      marginBottom: 12,
      cursor: "pointer",
      boxShadow: "0 2px 8px rgba(26,58,107,0.05)",
      transition: "box-shadow .2s, border-color .2s",
    }}
      onMouseEnter={e => {
        e.currentTarget.style.boxShadow = "0 4px 20px rgba(26,58,107,0.10)";
        e.currentTarget.style.borderColor = "rgba(74,144,217,0.35)";
      }}
      onMouseLeave={e => {
        e.currentTarget.style.boxShadow = "0 2px 8px rgba(26,58,107,0.05)";
        e.currentTarget.style.borderColor = "#e2e8f0";
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: BLUE }}>{ticket.ticket_number}</span>
          <PriorityBadge p={ticket.priority} />
          <StatusBadge s={ticket.status} />
        </div>
      </div>
      <div style={{ fontSize: 14, fontWeight: 600, color: "#1a2236", marginBottom: 4 }}>{ticket.issue_type}</div>
      <div style={{
        fontSize: 12, color: "#64748b", marginBottom: 12,
        overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical",
      }}>
        {ticket.description}
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: 11, color: "#94a3b8" }}>
          {ticket.property_id?.property_name || "—"} · {ticket.unit_id?.unit_number || "—"}
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: "#94a3b8" }}>
          <ClockIcon />
          <span>{new Date(ticket.updatedAt).toLocaleDateString()}</span>
        </div>
      </div>
    </div>
  );
}

// ── Dashboard ─────────────────────────────────────────────────────
export default function TenantDashboard() {
  const navigate = useNavigate();
  const { toasts, toast, removeToast } = useToast();

  const [tickets,       setTickets]       = useState([]);
  const [profile,       setProfile]       = useState(null);
  const [tenant,        setTenant]        = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [loading,       setLoading]       = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const token   = localStorage.getItem("token");
        const user    = JSON.parse(localStorage.getItem("user") || "{}");
        const profile = JSON.parse(localStorage.getItem("profile"));

        const userId   = user._id;
        const tenantId = profile._id;

        const [userRes, tenantRes, ticketRes] = await Promise.all([
          fetch(`${BASE_URL}/users/${userId}`,            { headers: { Authorization: `Bearer ${token}` } }),
          fetch(`${BASE_URL}/tenants/${tenantId}`,        { headers: { Authorization: `Bearer ${token}` } }),
          fetch(`${BASE_URL}/tickets/tenant/${tenantId}`, { headers: { Authorization: `Bearer ${token}` } }),
        ]);

        if (!userRes.ok)   throw new Error("Failed to load user");
        if (!tenantRes.ok) throw new Error("Failed to load tenant");
        if (!ticketRes.ok) throw new Error("Failed to load tickets");

        const [userData, tenantData, ticketData] = await Promise.all([
          userRes.json(), tenantRes.json(), ticketRes.json(),
        ]);

        setProfile(userData);
        setTenant(tenantData);
        setTickets(ticketData);

        const notifRes = await fetch(`${BASE_URL}/notifications/recipient/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (notifRes.ok) setNotifications(await notifRes.json());

      } catch (err) {
        toast(err.message || "Could not load dashboard", "error");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  // ── Derived values ───────────────────────────────────────────────
  const openCount      = tickets.filter(t => !["completed", "closed"].includes(t.status)).length;
  const completedCount = tickets.filter(t =>  ["completed", "closed"].includes(t.status)).length;
  const emergencyCount = tickets.filter(t => t.priority === "emergency" && !["completed", "closed"].includes(t.status)).length;
  const emergencyTicket = tickets.find(t => t.priority === "emergency" && !["completed", "closed"].includes(t.status));

  const firstName    = profile?.name?.split(" ")[0] || "there";
  const propertyName = tenant?.property_id?.property_name || "—";
  const unitNumber   = tenant?.unit_id?.unit_number        || "—";
  const leaseStatus  = tenant?.lease_status                || "active";
  const today        = new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });

  return (
    <TenantLayout openCount={openCount}>
      <style>{CSS}</style>
      <div className="animate-fade-up">

        {/* Header */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 22 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: "#1a2236", margin: 0 }}>
              {loading ? "Welcome back 👋" : `Welcome back, ${firstName} 👋`}
            </h1>
            <p style={{ fontSize: 13, color: "#94a3b8", marginTop: 4 }}>
              {loading ? "Loading…" : `Unit ${unitNumber} · ${propertyName} · ${today}`}
            </p>
          </div>
          <button
            onClick={() => navigate("/tenant/submit")}
            className="primary-btn"
          >
            <PlusIcon /> New Request
          </button>
        </div>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginBottom: 22 }}>
          <StatCard
            icon={<svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 0 0-2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3a2 2 0 0 0 0-4V7a2 2 0 0 0-2-2H5z" /></svg>}
            accent={BLUE} num={loading ? "—" : tickets.length} label="Total Tickets"
          />
          <StatCard
            icon={<svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12,6 12,12 16,14" /></svg>}
            accent="#f59e0b" num={loading ? "—" : openCount} label="Open"
          />
          <StatCard
            icon={<svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><polyline points="20,6 9,17 4,12" /></svg>}
            accent="#10b981" num={loading ? "—" : completedCount} label="Completed"
          />
        </div>

        {/* Emergency alert */}
        {!loading && emergencyCount > 0 && (
          <div style={{
            background: "rgba(239,68,68,0.05)",
            border: "1.5px solid rgba(239,68,68,0.18)",
            borderRadius: 14, padding: "14px 18px", marginBottom: 20,
            display: "flex", alignItems: "flex-start", gap: 12,
          }}>
            <div style={{
              width: 32, height: 32, borderRadius: 9, flexShrink: 0,
              background: "rgba(239,68,68,0.1)", color: "#dc2626",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#dc2626", marginBottom: 3 }}>Emergency Ticket Active</div>
              <div style={{ fontSize: 12, color: "#64748b" }}>
                {emergencyTicket
                  ? `Your ${emergencyTicket.issue_type} report (${emergencyTicket.ticket_number}) is being handled. Status: ${emergencyTicket.status.replace(/_/g, " ")}.`
                  : "An emergency ticket is being handled. A contractor has been notified."}
              </div>
            </div>
            <button onClick={() => navigate("/tenant/tickets")} style={{ fontSize: 11, color: "#dc2626", background: "none", border: "none", cursor: "pointer", whiteSpace: "nowrap" }}>
              View →
            </button>
          </div>
        )}

        {/* Recent tickets + side panel */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 18 }}>

          {/* Recent tickets */}
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <h2 style={{ fontSize: 13, fontWeight: 600, color: "#1a2236", margin: 0 }}>Recent Tickets</h2>
              <button onClick={() => navigate("/tenant/tickets")} style={{ fontSize: 12, color: BLUE, background: "none", border: "none", cursor: "pointer" }}>
                View all →
              </button>
            </div>
            {loading
              ? <div style={{ fontSize: 12, color: "#94a3b8", padding: "16px 0" }}>Loading tickets…</div>
              : tickets.length === 0
                ? (
                  <div style={{
                    background: "#fff", border: "1.5px solid #e2e8f0", borderRadius: 16,
                    padding: "28px 20px", textAlign: "center",
                    boxShadow: "0 2px 8px rgba(26,58,107,0.05)",
                  }}>
                    <div style={{ fontSize: 12, color: "#94a3b8" }}>No tickets yet</div>
                    <button onClick={() => navigate("/tenant/submit")} style={{ marginTop: 10, fontSize: 12, color: BLUE, background: "none", border: "none", cursor: "pointer" }}>
                      Submit your first request →
                    </button>
                  </div>
                )
                : tickets.slice(0, 2).map(t => (
                  <TicketCard key={t._id} ticket={t} onClick={() => navigate("/tenant/tickets")} />
                ))
            }
          </div>

          {/* Right column — Lease Info */}
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <h2 style={{ fontSize: 13, fontWeight: 600, color: "#1a2236", margin: 0 }}>Lease Info</h2>
            </div>
            <div style={{
              background: "#fff",
              border: "1.5px solid #e2e8f0",
              borderRadius: 16,
              overflow: "hidden",
              boxShadow: "0 2px 12px rgba(26,58,107,0.06)",
            }}>
              {/* Card header strip */}
              <div style={{
                padding: "12px 16px",
                background: "linear-gradient(135deg, #1a3a6b, #2d5a9e)",
                display: "flex", alignItems: "center", gap: 10,
              }}>
                <div style={{
                  width: 32, height: 32, borderRadius: 8,
                  background: "rgba(255,255,255,0.15)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" />
                  </svg>
                </div>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: "#fff" }}>{loading ? "—" : propertyName}</div>
                  <div style={{ fontSize: 11, color: "rgba(255,255,255,0.6)" }}>Unit {loading ? "—" : unitNumber}</div>
                </div>
              </div>

              {/* Rows */}
              {[
                { label: "Property",  value: loading ? "—" : propertyName },
                { label: "Unit",      value: loading ? "—" : unitNumber   },
                { label: "Status",    value: loading ? "—" : leaseStatus  },
                { label: "Rent due",  value: "1st of month"               },
              ].map((r, i, arr) => (
                <div key={i} style={{
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  padding: "10px 16px",
                  borderBottom: i < arr.length - 1 ? "1px solid #f1f5f9" : "none",
                  background: i % 2 === 0 ? "#fff" : "#fafbfc",
                }}>
                  <span style={{ fontSize: 11, color: "#94a3b8" }}>{r.label}</span>
                  <span style={{
                    fontSize: 11, fontWeight: 600, color: "#1a2236",
                    textTransform: "capitalize",
                    ...(r.label === "Status" && r.value === "active" ? { color: "#10b981" } : {}),
                  }}>
                    {r.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </TenantLayout>
  );
}

const CSS = `
  @keyframes fadeUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
  .animate-fade-up { animation: fadeUp .5s ease forwards; }

  .primary-btn {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 18px;
    border-radius: 10px;
    background: linear-gradient(135deg, #1a3a6b, #2d5a9e);
    color: #fff;
    font-size: 13px;
    font-weight: 600;
    border: none;
    cursor: pointer;
    box-shadow: 0 4px 14px rgba(26,58,107,0.2);
    transition: box-shadow .2s, background .2s;
  }
  .primary-btn:hover {
    background: linear-gradient(135deg, #22497f, #3567b5);
    box-shadow: 0 6px 20px rgba(26,58,107,0.28);
  }

  .ticket-card { transition: box-shadow .2s, border-color .2s; }
`;