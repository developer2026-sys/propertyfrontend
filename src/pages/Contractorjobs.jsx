import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ContractorLayout, { GOLD, PhoneIcon, CheckIcon, PriorityBadge, StatusBadge, STATUS_OPTIONS } from "./Contractorlayout";
import { useToast, ToastContainer } from "../components/Toast";
import { BASE_URL } from "../baseurl";

const BLUE = "#4a90d9";
const NAVY = "#1a3a6b";

// ── Completion form ───────────────────────────────────────────────
function CompletionForm({ ticket, onSubmit, onCancel }) {
  const [work,       setWork]       = useState("");
  const [materials,  setMaterials]  = useState("");
  const [submitting, setSubmitting] = useState(false);

  const inputStyle = {
    width: "100%", background: "#f8f9fb", border: "1.5px solid #e2e8f0",
    borderRadius: 10, padding: "9px 12px", fontSize: 12, color: "#1a2236",
    fontFamily: "Outfit, sans-serif", outline: "none", boxSizing: "border-box",
    transition: "border-color .2s, box-shadow .2s",
  };

  const handleFocus = e => { e.target.style.borderColor = BLUE; e.target.style.boxShadow = "0 0 0 3px rgba(74,144,217,0.12)"; e.target.style.background = "#fff"; };
  const handleBlur  = e => { e.target.style.borderColor = "#e2e8f0"; e.target.style.boxShadow = "none"; e.target.style.background = "#f8f9fb"; };

  const handleSubmit = async () => {
    if (!work.trim()) return;
    setSubmitting(true);
    await onSubmit(ticket._id, { work, materials });
    setSubmitting(false);
  };

  return (
    <div style={{
      marginTop: 14, padding: 14,
      background: "rgba(74,144,217,0.04)", border: "1.5px solid rgba(74,144,217,0.15)",
      borderRadius: 12,
    }}>
      <div style={{ fontSize: 12, fontWeight: 600, color: NAVY, marginBottom: 12 }}>
        Completion Report · {ticket.ticket_number}
      </div>

      <div style={{ marginBottom: 10 }}>
        <label style={{ display: "block", fontSize: 11, color: "#64748b", marginBottom: 6, fontWeight: 500 }}>Work performed *</label>
        <textarea
          value={work} onChange={e => setWork(e.target.value)} rows={3}
          placeholder="Describe work completed…"
          style={{ ...inputStyle, resize: "none", lineHeight: 1.5 }}
          onFocus={handleFocus} onBlur={handleBlur}
        />
      </div>

      <div style={{ marginBottom: 12 }}>
        <label style={{ display: "block", fontSize: 11, color: "#64748b", marginBottom: 6, fontWeight: 500 }}>Materials used</label>
        <input
          value={materials} onChange={e => setMaterials(e.target.value)}
          placeholder="e.g. replacement valve, fittings…"
          style={inputStyle} onFocus={handleFocus} onBlur={handleBlur}
        />
      </div>

      <div style={{ display: "flex", gap: 8 }}>
        <button
          onClick={handleSubmit} disabled={submitting || !work.trim()}
          style={{
            flex: 1, padding: "9px 0", borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: "pointer",
            background: submitting || !work.trim() ? "#e2e8f0" : "linear-gradient(135deg, #1a3a6b, #2d5a9e)",
            color: submitting || !work.trim() ? "#94a3b8" : "#fff", border: "none",
            boxShadow: submitting || !work.trim() ? "none" : "0 4px 12px rgba(26,58,107,0.2)",
            transition: "background .2s",
          }}>
          {submitting ? "Submitting…" : "Submit & Complete"}
        </button>
        <button
          onClick={onCancel}
          style={{ padding: "9px 16px", borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: "pointer", background: "#f8f9fb", color: "#64748b", border: "1.5px solid #e2e8f0" }}>
          Cancel
        </button>
      </div>
    </div>
  );
}

// ── Job card ──────────────────────────────────────────────────────
function JobCard({ ticket, onAccept, onDecline, onStatusUpdate, onCompleteClick, completingId }) {
  const [status,   setStatus]   = useState(ticket.status);
  const [updating, setUpdating] = useState(false);

  const isNew  = ["submitted","under_review","assigned","contractor_notified"].includes(ticket.status);
  const isActive = ["accepted","in_progress","scheduled","waiting_on_parts","waiting_on_approval"].includes(ticket.status);
  const isDone = ["completed","closed"].includes(ticket.status);

  const accentColor =
    ticket.priority === "emergency" ? "#dc2626" :
    ticket.priority === "high"      ? "#d97706" :
    isDone                          ? "#e2e8f0" : BLUE;

  const tenantName = ticket.tenant_id?.user_id?.name || "Tenant";
  const unit       = ticket.unit_id?.unit_number      || "—";
  const prop       = ticket.property_id?.property_name || "—";

  const handleUpdate = async () => {
    setUpdating(true);
    await onStatusUpdate(ticket._id, status);
    setUpdating(false);
  };

  return (
    <div className="job-card" style={{
      background: "#fff",
      border: "1.5px solid #e2e8f0",
      borderLeft: `4px solid ${accentColor}`,
      borderRadius: 14,
      padding: "16px 18px",
      marginBottom: 12,
      boxShadow: "0 2px 8px rgba(26,58,107,0.05)",
    }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10, flexWrap: "wrap", gap: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: BLUE }}>{ticket.ticket_number}</span>
          <PriorityBadge p={ticket.priority} />
          <StatusBadge s={ticket.status} />
        </div>
        <span style={{ fontSize: 11, color: "#94a3b8" }}>{new Date(ticket.updatedAt).toLocaleDateString()}</span>
      </div>

      {/* Issue + description */}
      <div style={{ fontSize: 14, fontWeight: 600, color: "#1a2236", marginBottom: 4, textTransform: "capitalize" }}>
        {ticket.issue_type?.replace(/_/g, " ")}
      </div>
      <div style={{ fontSize: 12, color: "#64748b", lineHeight: 1.6, marginBottom: 12, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
        {ticket.description}
      </div>

      {/* Tenant / property */}
      <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 12 }}>
        {tenantName} · Unit {unit} · {prop}
      </div>

      {/* Actions — New */}
      {isNew && (
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={() => onAccept(ticket._id)} style={{
            display: "flex", alignItems: "center", gap: 6,
            padding: "7px 14px", borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: "pointer",
            background: "rgba(16,185,129,0.08)", color: "#059669", border: "1px solid rgba(16,185,129,0.2)",
            transition: "all .15s",
          }}>
            <CheckIcon /> Accept
          </button>
          <button onClick={() => onDecline(ticket._id)} style={{
            padding: "7px 14px", borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: "pointer",
            background: "#f8f9fb", color: "#64748b", border: "1.5px solid #e2e8f0",
            transition: "all .15s",
          }}>
            Decline
          </button>
        </div>
      )}

      {/* Actions — Active */}
      {isActive && (
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <select
            value={status} onChange={e => setStatus(e.target.value)}
            style={{
              background: "#f8f9fb", border: "1.5px solid #e2e8f0", borderRadius: 8,
              padding: "6px 10px", fontSize: 12, color: "#1a2236",
              fontFamily: "Outfit, sans-serif", outline: "none", cursor: "pointer",
              transition: "border-color .2s",
            }}
            onFocus={e => e.target.style.borderColor = BLUE}
            onBlur={e  => e.target.style.borderColor = "#e2e8f0"}
          >
            {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.replace(/_/g, " ")}</option>)}
          </select>
          <button onClick={handleUpdate} disabled={updating} style={{
            display: "flex", alignItems: "center", gap: 6,
            padding: "7px 14px", borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: "pointer",
            background: updating ? "#f1f5f9" : "rgba(74,144,217,0.08)",
            color: updating ? "#94a3b8" : NAVY,
            border: `1.5px solid ${updating ? "#e2e8f0" : "rgba(74,144,217,0.25)"}`,
            transition: "all .15s",
          }}>
            {updating ? "Updating…" : "Update"}
          </button>
          <button onClick={() => onCompleteClick(ticket)} style={{
            display: "flex", alignItems: "center", gap: 6,
            padding: "7px 14px", borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: "pointer",
            background: "rgba(16,185,129,0.08)", color: "#059669", border: "1px solid rgba(16,185,129,0.2)",
            transition: "all .15s",
          }}>
            <CheckIcon /> Complete
          </button>
        </div>
      )}

      {/* Done state */}
      {isDone && (
        <div style={{ fontSize: 11, color: "#94a3b8", fontStyle: "italic" }}>
          Closed · {new Date(ticket.updatedAt).toLocaleDateString()}
        </div>
      )}

      {/* Inline completion form */}
      {completingId === ticket._id && (
        <CompletionForm
          ticket={ticket}
          onSubmit={async (id, data) => {
            await onStatusUpdate(id, "completed", data);
            onCompleteClick(null);
          }}
          onCancel={() => onCompleteClick(null)}
        />
      )}
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────
export default function ContractorJobs() {
  const { toasts, toast, removeToast } = useToast();

  const [profile,      setProfile]      = useState(null);
  const [tickets,      setTickets]      = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [filter,       setFilter]       = useState("All");
  const [completingId, setCompletingId] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const token        = localStorage.getItem("token");
        const stored       = JSON.parse(localStorage.getItem("user") || "{}");
        const prof         = JSON.parse(localStorage.getItem("profile"));
        const contractorId = prof._id || stored.profile?._id || stored._id || "";

        const [contractorRes, ticketRes] = await Promise.all([
          fetch(`${BASE_URL}/contractors/${contractorId}`, { headers: { Authorization: `Bearer ${token}` } }),
          fetch(`${BASE_URL}/tickets/contractor/${contractorId}`, { headers: { Authorization: `Bearer ${token}` } }),
        ]);

        if (!contractorRes.ok) throw new Error("Failed to load profile");
        if (!ticketRes.ok)     throw new Error("Failed to load jobs");

        setProfile(await contractorRes.json());
        setTickets(await ticketRes.json());
      } catch (err) {
        toast(err.message || "Could not load jobs", "error");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filterOptions = ["All", "New", "Active", "Completed"];
  const filteredTickets =
    filter === "New"       ? tickets.filter(t => ["submitted","under_review","assigned","contractor_notified"].includes(t.status)) :
    filter === "Active"    ? tickets.filter(t => ["accepted","in_progress","scheduled","waiting_on_parts","waiting_on_approval"].includes(t.status)) :
    filter === "Completed" ? tickets.filter(t => ["completed","closed"].includes(t.status)) :
    tickets;

  const newCount    = tickets.filter(t => ["submitted","under_review","assigned","contractor_notified"].includes(t.status)).length;
  const activeCount = tickets.filter(t => ["accepted","in_progress","scheduled","waiting_on_parts","waiting_on_approval"].includes(t.status)).length;

  const updateStatus = async (ticketId, status, noteData) => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${BASE_URL}/tickets/${ticketId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Failed to update status");

      if (noteData?.work) {
        const stored = JSON.parse(localStorage.getItem("user") || "{}");
        await fetch(`${BASE_URL}/ticket-notes`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({
            ticket_id:  ticketId,
            user_id:    stored._id,
            note:       `Work performed: ${noteData.work}${noteData.materials ? `. Materials: ${noteData.materials}` : ""}`,
            visibility: "public",
          }),
        });
      }

      setTickets(prev => prev.map(t => t._id === ticketId ? { ...t, status } : t));
      toast(status === "completed" ? "Job marked as completed!" : "Status updated", "success");
    } catch (err) {
      toast(err.message, "error");
    }
  };

  const acceptJob           = (id) => updateStatus(id, "accepted");
  const declineJob          = (id) => updateStatus(id, "rejected");
  const handleCompleteClick = (ticket) => setCompletingId(ticket ? ticket._id : null);

  return (
    <ContractorLayout profile={profile} newCount={newCount} activeCount={activeCount}>
      <div className="animate-fade-up" style={{ width: "100%" }}>

        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 22 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: "#1a2236", margin: 0 }}>All Jobs</h1>
            <p style={{ fontSize: 13, color: "#94a3b8", marginTop: 4 }}>
              {tickets.length} total · {newCount} new · {activeCount} active
            </p>
          </div>
        </div>

        {/* Filter tabs */}
        <div style={{ display: "flex", gap: 8, marginBottom: 18, flexWrap: "wrap" }}>
          {filterOptions.map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`filter-btn ${filter === f ? "active" : ""}`}
              style={{
                padding: "7px 16px", borderRadius: 10, fontSize: 12, fontWeight: 500, cursor: "pointer",
                background: filter === f ? "rgba(74,144,217,0.10)" : "#fff",
                border: filter === f ? "1.5px solid rgba(74,144,217,0.3)" : "1.5px solid #e2e8f0",
                color: filter === f ? NAVY : "#64748b",
                boxShadow: filter === f ? "none" : "0 1px 4px rgba(26,58,107,0.05)",
              }}>
              {f}
              {f === "New"    && newCount    > 0 && (
                <span style={{ marginLeft: 6, fontSize: 10, fontWeight: 700, padding: "1px 6px", borderRadius: 99, background: "rgba(239,68,68,0.08)", color: "#dc2626" }}>
                  {newCount}
                </span>
              )}
              {f === "Active" && activeCount > 0 && (
                <span style={{ marginLeft: 6, fontSize: 10, fontWeight: 700, padding: "1px 6px", borderRadius: 99, background: "rgba(74,144,217,0.10)", color: BLUE }}>
                  {activeCount}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Job list */}
        {loading ? (
          <div style={{ textAlign: "center", padding: "48px 0", color: "#94a3b8", fontSize: 13 }}>
            Loading jobs…
          </div>
        ) : filteredTickets.length === 0 ? (
          <div style={{
            textAlign: "center", padding: "48px 0",
            background: "#fff", border: "1.5px solid #e2e8f0", borderRadius: 16,
            boxShadow: "0 2px 8px rgba(26,58,107,0.05)",
          }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>✅</div>
            <p style={{ fontSize: 13, color: "#94a3b8" }}>No jobs in this category</p>
          </div>
        ) : (
          filteredTickets.map(t => (
            <JobCard
              key={t._id}
              ticket={t}
              onAccept={acceptJob}
              onDecline={declineJob}
              onStatusUpdate={updateStatus}
              onCompleteClick={handleCompleteClick}
              completingId={completingId}
            />
          ))
        )}
      </div>

      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </ContractorLayout>
  );
}