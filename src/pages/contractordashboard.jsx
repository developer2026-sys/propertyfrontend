import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ContractorLayout, { GOLD, BellIcon, PhoneIcon, CheckIcon, PriorityBadge, StatusBadge, STATUS_OPTIONS } from "./Contractorlayout";
import { useToast, ToastContainer } from "../components/Toast";
import { BASE_URL } from "../baseurl";

// ── Stat card ─────────────────────────────────────────────────────
function StatCard({ icon, iconBg, iconColor, num, label }) {
  return (
    <div style={{ background: "rgba(19,29,46,0.85)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16, padding: "18px 20px", backdropFilter: "blur(12px)" }}>
      <div style={{ width: 32, height: 32, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 12, background: iconBg, color: iconColor }}>{icon}</div>
      <div style={{ fontSize: 26, fontWeight: 700, color: "#f1f5f9" }}>{num}</div>
      <div style={{ fontSize: 11, color: "#475569", marginTop: 4 }}>{label}</div>
    </div>
  );
}

// ── Tenant strip ──────────────────────────────────────────────────
function TenantStrip({ ticket }) {
  const tenant = ticket.tenant_id;
  const name   = tenant?.user_id?.name || "Tenant";
  const unit   = ticket.unit_id?.unit_number   || "—";
  const prop   = ticket.property_id?.property_name || "—";
  const phone  = tenant?.user_id?.phone || "—";
  const initials = name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 10, marginBottom: 12, background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)" }}>
      <div style={{ width: 28, height: 28, borderRadius: "50%", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700, background: "rgba(59,130,246,0.15)", color: "#60a5fa" }}>{initials}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 500, color: "#cbd5e1", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{name}</div>
        <div style={{ fontSize: 11, color: "#475569" }}>Unit {unit} · {prop} · {phone}</div>
      </div>
      <div style={{ width: 24, height: 24, borderRadius: 7, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "#475569", flexShrink: 0 }}>
        <PhoneIcon />
      </div>
    </div>
  );
}

// ── New job card ──────────────────────────────────────────────────
function NewJobCard({ ticket, onAccept, onDecline }) {
  const borderColor = ticket.priority === "emergency" ? "#ef4444" : ticket.priority === "high" ? "#f59e0b" : "#3b82f6";
  const timeAgo     = new Date(ticket.createdAt).toLocaleDateString();

  return (
    <div className="job-card" style={{ background: "rgba(19,29,46,0.85)", border: "1px solid rgba(255,255,255,0.08)", borderLeft: `4px solid ${borderColor}`, borderRadius: 14, padding: "16px 18px", marginBottom: 12, backdropFilter: "blur(12px)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: GOLD }}>{ticket.ticket_number}</span>
          <PriorityBadge p={ticket.priority} />
        </div>
        <span style={{ fontSize: 11, color: "#475569" }}>{timeAgo}</span>
      </div>

      <div style={{ fontSize: 14, fontWeight: 600, color: "#f1f5f9", marginBottom: 6, textTransform: "capitalize" }}>{ticket.issue_type?.replace(/_/g, " ")}</div>
      <div style={{ fontSize: 12, color: "#475569", lineHeight: 1.6, marginBottom: 12 }}>{ticket.description}</div>

      <TenantStrip ticket={ticket} />

      {ticket.priority === "emergency" && (
        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#f87171", marginBottom: 12 }}>
          <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          Emergency dispatch — respond within 15 min
        </div>
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <button onClick={() => onAccept(ticket._id)} style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 14px", borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: "pointer", background: "rgba(16,185,129,0.1)", color: "#34d399", border: "1px solid rgba(16,185,129,0.2)" }}>
          <CheckIcon /> Accept Job
        </button>
        <button onClick={() => onDecline(ticket._id)} style={{ padding: "7px 14px", borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: "pointer", background: "rgba(255,255,255,0.03)", color: "#64748b", border: "1px solid rgba(255,255,255,0.08)" }}>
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
    <div className="job-card" style={{ background: "rgba(19,29,46,0.85)", border: "1px solid rgba(255,255,255,0.08)", borderLeft: `4px solid ${GOLD}`, borderRadius: 14, padding: "16px 18px", marginBottom: 12, backdropFilter: "blur(12px)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: GOLD }}>{ticket.ticket_number}</span>
          <StatusBadge s={ticket.status} />
        </div>
        <span style={{ fontSize: 11, color: "#475569" }}>Accepted · {new Date(ticket.updatedAt).toLocaleDateString()}</span>
      </div>

      <div style={{ fontSize: 14, fontWeight: 600, color: "#f1f5f9", marginBottom: 6, textTransform: "capitalize" }}>{ticket.issue_type?.replace(/_/g, " ")}</div>
      <div style={{ fontSize: 12, color: "#475569", lineHeight: 1.6, marginBottom: 12 }}>{ticket.description}</div>

      <TenantStrip ticket={ticket} />

      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
        <span style={{ fontSize: 11, color: "#475569" }}>Update status:</span>
        <select value={status} onChange={e => setStatus(e.target.value)} style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 8, padding: "5px 10px", fontSize: 12, color: "#94a3b8", fontFamily: "Outfit, sans-serif", outline: "none", cursor: "pointer" }}>
          {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.replace(/_/g, " ")}</option>)}
        </select>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <button onClick={handleUpdate} disabled={updating} style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 14px", borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: "pointer", background: `rgba(201,168,92,0.08)`, color: GOLD, border: `1px solid rgba(201,168,92,0.2)`, opacity: updating ? 0.6 : 1 }}>
          <svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><polyline points="1,4 1,10 7,10"/><path d="M3.51 15a9 9 0 1 0 .49-3.09"/></svg>
          {updating ? "Updating…" : "Update Status"}
        </button>
        <button onClick={() => onComplete(ticket._id)} style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 14px", borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: "pointer", background: "rgba(16,185,129,0.1)", color: "#34d399", border: "1px solid rgba(16,185,129,0.2)" }}>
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

  const [profile,     setProfile]     = useState(null);
  const [tickets,     setTickets]     = useState([]);
  const [available,   setAvailable]   = useState(true);
  const [loading,     setLoading]     = useState(true);

  // ── Load data ──────────────────────────────────────────────────
  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const token        = localStorage.getItem("token");
        console.log(token)
        const profile      = JSON.parse(localStorage.getItem("profile") || "{}");
        const stored       = JSON.parse(localStorage.getItem("user") || "{}");
       console.log(stored)
       const contractorId = profile._id || "";
        console.log(contractorId)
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

  // ── Derived ────────────────────────────────────────────────────
  const newJobs       = tickets.filter(t => ["submitted","under_review","assigned","contractor_notified"].includes(t.status));
  const activeJobs    = tickets.filter(t => ["accepted","in_progress","scheduled","waiting_on_parts","waiting_on_approval"].includes(t.status));
  const completedJobs = tickets.filter(t => ["completed","closed"].includes(t.status));
  const thisMonth     = completedJobs.filter(t => new Date(t.updatedAt).getMonth() === new Date().getMonth()).length;
  const today         = new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });

  // ── Actions ────────────────────────────────────────────────────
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

  const acceptJob  = (id) => updateStatus(id, "accepted");
  const declineJob = (id) => updateStatus(id, "rejected");
  const completeJob = (id) => updateStatus(id, "completed");

  return (
    <ContractorLayout profile={profile} newCount={newJobs.length} activeCount={activeJobs.length}>
      <div className="animate-fade-up">

        {/* Header */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 22 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: "#f1f5f9", margin: 0 }}>
              {loading ? "Contractor Dashboard" : `${profile?.company_name || "Dashboard"}`}
            </h1>
            <p style={{ fontSize: 13, color: "#475569", marginTop: 4 }}>
              {loading ? "Loading…" : `${profile?.trade_type || ""} · ${today}`}
            </p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button
              onClick={() => setAvailable(a => !a)}
              style={{
                display: "flex", alignItems: "center", gap: 8, padding: "8px 16px", borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: "pointer", transition: "all .2s",
                background: available ? "rgba(201,168,92,0.08)" : "rgba(100,116,139,0.08)",
                border:     available ? "1px solid rgba(201,168,92,0.2)" : "1px solid rgba(100,116,139,0.2)",
                color:      available ? GOLD : "#64748b",
              }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: available ? GOLD : "#64748b", display: "inline-block" }} />
              {available ? "Available" : "Unavailable"}
            </button>
          </div>
        </div>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 22, width: "100%" }}>
          <StatCard icon={<svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12,6 12,12 16,14"/></svg>} iconBg="rgba(201,168,92,0.1)" iconColor={GOLD} num={loading ? "—" : activeJobs.length} label="Active Jobs" />
          <StatCard icon={<svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M18 20V10"/><path d="M12 20V4"/><path d="M6 20v-6"/></svg>} iconBg="rgba(59,130,246,0.1)" iconColor="#60a5fa" num={loading ? "—" : newJobs.length} label="New Requests" />
          <StatCard icon={<svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><polyline points="20,6 9,17 4,12"/></svg>} iconBg="rgba(52,211,153,0.1)" iconColor="#34d399" num={loading ? "—" : thisMonth} label="Completed This Month" />
          <StatCard icon={<svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 0 0-2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3a2 2 0 0 0 0-4V7a2 2 0 0 0-2-2H5z"/></svg>} iconBg="rgba(168,85,247,0.1)" iconColor="#c084fc" num={loading ? "—" : tickets.length} label="Total Assigned" />
        </div>

        {/* Main content grid */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 18, width: "100%" }}>
          {/* Left — job lists */}
          <div>
            {/* New requests */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <h2 style={{ fontSize: 13, fontWeight: 600, color: "#e2e8f0", margin: 0 }}>New Job Requests</h2>
              <button onClick={() => navigate("/contractor/jobs")} style={{ fontSize: 12, color: GOLD, background: "none", border: "none", cursor: "pointer" }}>View all →</button>
            </div>
            {loading
              ? <div style={{ fontSize: 12, color: "#475569", padding: "16px 0" }}>Loading…</div>
              : newJobs.length === 0
                ? <div style={{ fontSize: 12, color: "#334155", padding: "24px 0", textAlign: "center" }}>No new requests</div>
                : newJobs.slice(0, 2).map(t => (
                    <NewJobCard key={t._id} ticket={t} onAccept={acceptJob} onDecline={declineJob} />
                  ))
            }

            {/* Active jobs */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", margin: "20px 0 12px" }}>
              <h2 style={{ fontSize: 13, fontWeight: 600, color: "#e2e8f0", margin: 0 }}>Active Jobs</h2>
              <button onClick={() => navigate("/contractor/active")} style={{ fontSize: 12, color: GOLD, background: "none", border: "none", cursor: "pointer" }}>View all →</button>
            </div>
            {loading
              ? <div style={{ fontSize: 12, color: "#475569", padding: "16px 0" }}>Loading…</div>
              : activeJobs.length === 0
                ? <div style={{ fontSize: 12, color: "#334155", padding: "24px 0", textAlign: "center" }}>No active jobs</div>
                : activeJobs.slice(0, 2).map(t => (
                    <ActiveJobCard key={t._id} ticket={t} onStatusUpdate={updateStatus} onComplete={completeJob} />
                  ))
            }
          </div>

          {/* Right column */}
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>

            {/* Today's active jobs quick list */}
            <div style={{ background: "rgba(19,29,46,0.85)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16, overflow: "hidden", backdropFilter: "blur(12px)" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 16px", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: "#e2e8f0" }}>Active Queue</span>
                <span style={{ fontSize: 11, color: GOLD }}>{activeJobs.length} job{activeJobs.length !== 1 ? "s" : ""}</span>
              </div>
              {loading
                ? <div style={{ padding: "14px 16px", fontSize: 12, color: "#475569" }}>Loading…</div>
                : activeJobs.length === 0
                  ? <div style={{ padding: "14px 16px", fontSize: 12, color: "#475569" }}>No active jobs right now</div>
                  : activeJobs.map((t, i) => (
                      <div key={t._id} style={{ padding: "12px 16px", borderTop: i === 0 ? "none" : "1px solid rgba(255,255,255,0.03)", display: "flex", alignItems: "flex-start", gap: 10 }}>
                        <span style={{ width: 8, height: 8, borderRadius: "50%", background: GOLD, flexShrink: 0, marginTop: 4 }} />
                        <div>
                          <div style={{ fontSize: 12, fontWeight: 500, color: "#cbd5e1", textTransform: "capitalize" }}>{t.issue_type?.replace(/_/g, " ")} · {t.ticket_number}</div>
                          <div style={{ fontSize: 11, color: "#475569", marginTop: 2 }}>{t.property_id?.property_name || "—"} · <StatusBadge s={t.status} /></div>
                        </div>
                      </div>
                    ))
              }
            </div>

            {/* Performance summary */}
            <div style={{ background: "rgba(19,29,46,0.85)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16, overflow: "hidden", backdropFilter: "blur(12px)" }}>
              <div style={{ padding: "14px 16px", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: "#e2e8f0" }}>Summary</span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, padding: 12 }}>
                {[
                  { num: loading ? "—" : completedJobs.length, lbl: "All completed", color: "#34d399" },
                  { num: loading ? "—" : newJobs.length,       lbl: "Pending review", color: "#60a5fa" },
                  { num: loading ? "—" : activeJobs.length,    lbl: "In progress",    color: GOLD       },
                  { num: loading ? "—" : tickets.filter(t => t.status === "rejected").length, lbl: "Declined", color: "#f87171" },
                ].map((s, i) => (
                  <div key={i} style={{ borderRadius: 10, padding: "10px 12px", background: "rgba(255,255,255,0.02)" }}>
                    <div style={{ fontSize: 22, fontWeight: 700, color: s.color }}>{s.num}</div>
                    <div style={{ fontSize: 11, color: "#475569", marginTop: 2 }}>{s.lbl}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Profile info */}
            <div style={{ background: "rgba(19,29,46,0.85)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16, padding: "14px 16px", backdropFilter: "blur(12px)" }}>
              <div style={{ fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 12 }}>Contractor Info</div>
              {[
                { label: "Company",  value: profile?.company_name  || "—" },
                { label: "Trade",    value: profile?.trade_type    || "—" },
                { label: "Area",     value: profile?.service_area  || "—" },
                { label: "Status",   value: profile?.status        || "—" },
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
    </ContractorLayout>
  );
}