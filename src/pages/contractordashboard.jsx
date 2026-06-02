import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ContractorLayout, { GOLD, BellIcon, PhoneIcon, CheckIcon, PriorityBadge, StatusBadge, STATUS_OPTIONS } from "./Contractorlayout";
import { useToast, ToastContainer } from "../components/Toast";
import { BASE_URL } from "../baseurl";

const BLUE = "#4a90d9";
const NAVY = "#1a3a6b";

// ── Stat card ─────────────────────────────────────────────────────
function StatCard({ icon, iconBg, iconColor, num, label }) {
  return (
    <div style={{
      background: "#fff", border: "1.5px solid #e2e8f0",
      borderRadius: 16, padding: "18px 20px",
      boxShadow: "0 2px 12px rgba(26,58,107,0.06)",
    }}>
      <div style={{ width: 32, height: 32, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 12, background: iconBg, color: iconColor }}>{icon}</div>
      <div style={{ fontSize: 26, fontWeight: 700, color: "#1a2236" }}>{num}</div>
      <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 4 }}>{label}</div>
    </div>
  );
}

// ── Tenant strip ──────────────────────────────────────────────────
function TenantStrip({ ticket }) {
  const tenant   = ticket.tenant_id;
  const name     = tenant?.user_id?.name || "Tenant";
  const unit     = ticket.unit_id?.unit_number        || "—";
  const prop     = ticket.property_id?.property_name   || "—";
  const phone    = tenant?.user_id?.phone              || "—";
  const initials = name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();

  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 10, padding: "10px 12px",
      borderRadius: 10, marginBottom: 12,
      background: "#f8f9fb", border: "1.5px solid #e2e8f0",
    }}>
      <div style={{
        width: 28, height: 28, borderRadius: "50%", flexShrink: 0,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 10, fontWeight: 700,
        background: "rgba(74,144,217,0.12)", color: BLUE,
      }}>{initials}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 500, color: "#1a2236", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{name}</div>
        <div style={{ fontSize: 11, color: "#94a3b8" }}>Unit {unit} · {prop} · {phone}</div>
      </div>
      <div style={{
        width: 24, height: 24, borderRadius: 7, flexShrink: 0,
        display: "flex", alignItems: "center", justifyContent: "center",
        background: "#fff", border: "1.5px solid #e2e8f0", color: "#94a3b8",
      }}>
        <PhoneIcon />
      </div>
    </div>
  );
}

// ── New job card ──────────────────────────────────────────────────
function NewJobCard({ ticket, onAccept, onDecline }) {
  const accentColor =
    ticket.priority === "emergency" ? "#dc2626" :
    ticket.priority === "high"      ? "#d97706" : BLUE;
  const timeAgo = new Date(ticket.createdAt).toLocaleDateString();

  return (
    <div className="job-card" style={{
      background: "#fff", border: "1.5px solid #e2e8f0",
      borderLeft: `4px solid ${accentColor}`,
      borderRadius: 14, padding: "16px 18px", marginBottom: 12,
      boxShadow: "0 2px 8px rgba(26,58,107,0.05)",
    }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: BLUE }}>{ticket.ticket_number}</span>
          <PriorityBadge p={ticket.priority} />
        </div>
        <span style={{ fontSize: 11, color: "#94a3b8" }}>{timeAgo}</span>
      </div>

      <div style={{ fontSize: 14, fontWeight: 600, color: "#1a2236", marginBottom: 6, textTransform: "capitalize" }}>
        {ticket.issue_type?.replace(/_/g, " ")}
      </div>
      <div style={{ fontSize: 12, color: "#64748b", lineHeight: 1.6, marginBottom: 12 }}>
        {ticket.description}
      </div>

      <TenantStrip ticket={ticket} />

      {ticket.priority === "emergency" && (
        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#dc2626", marginBottom: 12 }}>
          <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          Emergency dispatch — respond within 15 min
        </div>
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <button onClick={() => onAccept(ticket._id)} style={{
          display: "flex", alignItems: "center", gap: 6,
          padding: "7px 14px", borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: "pointer",
          background: "rgba(16,185,129,0.08)", color: "#059669", border: "1px solid rgba(16,185,129,0.2)",
          transition: "all .15s",
        }}>
          <CheckIcon /> Accept Job
        </button>
        <button onClick={() => onDecline(ticket._id)} style={{
          padding: "7px 14px", borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: "pointer",
          background: "#f8f9fb", color: "#64748b", border: "1.5px solid #e2e8f0",
          transition: "all .15s",
        }}>
          Decline
        </button>
      </div>
    </div>
  );
}

// ── Active job card ───────────────────────────────────────────────
function ActiveJobCard({ ticket, onStatusUpdate, onComplete }) {
  const [status,   setStatus]   = useState(ticket.status);
  const [updating, setUpdating] = useState(false);

  const handleUpdate = async () => {
    setUpdating(true);
    await onStatusUpdate(ticket._id, status);
    setUpdating(false);
  };

  return (
    <div className="job-card" style={{
      background: "#fff", border: "1.5px solid #e2e8f0",
      borderLeft: `4px solid ${BLUE}`,
      borderRadius: 14, padding: "16px 18px", marginBottom: 12,
      boxShadow: "0 2px 8px rgba(26,58,107,0.05)",
    }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: BLUE }}>{ticket.ticket_number}</span>
          <StatusBadge s={ticket.status} />
        </div>
        <span style={{ fontSize: 11, color: "#94a3b8" }}>Accepted · {new Date(ticket.updatedAt).toLocaleDateString()}</span>
      </div>

      <div style={{ fontSize: 14, fontWeight: 600, color: "#1a2236", marginBottom: 6, textTransform: "capitalize" }}>
        {ticket.issue_type?.replace(/_/g, " ")}
      </div>
      <div style={{ fontSize: 12, color: "#64748b", lineHeight: 1.6, marginBottom: 12 }}>
        {ticket.description}
      </div>

      <TenantStrip ticket={ticket} />

      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
        <span style={{ fontSize: 11, color: "#94a3b8" }}>Update status:</span>
        <select
          value={status} onChange={e => setStatus(e.target.value)}
          style={{
            background: "#f8f9fb", border: "1.5px solid #e2e8f0", borderRadius: 8,
            padding: "5px 10px", fontSize: 12, color: "#1a2236",
            fontFamily: "Outfit, sans-serif", outline: "none", cursor: "pointer",
            transition: "border-color .2s",
          }}
          onFocus={e => e.target.style.borderColor = BLUE}
          onBlur={e  => e.target.style.borderColor = "#e2e8f0"}
        >
          {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.replace(/_/g, " ")}</option>)}
        </select>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <button onClick={handleUpdate} disabled={updating} style={{
          display: "flex", alignItems: "center", gap: 6,
          padding: "7px 14px", borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: "pointer",
          background: updating ? "#f1f5f9" : "rgba(74,144,217,0.08)",
          color: updating ? "#94a3b8" : NAVY,
          border: `1.5px solid ${updating ? "#e2e8f0" : "rgba(74,144,217,0.25)"}`,
          opacity: updating ? 0.6 : 1, transition: "all .15s",
        }}>
          <svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <polyline points="1,4 1,10 7,10"/><path d="M3.51 15a9 9 0 1 0 .49-3.09"/>
          </svg>
          {updating ? "Updating…" : "Update Status"}
        </button>
        <button onClick={() => onComplete(ticket._id)} style={{
          display: "flex", alignItems: "center", gap: 6,
          padding: "7px 14px", borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: "pointer",
          background: "rgba(16,185,129,0.08)", color: "#059669", border: "1px solid rgba(16,185,129,0.2)",
          transition: "all .15s",
        }}>
          <CheckIcon /> Mark Complete
        </button>
      </div>
    </div>
  );
}

// ── Dashboard ─────────────────────────────────────────────────────
export default function ContractorDashboard() {
  const navigate = useNavigate();
  const { toasts, toast, removeToast } = useToast();

  const [profile,   setProfile]   = useState(null);
  const [tickets,   setTickets]   = useState([]);
  const [available, setAvailable] = useState(true);
  const [loading,   setLoading]   = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const token        = localStorage.getItem("token");
        const prof         = JSON.parse(localStorage.getItem("profile") || "{}");
        const contractorId = prof._id || "";

        const [contractorRes, ticketRes] = await Promise.all([
          fetch(`${BASE_URL}/contractors/${contractorId}`, { headers: { Authorization: `Bearer ${token}` } }),
          fetch(`${BASE_URL}/tickets/contractor/${contractorId}`, { headers: { Authorization: `Bearer ${token}` } }),
        ]);

        if (!contractorRes.ok) throw new Error("Failed to load contractor profile");
        if (!ticketRes.ok)     throw new Error("Failed to load tickets");

        setProfile(await contractorRes.json());
        setTickets(await ticketRes.json());
      } catch (err) {
        toast(err.message || "Could not load dashboard", "error");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const newJobs       = tickets.filter(t => ["submitted","under_review","assigned","contractor_notified"].includes(t.status));
  const activeJobs    = tickets.filter(t => ["accepted","in_progress","scheduled","waiting_on_parts","waiting_on_approval"].includes(t.status));
  const completedJobs = tickets.filter(t => ["completed","closed"].includes(t.status));
  const thisMonth     = completedJobs.filter(t => new Date(t.updatedAt).getMonth() === new Date().getMonth()).length;
  const today         = new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });

  const updateStatus = async (ticketId, status) => {
    try {
      const token = localStorage.getItem("token");
      const res   = await fetch(`${BASE_URL}/tickets/${ticketId}/status`, {
        method:  "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body:    JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Failed to update status");
      setTickets(prev => prev.map(t => t._id === ticketId ? { ...t, status } : t));
      toast("Status updated", "success");
    } catch (err) {
      toast(err.message, "error");
    }
  };

  const acceptJob   = (id) => updateStatus(id, "accepted");
  const declineJob  = (id) => updateStatus(id, "rejected");
  const completeJob = (id) => updateStatus(id, "completed");

  return (
    <ContractorLayout profile={profile} newCount={newJobs.length} activeCount={activeJobs.length}>
      <div className="animate-fade-up">

        {/* Header */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 22 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: "#1a2236", margin: 0 }}>
              {loading ? "Contractor Dashboard" : profile?.company_name || "Dashboard"}
            </h1>
            <p style={{ fontSize: 13, color: "#94a3b8", marginTop: 4 }}>
              {loading ? "Loading…" : `${profile?.trade_type || ""} · ${today}`}
            </p>
          </div>
          {/* Availability toggle */}
          <button
            onClick={() => setAvailable(a => !a)}
            style={{
              display: "flex", alignItems: "center", gap: 8,
              padding: "8px 16px", borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: "pointer",
              background: available ? "rgba(16,185,129,0.08)" : "#f8f9fb",
              border: available ? "1.5px solid rgba(16,185,129,0.25)" : "1.5px solid #e2e8f0",
              color: available ? "#059669" : "#64748b",
              transition: "all .2s",
            }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: available ? "#10b981" : "#94a3b8", display: "inline-block" }} />
            {available ? "Available" : "Unavailable"}
          </button>
        </div>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 22, width: "100%" }}>
          <StatCard
            icon={<svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12,6 12,12 16,14"/></svg>}
            iconBg="rgba(74,144,217,0.10)" iconColor={BLUE}
            num={loading ? "—" : activeJobs.length} label="Active Jobs"
          />
          <StatCard
            icon={<svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M18 20V10"/><path d="M12 20V4"/><path d="M6 20v-6"/></svg>}
            iconBg="rgba(239,68,68,0.08)" iconColor="#dc2626"
            num={loading ? "—" : newJobs.length} label="New Requests"
          />
          <StatCard
            icon={<svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><polyline points="20,6 9,17 4,12"/></svg>}
            iconBg="rgba(16,185,129,0.08)" iconColor="#059669"
            num={loading ? "—" : thisMonth} label="Completed This Month"
          />
          <StatCard
            icon={<svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 0 0-2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3a2 2 0 0 0 0-4V7a2 2 0 0 0-2-2H5z"/></svg>}
            iconBg="rgba(168,85,247,0.08)" iconColor="#7c3aed"
            num={loading ? "—" : tickets.length} label="Total Assigned"
          />
        </div>

        {/* Main grid */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 18, width: "100%" }}>

          {/* Left — job lists */}
          <div>
            {/* New requests */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <h2 style={{ fontSize: 13, fontWeight: 600, color: "#1a2236", margin: 0 }}>New Job Requests</h2>
              <button onClick={() => navigate("/contractor/jobs")} style={{ fontSize: 12, color: BLUE, background: "none", border: "none", cursor: "pointer" }}>View all →</button>
            </div>
            {loading
              ? <div style={{ fontSize: 12, color: "#94a3b8", padding: "16px 0" }}>Loading…</div>
              : newJobs.length === 0
                ? <div style={{ fontSize: 12, color: "#94a3b8", padding: "24px 0", textAlign: "center" }}>No new requests</div>
                : newJobs.slice(0, 2).map(t => (
                    <NewJobCard key={t._id} ticket={t} onAccept={acceptJob} onDecline={declineJob} />
                  ))
            }

            {/* Active jobs */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", margin: "20px 0 12px" }}>
              <h2 style={{ fontSize: 13, fontWeight: 600, color: "#1a2236", margin: 0 }}>Active Jobs</h2>
              <button onClick={() => navigate("/contractor/active")} style={{ fontSize: 12, color: BLUE, background: "none", border: "none", cursor: "pointer" }}>View all →</button>
            </div>
            {loading
              ? <div style={{ fontSize: 12, color: "#94a3b8", padding: "16px 0" }}>Loading…</div>
              : activeJobs.length === 0
                ? <div style={{ fontSize: 12, color: "#94a3b8", padding: "24px 0", textAlign: "center" }}>No active jobs</div>
                : activeJobs.slice(0, 2).map(t => (
                    <ActiveJobCard key={t._id} ticket={t} onStatusUpdate={updateStatus} onComplete={completeJob} />
                  ))
            }
          </div>

          {/* Right column */}
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>

            {/* Active queue */}
            <div style={{
              background: "#fff", border: "1.5px solid #e2e8f0",
              borderRadius: 16, overflow: "hidden",
              boxShadow: "0 2px 12px rgba(26,58,107,0.06)",
            }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 16px", borderBottom: "1px solid #f1f5f9", background: "#fafbfc" }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: "#1a2236" }}>Active Queue</span>
                <span style={{ fontSize: 11, color: BLUE, fontWeight: 600 }}>{activeJobs.length} job{activeJobs.length !== 1 ? "s" : ""}</span>
              </div>
              {loading
                ? <div style={{ padding: "14px 16px", fontSize: 12, color: "#94a3b8" }}>Loading…</div>
                : activeJobs.length === 0
                  ? <div style={{ padding: "14px 16px", fontSize: 12, color: "#94a3b8" }}>No active jobs right now</div>
                  : activeJobs.map((t, i) => (
                      <div key={t._id} style={{ padding: "12px 16px", borderTop: i === 0 ? "none" : "1px solid #f1f5f9", display: "flex", alignItems: "flex-start", gap: 10, background: i % 2 === 0 ? "#fff" : "#fafbfc" }}>
                        <span style={{ width: 8, height: 8, borderRadius: "50%", background: BLUE, flexShrink: 0, marginTop: 4 }} />
                        <div>
                          <div style={{ fontSize: 12, fontWeight: 500, color: "#1a2236", textTransform: "capitalize" }}>
                            {t.issue_type?.replace(/_/g, " ")} · {t.ticket_number}
                          </div>
                          <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 2 }}>
                            {t.property_id?.property_name || "—"} · <StatusBadge s={t.status} />
                          </div>
                        </div>
                      </div>
                    ))
              }
            </div>

            {/* Performance summary */}
            <div style={{
              background: "#fff", border: "1.5px solid #e2e8f0",
              borderRadius: 16, overflow: "hidden",
              boxShadow: "0 2px 12px rgba(26,58,107,0.06)",
            }}>
              <div style={{ padding: "14px 16px", borderBottom: "1px solid #f1f5f9", background: "#fafbfc" }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: "#1a2236" }}>Summary</span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, padding: 12 }}>
                {[
                  { num: loading ? "—" : completedJobs.length,                                        lbl: "All completed",  color: "#059669" },
                  { num: loading ? "—" : newJobs.length,                                               lbl: "Pending review", color: BLUE      },
                  { num: loading ? "—" : activeJobs.length,                                            lbl: "In progress",    color: NAVY      },
                  { num: loading ? "—" : tickets.filter(t => t.status === "rejected").length,          lbl: "Declined",       color: "#dc2626" },
                ].map((s, i) => (
                  <div key={i} style={{ borderRadius: 10, padding: "10px 12px", background: "#f8f9fb", border: "1px solid #f1f5f9" }}>
                    <div style={{ fontSize: 22, fontWeight: 700, color: s.color }}>{s.num}</div>
                    <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 2 }}>{s.lbl}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Contractor info */}
            <div style={{
              background: "#fff", border: "1.5px solid #e2e8f0",
              borderRadius: 16, overflow: "hidden",
              boxShadow: "0 2px 12px rgba(26,58,107,0.06)",
            }}>
              {/* Header strip */}
              <div style={{ padding: "10px 14px", background: "linear-gradient(135deg, #1a3a6b, #2d5a9e)", display: "flex", alignItems: "center", gap: 8 }}>
                <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
                </svg>
                <span style={{ fontSize: 11, fontWeight: 600, color: "#fff" }}>Contractor Info</span>
              </div>
              {[
                { label: "Company", value: loading ? "—" : profile?.company_name || "—" },
                { label: "Trade",   value: loading ? "—" : profile?.trade_type   || "—" },
                { label: "Area",    value: loading ? "—" : profile?.service_area || "—" },
                { label: "Status",  value: loading ? "—" : profile?.status       || "—" },
              ].map((r, i, arr) => (
                <div key={i} style={{
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  padding: "9px 16px",
                  borderBottom: i < arr.length - 1 ? "1px solid #f1f5f9" : "none",
                  background: i % 2 === 0 ? "#fff" : "#fafbfc",
                }}>
                  <span style={{ fontSize: 11, color: "#94a3b8" }}>{r.label}</span>
                  <span style={{ fontSize: 11, fontWeight: 600, color: "#1a2236", textTransform: "capitalize" }}>{r.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </ContractorLayout>
  );
}