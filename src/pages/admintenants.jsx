import { useState, useEffect } from "react";
import AdminLayout from "../components/AdminLayout";
import { BASE_URL } from "../baseurl";

// ── Colour tokens ─────────────────────────────────────────────────
// All dark tokens replaced with light-theme equivalents consistent
// with the rest of the converted suite.
const BLUE     = "#4a90d9";
const NAVY     = "#1a3a6b";
const BG_CARD  = "#fff";
const BG_MODAL = "#fff";
const BORDER   = "#e2e8f0";
const TEXT_MAIN = "#1a2236";
const TEXT_DIM  = "#94a3b8";
const TEXT_MID  = "#64748b";

// ── Icons ─────────────────────────────────────────────────────────
const Ico = ({ d, size = 16, sw = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
    {Array.isArray(d) ? d.map((p, i) => <path key={i} d={p} />) : <path d={d} />}
  </svg>
);
const ChevronRight = () => <Ico size={13} d="M9 18l6-6-6-6" />;
const XIcon        = () => <Ico size={14} d="M18 6L6 18M6 6l12 12" />;
const EditIcon     = () => <Ico size={14} d={["M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7","M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"]} />;
const TrashIcon    = () => <Ico size={14} d={["M3 6h18","M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6","M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"]} />;
const PhoneIcon    = () => <Ico size={13} d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />;
const BuildingIcon = () => <Ico size={13} d={["M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"]} />;
const KeyIcon      = () => <Ico size={13} d={["M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"]} />;

// ── Lease status badge styles — readable on white ─────────────────
// The original code used Tailwind class strings like
// "bg-emerald-500/10 text-emerald-400". Those text colours are fine on
// dark backgrounds but become too light on white. We switch to plain
// style objects with darker, more saturated text values.
const leaseStyleMap = {
  active:   { bg: "rgba(16,185,129,0.08)",  text: "#059669", border: "rgba(16,185,129,0.2)"  },
  inactive: { bg: "rgba(100,116,139,0.08)", text: "#64748b", border: "rgba(100,116,139,0.2)" },
  pending:  { bg: "rgba(245,158,11,0.08)",  text: "#d97706", border: "rgba(245,158,11,0.2)"  },
};

function LeaseBadge({ status }) {
  const s = leaseStyleMap[status] || leaseStyleMap.active;
  return (
    <span style={{
      fontSize: 10, fontWeight: 600, padding: "2px 9px", borderRadius: 99,
      background: s.bg, color: s.text, border: `1px solid ${s.border}`,
      textTransform: "capitalize",
    }}>
      {status || "active"}
    </span>
  );
}

// ── Shared input/focus helpers ────────────────────────────────────
// These follow the exact same pattern as the Register page: a light
// grey resting state that brightens to white on focus with a blue ring.
const inputStyle = {
  width: "100%",
  background: "#f8f9fb",
  border: "1.5px solid #e2e8f0",
  borderRadius: 10,
  padding: "9px 12px",
  fontSize: 13,
  color: TEXT_MAIN,
  outline: "none",
  fontFamily: "Outfit, sans-serif",
  boxSizing: "border-box",
  transition: "border-color .2s, box-shadow .2s, background .2s",
};
const labelStyle = {
  display: "block", fontSize: 10, color: TEXT_MID,
  textTransform: "uppercase", letterSpacing: "0.1em",
  marginBottom: 5, fontWeight: 600,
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

// ── TenantModal ───────────────────────────────────────────────────
// The modal has two modes: a read view (showing tenant details in
// tidy rows) and an edit view (showing form inputs). This structure
// is preserved; only the visual tokens change.
function TenantModal({ tenant, onClose, onUpdated, onDeleted }) {
  const [editing,  setEditing]  = useState(false);
  const [saving,   setSaving]   = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirm,  setConfirm]  = useState(false);

  const user     = tenant.user_id     || {};
  const property = tenant.property_id || {};
  const unit     = tenant.unit_id     || {};

  const [form, setForm] = useState({
    name:         user.name         || "",
    email:        user.email        || "",
    phone:        user.phone        || "",
    lease_status: tenant.lease_status || "active",
  });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const name     = user.name || "Unknown";
  const initials = name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();

  const handleSave = async () => {
    try {
      setSaving(true);
      const token = localStorage.getItem("token");

      const [userRes, tenantRes] = await Promise.all([
        fetch(`${BASE_URL}/users/${user._id}`, {
          method:  "PUT",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body:    JSON.stringify({ name: form.name, email: form.email, phone: form.phone }),
        }),
        fetch(`${BASE_URL}/tenants/${tenant._id}`, {
          method:  "PUT",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body:    JSON.stringify({ lease_status: form.lease_status }),
        }),
      ]);

      if (!userRes.ok)   throw new Error("Failed to update user info");
      if (!tenantRes.ok) throw new Error("Failed to update lease status");

      const updatedUser   = await userRes.json();
      const updatedTenant = await tenantRes.json();

      onUpdated({ ...updatedTenant, user_id: updatedUser, property_id: tenant.property_id, unit_id: tenant.unit_id });
      setEditing(false);
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      setDeleting(true);
      const token = localStorage.getItem("token");
      const res   = await fetch(`${BASE_URL}/tenants/${tenant._id}`, {
        method: "DELETE", headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Delete failed");
      onDeleted(tenant._id);
      onClose();
    } catch (err) {
      alert(err.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    // Backdrop — semi-transparent navy blur, matching the AdminUnits modal
    <div style={{
      position: "fixed", inset: 0, zIndex: 50,
      display: "flex", alignItems: "center", justifyContent: "center", padding: 16,
      background: "rgba(26,34,54,0.5)", backdropFilter: "blur(4px)",
    }}
      onClick={e => e.target === e.currentTarget && onClose()}>

      <div style={{
        width: "100%", maxWidth: 440, maxHeight: "90vh",
        borderRadius: 20, overflow: "hidden", display: "flex", flexDirection: "column",
        background: BG_MODAL,
        border: `1.5px solid ${BORDER}`,
        boxShadow: "0 24px 64px rgba(26,58,107,0.15)",
        animation: "modalIn .25s cubic-bezier(.2,.8,.4,1) forwards",
      }}>

        {/* Modal header */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "16px 20px", borderBottom: `1.5px solid ${BORDER}`,
        }}>
          <span style={{ fontSize: 14, fontWeight: 700, color: TEXT_MAIN }}>
            {editing ? "Edit Tenant" : "Tenant Details"}
          </span>
          <button onClick={onClose} style={{
            width: 28, height: 28, borderRadius: 8,
            display: "flex", alignItems: "center", justifyContent: "center",
            background: "#f8f9fb", border: `1.5px solid ${BORDER}`,
            color: TEXT_DIM, cursor: "pointer", transition: "all .15s",
          }}
            onMouseEnter={e => { e.currentTarget.style.color = TEXT_MAIN; e.currentTarget.style.borderColor = "#cbd5e1"; }}
            onMouseLeave={e => { e.currentTarget.style.color = TEXT_DIM;  e.currentTarget.style.borderColor = BORDER; }}>
            <XIcon />
          </button>
        </div>

        <div style={{ overflowY: "auto", flex: 1 }}>

          {/* Avatar / identity band — navy gradient matching the profile pages */}
          <div style={{
            display: "flex", alignItems: "center", gap: 16,
            padding: "20px 20px 18px",
            background: "linear-gradient(135deg, #1a3a6b, #2d5a9e)",
            borderBottom: `1.5px solid ${BORDER}`,
          }}>
            <div style={{
              width: 52, height: 52, borderRadius: "50%", flexShrink: 0,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 16, fontWeight: 700, color: "#fff",
              background: "rgba(255,255,255,0.2)", border: "2px solid rgba(255,255,255,0.3)",
            }}>
              {initials}
            </div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 600, color: "#fff" }}>{name}</div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.6)", marginTop: 3 }}>{user.email || "—"}</div>
              <div style={{ marginTop: 8 }}>
                <LeaseBadge status={tenant.lease_status} />
              </div>
            </div>
          </div>

          <div style={{ padding: "20px" }}>
            {!editing ? (
              // ── READ VIEW ─────────────────────────────────────────
              // Each row shows an icon, label and value. The icon sits
              // inside a small light square that provides visual rhythm.
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {[
                  { icon: <PhoneIcon />,    label: "Phone",    val: user.phone || "—"                              },
                  { icon: <BuildingIcon />, label: "Property", val: property.property_name || "—"                  },
                  { icon: <KeyIcon />,      label: "Unit",     val: unit.unit_number ? `Unit ${unit.unit_number}` : "—" },
                ].map((row, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{
                      width: 32, height: 32, borderRadius: 9, flexShrink: 0,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      background: "#f8f9fb", border: `1.5px solid ${BORDER}`, color: TEXT_DIM,
                    }}>
                      {row.icon}
                    </div>
                    <div>
                      <div style={labelStyle}>{row.label}</div>
                      <div style={{ fontSize: 13, color: TEXT_MAIN, fontWeight: 500 }}>{row.val}</div>
                    </div>
                  </div>
                ))}

                {/* Address strip — only shown when an address is available */}
                {property.address && (
                  <div style={{
                    borderRadius: 10, padding: "10px 12px", fontSize: 12, color: TEXT_MID,
                    background: "#f8f9fb", border: `1.5px solid ${BORDER}`, marginTop: 4,
                  }}>
                    {property.address}
                    {property.city  ? `, ${property.city}`  : ""}
                    {property.state ? `, ${property.state}` : ""}
                  </div>
                )}
              </div>
            ) : (
              // ── EDIT VIEW ─────────────────────────────────────────
              // The edit form uses the same light input pattern as
              // the Register page, with blue focus rings.
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <div style={{ fontSize: 10, color: TEXT_DIM, textTransform: "uppercase", letterSpacing: "0.12em", fontWeight: 600, paddingBottom: 4 }}>
                  Account Info
                </div>
                {[
                  { key: "name",  label: "Full Name", type: "text"  },
                  { key: "email", label: "Email",     type: "email" },
                  { key: "phone", label: "Phone",     type: "tel"   },
                ].map(f => (
                  <div key={f.key}>
                    <label style={labelStyle}>{f.label}</label>
                    <input
                      type={f.type} value={form[f.key]}
                      onChange={e => set(f.key, e.target.value)}
                      style={inputStyle} onFocus={onFocus} onBlur={onBlur}
                    />
                  </div>
                ))}

                <div style={{ fontSize: 10, color: TEXT_DIM, textTransform: "uppercase", letterSpacing: "0.12em", fontWeight: 600, paddingTop: 8, paddingBottom: 4 }}>
                  Lease
                </div>
                <div>
                  <label style={labelStyle}>Lease Status</label>
                  <select
                    value={form.lease_status}
                    onChange={e => set("lease_status", e.target.value)}
                    style={{
                      ...inputStyle, cursor: "pointer", appearance: "none",
                      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
                      backgroundRepeat: "no-repeat", backgroundPosition: "right 12px center", paddingRight: 32,
                    }}
                    onFocus={onFocus} onBlur={onBlur}>
                    {["active","inactive","pending"].map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                {/* Contextual note — important UX guidance for the admin */}
                <div style={{
                  borderRadius: 10, padding: "10px 12px", fontSize: 12, color: TEXT_MID,
                  background: "#f8f9fb", border: `1.5px solid ${BORDER}`, marginTop: 4, lineHeight: 1.5,
                }}>
                  Property and unit assignment cannot be changed here. Password updates are not available to admins.
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Modal footer buttons */}
        <div style={{ padding: "14px 20px", display: "flex", gap: 10, borderTop: `1.5px solid ${BORDER}` }}>
          {!editing ? (
            <>
              {/* Edit button — blue tint, matching the suite's "secondary action" pattern */}
              <button onClick={() => setEditing(true)} style={{
                flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                padding: "10px 0", borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: "pointer",
                background: "rgba(74,144,217,0.08)", border: "1.5px solid rgba(74,144,217,0.25)", color: NAVY,
                transition: "all .15s",
              }}
                onMouseEnter={e => e.currentTarget.style.background = "rgba(74,144,217,0.14)"}
                onMouseLeave={e => e.currentTarget.style.background = "rgba(74,144,217,0.08)"}>
                <EditIcon /> Edit
              </button>

              {/* Delete / confirm delete */}
              {!confirm ? (
                <button onClick={() => setConfirm(true)} style={{
                  flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                  padding: "10px 0", borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: "pointer",
                  background: "rgba(220,38,38,0.06)", border: "1px solid rgba(220,38,38,0.18)", color: "#dc2626",
                  transition: "all .15s",
                }}
                  onMouseEnter={e => e.currentTarget.style.background = "rgba(220,38,38,0.12)"}
                  onMouseLeave={e => e.currentTarget.style.background = "rgba(220,38,38,0.06)"}>
                  <TrashIcon /> Delete
                </button>
              ) : (
                // Confirmation state — the button darkens to signal destructiveness
                <button onClick={handleDelete} disabled={deleting} style={{
                  flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                  padding: "10px 0", borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: "pointer",
                  background: "rgba(220,38,38,0.14)", border: "1px solid rgba(220,38,38,0.35)", color: "#dc2626",
                  opacity: deleting ? 0.7 : 1,
                }}>
                  {deleting ? "Deleting…" : "Confirm Delete?"}
                </button>
              )}
            </>
          ) : (
            <>
              {/* Cancel — light grey, same as other Cancel buttons in the suite */}
              <button onClick={() => {
                setEditing(false);
                setForm({ name: user.name || "", email: user.email || "", phone: user.phone || "", lease_status: tenant.lease_status || "active" });
              }} style={{
                flex: 1, padding: "10px 0", borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: "pointer",
                background: "#f8f9fb", border: `1.5px solid ${BORDER}`, color: TEXT_MID, transition: "all .15s",
              }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = "#cbd5e1"; e.currentTarget.style.color = TEXT_MAIN; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = BORDER;    e.currentTarget.style.color = TEXT_MID; }}>
                Cancel
              </button>
              {/* Save — navy gradient CTA, matching every other primary button in the suite */}
              <button onClick={handleSave} disabled={saving} style={{
                flex: 1, padding: "10px 0", borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: saving ? "not-allowed" : "pointer",
                background: saving ? "#e2e8f0" : "linear-gradient(135deg,#1a3a6b,#2d5a9e)",
                color: saving ? TEXT_DIM : "#fff", border: "none",
                boxShadow: saving ? "none" : "0 4px 14px rgba(26,58,107,0.2)",
                opacity: saving ? 0.7 : 1, transition: "background .2s",
              }}>
                {saving ? "Saving…" : "Save Changes"}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────
export default function AdminTenants() {
  const [tenants,  setTenants]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState("");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");
        const res   = await fetch(`${BASE_URL}/tenants`, { headers: { Authorization: `Bearer ${token}` } });
        if (!res.ok) throw new Error("Failed to load tenants");
        setTenants(await res.json());
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleUpdated = (updated) =>
    setTenants(prev => prev.map(t => t._id === updated._id ? updated : t));
  const handleDeleted = (id) =>
    setTenants(prev => prev.filter(t => t._id !== id));

  return (
    <AdminLayout>
      <style>{`
        @keyframes modalIn { from{opacity:0;transform:scale(.96)} to{opacity:1;transform:scale(1)} }
        @keyframes shimmer { 0%{opacity:.4} 50%{opacity:.7} 100%{opacity:.4} }
        select option { background: #fff; color: #1a2236; }
      `}</style>

      <main style={{ flex: 1, padding: "24px 28px", overflowY: "auto" }}>

        {/* Page header */}
        <h1 style={{ fontSize: 20, fontWeight: 700, color: TEXT_MAIN, margin: "0 0 4px" }}>Tenants</h1>
        <p style={{ fontSize: 13, color: TEXT_DIM, margin: "0 0 24px" }}>All registered tenants and their units</p>

        {/* Loading skeleton */}
        {loading && (
          <div style={{ borderRadius: 16, overflow: "hidden", background: BG_CARD, border: `1.5px solid ${BORDER}`, boxShadow: "0 2px 8px rgba(26,58,107,0.05)" }}>
            {[...Array(5)].map((_, i) => (
              <div key={i} style={{
                display: "flex", alignItems: "center", gap: 16, padding: "12px 16px",
                borderBottom: `1px solid ${BORDER}`,
                animation: "shimmer 1.4s ease-in-out infinite",
                animationDelay: `${i * 0.1}s`,
              }}>
                <div style={{ width: 28, height: 28, borderRadius: "50%", background: "#f1f5f9", flexShrink: 0 }} />
                <div style={{ flex: 1, height: 10, borderRadius: 6, background: "#f1f5f9", maxWidth: "30%" }} />
                <div style={{ width: "15%", height: 10, borderRadius: 6, background: "#f1f5f9" }} />
                <div style={{ width: "10%", height: 10, borderRadius: 6, background: "#f1f5f9" }} />
              </div>
            ))}
          </div>
        )}

        {/* Error banner */}
        {!loading && error && (
          <div style={{ borderRadius: 12, padding: "12px 16px", fontSize: 13, color: "#dc2626", background: "rgba(220,38,38,0.06)", border: "1px solid rgba(220,38,38,0.18)" }}>
            {error}
          </div>
        )}

        {/* Tenants table */}
        {!loading && !error && (
          <div style={{
            borderRadius: 16, overflow: "hidden",
            background: BG_CARD, border: `1.5px solid ${BORDER}`,
            boxShadow: "0 2px 12px rgba(26,58,107,0.06)",
          }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: `1.5px solid ${BORDER}`, background: "#fafbfc" }}>
                  {["Tenant","Email","Property","Unit","Lease Status",""].map((h, i) => (
                    <th key={i} style={{
                      textAlign: "left", padding: "10px 16px",
                      fontSize: 10, color: TEXT_DIM,
                      textTransform: "uppercase", letterSpacing: "0.08em",
                      fontWeight: 600, whiteSpace: "nowrap",
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tenants.map((t, rowIdx) => {
                  const user     = t.user_id     || {};
                  const property = t.property_id || {};
                  const unit     = t.unit_id     || {};
                  const name     = user.name || "Unknown";
                  const initials = name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();

                  return (
                    <tr key={t._id || rowIdx}
                      onClick={() => setSelected(t)}
                      style={{
                        cursor: "pointer",
                        borderBottom: `1px solid ${BORDER}`,
                        background: rowIdx % 2 === 0 ? "#fff" : "#fafbfc",
                        transition: "background .15s",
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = "rgba(74,144,217,0.04)"}
                      onMouseLeave={e => e.currentTarget.style.background = rowIdx % 2 === 0 ? "#fff" : "#fafbfc"}>

                      {/* Tenant name + avatar */}
                      <td style={{ padding: "12px 16px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <div style={{
                            width: 28, height: 28, borderRadius: "50%", flexShrink: 0,
                            display: "flex", alignItems: "center", justifyContent: "center",
                            fontSize: 10, fontWeight: 700,
                            background: "rgba(74,144,217,0.12)", color: BLUE,
                          }}>
                            {initials}
                          </div>
                          <span style={{ fontSize: 13, fontWeight: 500, color: TEXT_MAIN }}>{name}</span>
                        </div>
                      </td>

                      <td style={{ padding: "12px 16px", fontSize: 12, color: TEXT_MID }}>{user.email || "—"}</td>
                      <td style={{ padding: "12px 16px", fontSize: 12, color: TEXT_MID }}>{property.property_name || "—"}</td>
                      <td style={{ padding: "12px 16px", fontSize: 12, color: TEXT_MID }}>{unit.unit_number ? `Unit ${unit.unit_number}` : "—"}</td>

                      <td style={{ padding: "12px 16px" }}>
                        <LeaseBadge status={t.lease_status} />
                      </td>

                      {/* Chevron — signals the row is clickable */}
                      <td style={{ padding: "12px 16px", color: TEXT_DIM }}>
                        <ChevronRight />
                      </td>
                    </tr>
                  );
                })}

                {tenants.length === 0 && (
                  <tr>
                    <td colSpan={6} style={{ padding: "48px 16px", textAlign: "center", fontSize: 13, color: TEXT_DIM }}>
                      No tenants found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {/* Modal — rendered outside the table so it overlays the full page */}
      {selected && (
        <TenantModal
          tenant={selected}
          onClose={() => setSelected(null)}
          onUpdated={(updated) => { handleUpdated(updated); setSelected(updated); }}
          onDeleted={handleDeleted}
        />
      )}
    </AdminLayout>
  );
}