import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import TenantLayout, { GOLD, PlusIcon, ClockIcon, PriorityBadge, StatusBadge } from "./tenantlayout";
import { useToast, ToastContainer } from "../components/Toast";
import { BASE_URL } from "../baseurl";

// ── Stat Card ─────────────────────────────────────────────────────
function StatCard({ icon, num, label, accent }) {
  return (
    <div style={{
      background: "rgba(19,29,46,0.7)", border: "1px solid rgba(255,255,255,0.07)",
      borderRadius: 16, padding: "18px 20px", backdropFilter: "blur(12px)"
    }}>
      <div style={{
        width: 36, height: 36, borderRadius: 10, marginBottom: 14,
        display: "flex", alignItems: "center", justifyContent: "center",
        background: `${accent}18`, color: accent, border: `1px solid ${accent}30`
      }}>{icon}</div>
      <div style={{ fontSize: 26, fontWeight: 700, color: "#f1f5f9" }}>{num}</div>
      <div style={{ fontSize: 11, color: "#475569", marginTop: 4 }}>{label}</div>
    </div>
  );
}

// ── Ticket Card ───────────────────────────────────────────────────
function TicketCard({ ticket, onClick }) {
  return (
    <div onClick={() => onClick(ticket)} className="ticket-card" style={{
      background: "rgba(19,29,46,0.6)", border: "1px solid rgba(255,255,255,0.07)",
      borderRadius: 16, padding: "16px 18px", marginBottom: 12,
      cursor: "pointer", backdropFilter: "blur(10px)"
    }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: GOLD }}>{ticket.ticket_number}</span>
          <PriorityBadge p={ticket.priority} />
          <StatusBadge s={ticket.status} />
        </div>
      </div>
      <div style={{ fontSize: 14, fontWeight: 600, color: "#e2e8f0", marginBottom: 4 }}>{ticket.issue_type}</div>
      <div style={{ fontSize: 12, color: "#475569", marginBottom: 12, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
        {ticket.description}
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: 11, color: "#334155" }}>
          {ticket.property_id?.property_name || "—"} · {ticket.unit_id?.unit_number || "—"}
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: "#334155" }}>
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

  const [tickets,      setTickets]      = useState([]);
  const [profile,      setProfile]      = useState(null);
  const [tenant,       setTenant]       = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [loading,      setLoading]      = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const token    = localStorage.getItem("token");
        const user = JSON.parse(localStorage.getItem("user") || "{}");
        const profile = JSON.parse(localStorage.getItem("profile"));
       
        let userId=user._id
  const tenantId = profile._id
  

        const [userRes, tenantRes, ticketRes] = await Promise.all([
          fetch(`${BASE_URL}/users/${userId}`,     { headers: { Authorization: `Bearer ${token}` } }),
          fetch(`${BASE_URL}/tenants/${tenantId}`, { headers: { Authorization: `Bearer ${token}` } }),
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

        // notifications for this user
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
  const openCount      = tickets.filter(t => !["completed","closed"].includes(t.status)).length;
  const completedCount = tickets.filter(t =>  ["completed","closed"].includes(t.status)).length;
  const emergencyCount = tickets.filter(t => t.priority === "emergency" && !["completed","closed"].includes(t.status)).length;
  const emergencyTicket = tickets.find(t => t.priority === "emergency" && !["completed","closed"].includes(t.status));

  const firstName      = profile?.name?.split(" ")[0] || "there";
  const propertyName   = tenant?.property_id?.property_name || "—";
  const unitNumber     = tenant?.unit_id?.unit_number        || "—";
  const leaseStatus    = tenant?.lease_status                || "active";
  const today          = new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });

  // recent notifications as "messages" preview
  const recentNotifs = notifications.slice(0, 2);

  return (
    <TenantLayout openCount={openCount}>
      <div className="animate-fade-up">

        {/* Header */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 22 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: "#f1f5f9", margin: 0 }}>
              {loading ? "Welcome back 👋" : `Welcome back, ${firstName} 👋`}
            </h1>
            <p style={{ fontSize: 13, color: "#475569", marginTop: 4 }}>
              {loading ? "Loading…" : `Unit ${unitNumber} · ${propertyName} · ${today}`}
            </p>
          </div>
          <button onClick={() => navigate("/tenant/submit")} className="gold-glow" style={{
            display: "flex", alignItems: "center", gap: 8, padding: "10px 18px", borderRadius: 12,
            background: "linear-gradient(135deg, #C9A85C, #b8964a)", color: "#fff",
            fontSize: 13, fontWeight: 600, border: "none", cursor: "pointer"
          }}>
            <PlusIcon /> New Request
          </button>
        </div>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginBottom: 22 }}>
          <StatCard
            icon={<svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 0 0-2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3a2 2 0 0 0 0-4V7a2 2 0 0 0-2-2H5z"/></svg>}
            accent={GOLD} num={loading ? "—" : tickets.length} label="Total Tickets"
          />
          <StatCard
            icon={<svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12,6 12,12 16,14"/></svg>}
            accent="#fbbf24" num={loading ? "—" : openCount} label="Open"
          />
          <StatCard
            icon={<svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><polyline points="20,6 9,17 4,12"/></svg>}
            accent="#34d399" num={loading ? "—" : completedCount} label="Completed"
          />
        </div>

        {/* Emergency alert */}
        {!loading && emergencyCount > 0 && (
          <div style={{
            background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)",
            borderRadius: 14, padding: "14px 18px", marginBottom: 20,
            display: "flex", alignItems: "flex-start", gap: 12
          }}>
            <div style={{ width: 32, height: 32, borderRadius: 9, background: "rgba(239,68,68,0.15)", display: "flex", alignItems: "center", justifyContent: "center", color: "#f87171", flexShrink: 0 }}>
              <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
              </svg>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#f87171", marginBottom: 3 }}>Emergency Ticket Active</div>
              <div style={{ fontSize: 12, color: "#64748b" }}>
                {emergencyTicket
                  ? `Your ${emergencyTicket.issue_type} report (${emergencyTicket.ticket_number}) is being handled. Status: ${emergencyTicket.status.replace(/_/g, " ")}.`
                  : "An emergency ticket is being handled. A contractor has been notified."}
              </div>
            </div>
            <button onClick={() => navigate("/tenant/tickets")} style={{ fontSize: 11, color: "#f87171", background: "none", border: "none", cursor: "pointer", whiteSpace: "nowrap" }}>
              View →
            </button>
          </div>
        )}

        {/* Recent tickets + notifications */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 18 }}>

          {/* Recent tickets */}
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <h2 style={{ fontSize: 13, fontWeight: 600, color: "#e2e8f0", margin: 0 }}>Recent Tickets</h2>
              <button onClick={() => navigate("/tenant/tickets")} style={{ fontSize: 12, color: GOLD, background: "none", border: "none", cursor: "pointer" }}>View all →</button>
            </div>
            {loading
              ? <div style={{ fontSize: 12, color: "#475569", padding: "16px 0" }}>Loading tickets…</div>
              : tickets.slice(0, 2).map(t => (
                  <TicketCard key={t._id} ticket={t} onClick={() => navigate("/tenant/tickets")} />
                ))
            }
          </div>

          {/* Right column */}
          <div>

            {/* Notifications panel */}
            {/* <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <h2 style={{ fontSize: 13, fontWeight: 600, color: "#e2e8f0", margin: 0 }}>Notifications</h2>
              <button onClick={() => navigate("/tenant/messages")} style={{ fontSize: 12, color: GOLD, background: "none", border: "none", cursor: "pointer" }}>Open →</button>
            </div> */}
            {/* <div style={{ background: "rgba(19,29,46,0.7)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 16, overflow: "hidden", backdropFilter: "blur(10px)" }}>
              {loading
                ? <div style={{ padding: "14px 16px", fontSize: 12, color: "#475569" }}>Loading…</div>
                : recentNotifs.length === 0
                  ? <div style={{ padding: "14px 16px", fontSize: 12, color: "#475569" }}>No notifications yet</div>
                  : recentNotifs.map((n, i) => (
                      <div key={n._id || i} style={{ padding: "12px 14px", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
                          <div style={{ width: 20, height: 20, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, fontWeight: 700, background: "rgba(100,116,139,0.2)", color: "#94a3b8" }}>
                            {n.channel === "email" ? "✉" : n.channel === "sms" ? "💬" : "🔔"}
                          </div>
                          <span style={{ fontSize: 11, fontWeight: 500, color: "#94a3b8", textTransform: "capitalize" }}>{n.channel}</span>
                          <span style={{ fontSize: 10, color: "#334155", marginLeft: "auto" }}>
                            {n.sent_at ? new Date(n.sent_at).toLocaleDateString() : "Pending"}
                          </span>
                        </div>
                        <p style={{ fontSize: 11, color: "#475569", lineHeight: 1.5, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", margin: 0 }}>
                          {n.message}
                        </p>
                      </div>
                    ))
              }
              <button onClick={() => navigate("/tenant/messages")} style={{ width: "100%", padding: "10px 0", fontSize: 11, color: GOLD, background: "none", border: "none", borderTop: "1px solid rgba(255,255,255,0.05)", cursor: "pointer" }}>
                View all notifications →
              </button>
            </div> */}

            {/* Lease info */}
            <div style={{ background: "rgba(19,29,46,0.7)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 16, padding: "14px 16px", marginTop: 12, backdropFilter: "blur(10px)" }}>
              <div style={{ fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 12 }}>Lease Info</div>
              {[
                { label: "Property",   value: loading ? "—" : propertyName },
                { label: "Unit",       value: loading ? "—" : unitNumber   },
                { label: "Status",     value: loading ? "—" : leaseStatus  },
                { label: "Rent due",   value: "1st of month"               },
              ].map((r, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: i < 3 ? "1px solid rgba(255,255,255,0.04)" : "none" }}>
                  <span style={{ fontSize: 11, color: "#475569" }}>{r.label}</span>
                  <span style={{ fontSize: 11, color: "#94a3b8", fontWeight: 500, textTransform: "capitalize" }}>{r.value}</span>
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