import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ContractorLayout, { GOLD, PhoneIcon, CheckIcon, PriorityBadge, StatusBadge, STATUS_OPTIONS } from "./Contractorlayout";
import { useToast, ToastContainer } from "../components/Toast";
import { BASE_URL } from "../baseurl";

// ── Completion form (shown inline when marking complete) ──────────
function CompletionForm({ ticket, onSubmit, onCancel }) {
  const [work,      setWork]      = useState("");
  const [materials, setMaterials] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const inputStyle = {
    width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 10, padding: "9px 12px", fontSize: 12, color: "#94a3b8",
    fontFamily: "Outfit, sans-serif", outline: "none", boxSizing: "border-box",
  };

  const handleSubmit = async () => {
    if (!work.trim()) return;
    setSubmitting(true);
    await onSubmit(ticket._id, { work, materials });
    setSubmitting(false);
  };

  return (
    <div style={{ marginTop: 14, padding: 14, background: "rgba(201,168,92,0.04)", border: "1px solid rgba(201,168,92,0.15)", borderRadius: 12 }}>
      <div style={{ fontSize: 12, fontWeight: 600, color: GOLD, marginBottom: 12 }}>Completion Report · {ticket.ticket_number}</div>
      <div style={{ marginBottom: 10 }}>
        <label style={{ display: "block", fontSize: 11, color: "#475569", marginBottom: 6 }}>Work performed *</label>
        <textarea value={work} onChange={e => setWork(e.target.value)} rows={3} placeholder="Describe work completed…" style={{ ...inputStyle, resize: "none", lineHeight: 1.5 }} />
      </div>
      <div style={{ marginBottom: 12 }}>
        <label style={{ display: "block", fontSize: 11, color: "#475569", marginBottom: 6 }}>Materials used</label>
        <input value={materials} onChange={e => setMaterials(e.target.value)} placeholder="e.g. replacement valve, fittings…" style={inputStyle} />
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <button onClick={handleSubmit} disabled={submitting || !work.trim()} style={{ flex: 1, padding: "9px 0", borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: "pointer", background: "linear-gradient(135deg, #C9A85C, #b8964a)", color: "#fff", border: "none", opacity: submitting || !work.trim() ? 0.6 : 1 }}>
          {submitting ? "Submitting…" : "Submit & Complete"}
        </button>
        <button onClick={onCancel} style={{ padding: "9px 16px", borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: "pointer", background: "rgba(255,255,255,0.03)", color: "#64748b", border: "1px solid rgba(255,255,255,0.08)" }}>
          Cancel
        </button>
      </div>
    </div>
  );
}

// ── Job row card ──────────────────────────────────────────────────
function JobCard({ ticket, onAccept, onDecline, onStatusUpdate, onCompleteClick, completingId }) {
  const [status,   setStatus]   = useState(ticket.status);
  const [updating, setUpdating] = useState(false);

  const isNew    = ["submitted","under_review","assigned","contractor_notified"].includes(ticket.status);
  const isActive = ["accepted","in_progress","scheduled","waiting_on_parts","waiting_on_approval"].includes(ticket.status);
  const isDone   = ["completed","closed"].includes(ticket.status);

  const borderColor = ticket.priority === "emergency" ? "#ef4444" : ticket.priority === "high" ? "#f59e0b" : isDone ? "#334155" : GOLD;

  const tenantName = ticket.tenant_id?.user_id?.name || "Tenant";
  const unit       = ticket.unit_id?.unit_number || "—";
  const prop       = ticket.property_id?.property_name || "—";

  const handleUpdate = async () => {
    setUpdating(true);
    await onStatusUpdate(ticket._id, status);
    setUpdating(false);
  };

  return (
    <div className="job-card" style={{ background: "rgba(19,29,46,0.85)", border: "1px solid rgba(255,255,255,0.08)", borderLeft: `4px solid ${borderColor}`, borderRadius: 14, padding: "16px 18px", marginBottom: 12, backdropFilter: "blur(12px)" }}>
      {/* Header row */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10, flexWrap: "wrap", gap: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: GOLD }}>{ticket.ticket_number}</span>
          <PriorityBadge p={ticket.priority} />
          <StatusBadge s={ticket.status} />
        </div>
        <span style={{ fontSize: 11, color: "#334155" }}>{new Date(ticket.updatedAt).toLocaleDateString()}</span>
      </div>

      {/* Issue + description */}
      <div style={{ fontSize: 14, fontWeight: 600, color: "#f1f5f9", marginBottom: 4, textTransform: "capitalize" }}>
        {ticket.issue_type?.replace(/_/g, " ")}
      </div>
      <div style={{ fontSize: 12, color: "#475569", lineHeight: 1.6, marginBottom: 12, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
        {ticket.description}
      </div>

      {/* Tenant / property */}
      <div style={{ fontSize: 11, color: "#334155", marginBottom: 12 }}>
        {tenantName} · Unit {unit} · {prop}
      </div>

      {/* Actions */}
      {isNew && (
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={() => onAccept(ticket._id)} style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 14px", borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: "pointer", background: "rgba(16,185,129,0.1)", color: "#34d399", border: "1px solid rgba(16,185,129,0.2)" }}>
            <CheckIcon /> Accept
          </button>
          <button onClick={() => onDecline(ticket._id)} style={{ padding: "7px 14px", borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: "pointer", background: "rgba(255,255,255,0.03)", color: "#64748b", border: "1px solid rgba(255,255,255,0.08)" }}>
            Decline
          </button>
        </div>
      )}

      {isActive && (
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <select value={status} onChange={e => setStatus(e.target.value)} style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 8, padding: "6px 10px", fontSize: 12, color: "#94a3b8", fontFamily: "Outfit, sans-serif", outline: "none", cursor: "pointer" }}>
            {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.replace(/_/g, " ")}</option>)}
          </select>
          <button onClick={handleUpdate} disabled={updating} style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 14px", borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: "pointer", background: "rgba(201,168,92,0.08)", color: GOLD, border: "1px solid rgba(201,168,92,0.2)", opacity: updating ? 0.6 : 1 }}>
            {updating ? "Updating…" : "Update"}
          </button>
          <button onClick={() => onCompleteClick(ticket)} style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 14px", borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: "pointer", background: "rgba(16,185,129,0.1)", color: "#34d399", border: "1px solid rgba(16,185,129,0.2)" }}>
            <CheckIcon /> Complete
          </button>
        </div>
      )}

      {isDone && (
        <div style={{ fontSize: 11, color: "#334155", fontStyle: "italic" }}>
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
  const [completingId, setCompletingId] = useState(null); // which ticket has form open

  // ── Load ───────────────────────────────────────────────────────
  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const token        = localStorage.getItem("token");
        console.log(token)
         const stored       = JSON.parse(localStorage.getItem("user") || "{}");
       console.log(stored)
       const profile = JSON.parse(localStorage.getItem("profile"));
       
         const contractorId = profile._id || stored.profile?._id || stored._id || "";
        console.log(contractorId)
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

  // ── Filters ────────────────────────────────────────────────────
  const filterOptions = ["All", "New", "Active", "Completed"];
  const filteredTickets =
    filter === "New"       ? tickets.filter(t => ["submitted","under_review","assigned","contractor_notified"].includes(t.status)) :
    filter === "Active"    ? tickets.filter(t => ["accepted","in_progress","scheduled","waiting_on_parts","waiting_on_approval"].includes(t.status)) :
    filter === "Completed" ? tickets.filter(t => ["completed","closed"].includes(t.status)) :
    tickets;

  const newCount    = tickets.filter(t => ["submitted","under_review","assigned","contractor_notified"].includes(t.status)).length;
  const activeCount = tickets.filter(t => ["accepted","in_progress","scheduled","waiting_on_parts","waiting_on_approval"].includes(t.status)).length;

  // ── Actions ────────────────────────────────────────────────────
  const updateStatus = async (ticketId, status, noteData) => {
    try {
      const token = localStorage.getItem("token");

      const res = await fetch(`${BASE_URL}/tickets/${ticketId}/status`, {
        method:  "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body:    JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Failed to update status");

      // if completing, also add a ticket note with work performed
      if (noteData?.work) {
        const stored = JSON.parse(localStorage.getItem("user") || "{}");
        await fetch(`${BASE_URL}/ticket-notes`, {
          method:  "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body:    JSON.stringify({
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

  const acceptJob       = (id) => updateStatus(id, "accepted");
  const declineJob      = (id) => updateStatus(id, "rejected");
  const handleCompleteClick = (ticket) => setCompletingId(ticket ? ticket._id : null);

  return (
    <ContractorLayout profile={profile} newCount={newCount} activeCount={activeCount}>
   <div className="animate-fade-up" style={{ width: "100%" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 22 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: "#f1f5f9", margin: 0 }}>All Jobs</h1>
            <p style={{ fontSize: 13, color: "#475569", marginTop: 4 }}>{tickets.length} total · {newCount} new · {activeCount} active</p>
          </div>
        </div>

        {/* Filter tabs */}
        <div style={{ display: "flex", gap: 8, marginBottom: 18, flexWrap: "wrap" }}>
          {filterOptions.map(f => (
            <button key={f} onClick={() => setFilter(f)} className={`filter-btn ${filter === f ? "active" : ""}`}
              style={{ padding: "7px 16px", borderRadius: 10, fontSize: 12, fontWeight: 500, cursor: "pointer", background: filter === f ? "rgba(201,168,92,0.15)" : "rgba(255,255,255,0.04)", border: filter === f ? "1px solid rgba(201,168,92,0.35)" : "1px solid rgba(255,255,255,0.07)", color: filter === f ? GOLD : "#64748b" }}>
              {f}
              {f === "New"    && newCount    > 0 && <span style={{ marginLeft: 6, fontSize: 10, fontWeight: 700, padding: "1px 6px", borderRadius: 99, background: "rgba(239,68,68,0.15)", color: "#f87171" }}>{newCount}</span>}
              {f === "Active" && activeCount > 0 && <span style={{ marginLeft: 6, fontSize: 10, fontWeight: 700, padding: "1px 6px", borderRadius: 99, background: "rgba(201,168,92,0.15)", color: GOLD }}>{activeCount}</span>}
            </button>
          ))}
        </div>

        {/* Job list */}
        {loading
          ? <div style={{ textAlign: "center", padding: "48px 0", color: "#475569", fontSize: 13 }}>Loading jobs…</div>
          : filteredTickets.length === 0
            ? <div style={{ textAlign: "center", padding: "48px 0", color: "#334155" }}><div style={{ fontSize: 32, marginBottom: 12 }}>✅</div><p style={{ fontSize: 13 }}>No jobs in this category</p></div>
            : filteredTickets.map(t => (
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
        }
      </div>

      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </ContractorLayout>
  );
}