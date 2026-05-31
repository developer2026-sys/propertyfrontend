import { useState, useEffect } from "react";
import AdminLayout from "../components/AdminLayout";
import { BASE_URL } from "../baseurl";

const GOLD    = "#C9A85C";
const BG_CARD  = "rgba(255,255,255,0.03)";
const BORDER   = "rgba(255,255,255,0.07)";
const BG_MODAL = "#0d1829";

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
const UserIcon     = () => <Ico size={13} d={["M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2","M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"]} />;
const MailIcon     = () => <Ico size={13} d={["M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z","M22 6l-10 7L2 6"]} />;
const PhoneIcon    = () => <Ico size={13} d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />;
const BuildingIcon = () => <Ico size={13} d={["M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"]} />;
const KeyIcon      = () => <Ico size={13} d={["M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"]} />;

// Replace the TenantModal component in your AdminTenants.jsx

function TenantModal({ tenant, onClose, onUpdated, onDeleted }) {
    const [editing,  setEditing]  = useState(false);
    const [saving,   setSaving]   = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [confirm,  setConfirm]  = useState(false);
  
    const user     = tenant.user_id     || {};
    const property = tenant.property_id || {};
    const unit     = tenant.unit_id     || {};
  
    const [form, setForm] = useState({
      // User fields
      name:  user.name  || "",
      email: user.email || "",
      phone: user.phone || "",
      // Tenant field
      lease_status: tenant.lease_status || "active",
    });
  
    const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  
    const name     = user.name || "Unknown";
    const initials = name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
  
    const leaseColors = {
      active:   { bg: "bg-emerald-500/10", text: "text-emerald-400" },
      inactive: { bg: "bg-slate-500/10",   text: "text-slate-500"   },
      pending:  { bg: "bg-amber-500/10",   text: "text-amber-400"   },
    };
    const lc = leaseColors[tenant.lease_status] || leaseColors.active;
  
    const inputStyle = {
      width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
      borderRadius: 10, padding: "9px 12px", fontSize: 13, color: "#e2e8f0",
      outline: "none", fontFamily: "Outfit, sans-serif", boxSizing: "border-box",
    };
    const labelStyle = {
      display: "block", fontSize: 10, color: "#475569",
      textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 5,
    };
  
    const handleSave = async () => {
      try {
        setSaving(true);
        const token  = localStorage.getItem("token");
        const userId = user._id;
  
        // Fire both updates in parallel
        const [userRes, tenantRes] = await Promise.all([
          fetch(`${BASE_URL}/users/${userId}`, {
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
  
        // Merge updated user back into the tenant object
        const merged = {
          ...updatedTenant,
          user_id:     updatedUser,
          property_id: tenant.property_id,
          unit_id:     tenant.unit_id,
        };
  
        onUpdated(merged);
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
          method:  "DELETE",
          headers: { Authorization: `Bearer ${token}` },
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
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
        style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)" }}
        onClick={e => e.target === e.currentTarget && onClose()}>
  
        <div className="w-full max-w-md rounded-2xl overflow-hidden flex flex-col"
          style={{ background: BG_MODAL, border: "1px solid rgba(201,168,92,0.2)", maxHeight: "90vh" }}>
  
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4"
            style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
            <span className="text-sm font-bold" style={{ color: GOLD }}>
              {editing ? "Edit Tenant" : "Tenant Details"}
            </span>
            <button onClick={onClose}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-300 transition-colors"
              style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}>
              <XIcon />
            </button>
          </div>
  
          <div className="overflow-y-auto flex-1">
            {/* Avatar band */}
            <div className="flex items-center gap-4 px-5 py-4"
              style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
              <div className="w-14 h-14 rounded-full flex items-center justify-center text-lg font-bold text-white flex-shrink-0"
                style={{ background: "linear-gradient(135deg, #C9A85C, #8a7740)", boxShadow: "0 0 24px rgba(201,168,92,0.35)" }}>
                {initials}
              </div>
              <div>
                <div className="text-base font-semibold text-slate-100">{name}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">{user.email || "—"}</div>
                <span className={`inline-block mt-1.5 text-[10px] font-semibold px-2 py-0.5 rounded-full capitalize ${lc.bg} ${lc.text}`}>
                  {tenant.lease_status || "active"}
                </span>
              </div>
            </div>
  
            <div className="px-5 py-4 space-y-4">
              {!editing ? (
                // ── READ VIEW ──
                <>
                  {[
                    { icon: <PhoneIcon />,    label: "Phone",    val: user.phone || "—" },
                    { icon: <BuildingIcon />, label: "Property", val: property.property_name || "—" },
                    { icon: <KeyIcon />,      label: "Unit",     val: unit.unit_number ? `Unit ${unit.unit_number}` : "—" },
                  ].map((row, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 text-slate-500"
                        style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
                        {row.icon}
                      </div>
                      <div>
                        <div style={labelStyle}>{row.label}</div>
                        <div className="text-sm text-slate-300">{row.val}</div>
                      </div>
                    </div>
                  ))}
                  {property.address && (
                    <div className="rounded-lg px-3 py-2.5 text-xs text-slate-500"
                      style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                      {property.address}{property.city ? `, ${property.city}` : ""}{property.state ? `, ${property.state}` : ""}
                    </div>
                  )}
                </>
              ) : (
                // ── EDIT VIEW ──
                <div className="space-y-3">
                  {/* User fields */}
                  <div className="text-[10px] text-slate-600 uppercase tracking-widest font-semibold pt-1">Account Info</div>
                  {[
                    { key: "name",  label: "Full Name", type: "text"  },
                    { key: "email", label: "Email",     type: "email" },
                    { key: "phone", label: "Phone",     type: "tel"   },
                  ].map(f => (
                    <div key={f.key}>
                      <label style={labelStyle}>{f.label}</label>
                      <input
                        type={f.type}
                        value={form[f.key]}
                        onChange={e => set(f.key, e.target.value)}
                        style={inputStyle}
                        onFocus={e => e.target.style.borderColor = "rgba(201,168,92,0.5)"}
                        onBlur={e  => e.target.style.borderColor = "rgba(255,255,255,0.08)"}
                      />
                    </div>
                  ))}
  
                  {/* Tenant field */}
                  <div className="text-[10px] text-slate-600 uppercase tracking-widest font-semibold pt-2">Lease</div>
                  <div>
                    <label style={labelStyle}>Lease Status</label>
                    <select
                      value={form.lease_status}
                      onChange={e => set("lease_status", e.target.value)}
                      style={{ ...inputStyle, cursor: "pointer" }}
                      onFocus={e => e.target.style.borderColor = "rgba(201,168,92,0.5)"}
                      onBlur={e  => e.target.style.borderColor = "rgba(255,255,255,0.08)"}>
                      {["active", "inactive", "pending"].map(s => (
                        <option key={s} value={s} style={{ background: "#0d1829" }}>{s}</option>
                      ))}
                    </select>
                  </div>
  
                  {/* Read-only context */}
                  <div className="rounded-lg px-3 py-2.5 text-xs text-slate-600"
                    style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)" }}>
                    Property and unit assignment cannot be changed here. Password updates are not available to admins.
                  </div>
                </div>
              )}
            </div>
          </div>
  
          {/* Footer */}
          <div className="px-5 py-4 flex gap-2" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
            {!editing ? (
              <>
                <button onClick={() => setEditing(true)}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-colors"
                  style={{ background: "rgba(201,168,92,0.1)", border: "1px solid rgba(201,168,92,0.25)", color: GOLD }}
                  onMouseEnter={e => e.currentTarget.style.background = "rgba(201,168,92,0.18)"}
                  onMouseLeave={e => e.currentTarget.style.background = "rgba(201,168,92,0.1)"}>
                  <EditIcon /> Edit
                </button>
                {!confirm ? (
                  <button onClick={() => setConfirm(true)}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-colors"
                    style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", color: "#f87171" }}
                    onMouseEnter={e => e.currentTarget.style.background = "rgba(239,68,68,0.15)"}
                    onMouseLeave={e => e.currentTarget.style.background = "rgba(239,68,68,0.08)"}>
                    <TrashIcon /> Delete
                  </button>
                ) : (
                  <button onClick={handleDelete} disabled={deleting}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold"
                    style={{ background: "rgba(239,68,68,0.25)", border: "1px solid rgba(239,68,68,0.4)", color: "#fca5a5", opacity: deleting ? 0.7 : 1 }}>
                    {deleting ? "Deleting…" : "Confirm Delete?"}
                  </button>
                )}
              </>
            ) : (
              <>
                <button onClick={() => { setEditing(false); setForm({ name: user.name || "", email: user.email || "", phone: user.phone || "", lease_status: tenant.lease_status || "active" }); }}
                  className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-slate-400 transition-colors"
                  style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.09)" }}
                  onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.09)"}
                  onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,0.05)"}>
                  Cancel
                </button>
                <button onClick={handleSave} disabled={saving}
                  className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white transition-opacity"
                  style={{ background: "linear-gradient(135deg, #C9A85C, #b8964a)", opacity: saving ? 0.7 : 1 }}>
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
        const res   = await fetch(`${BASE_URL}/tenants`, {
          headers: { Authorization: `Bearer ${token}` },
        });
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

  const leaseColors = {
    active:   "bg-emerald-500/10 text-emerald-400",
    inactive: "bg-slate-500/10 text-slate-500",
    pending:  "bg-amber-500/10 text-amber-400",
  };

  return (
    <AdminLayout>
      <main className="flex-1 p-6 overflow-y-auto">
        <h1 className="text-xl font-bold text-slate-100 mb-1">Tenants</h1>
        <p className="text-[13px] text-slate-500 mb-5">All registered tenants and their units</p>

        {/* Loading skeleton */}
        {loading && (
          <div className="rounded-xl overflow-hidden animate-pulse" style={{ background: BG_CARD, border: `1px solid ${BORDER}` }}>
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center gap-4 px-4 py-3" style={{ borderBottom: "1px solid rgba(255,255,255,0.03)" }}>
                <div className="w-7 h-7 rounded-full flex-shrink-0" style={{ background: "rgba(201,168,92,0.1)" }} />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3 rounded" style={{ background: "rgba(255,255,255,0.06)", width: "30%" }} />
                </div>
                <div className="h-3 rounded" style={{ background: "rgba(255,255,255,0.04)", width: "15%" }} />
                <div className="h-3 rounded" style={{ background: "rgba(255,255,255,0.04)", width: "10%" }} />
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-xl p-4 text-sm text-red-400"
            style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
            {error}
          </div>
        )}

        {/* Table */}
        {!loading && !error && (
          <div className="rounded-xl overflow-hidden" style={{ background: BG_CARD, border: `1px solid ${BORDER}` }}>
            <table className="w-full">
              <thead>
                <tr style={{ borderBottom: `1px solid ${BORDER}` }}>
                  {["Tenant", "Email", "Property", "Unit", "Lease Status", ""].map((h, i) => (
                    <th key={i} className="text-left px-4 py-3 text-[10px] text-slate-600 uppercase tracking-wider font-semibold whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tenants.map((t, i) => {
                  const user     = t.user_id     || {};
                  const property = t.property_id || {};
                  const unit     = t.unit_id     || {};
                  const name     = user.name || "Unknown";
                  const initials = name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
                  const lc       = leaseColors[t.lease_status] || leaseColors.active;

                  return (
                    <tr key={t._id || i} onClick={() => setSelected(t)}
                      className="cursor-pointer transition-colors"
                      style={{ borderBottom: "1px solid rgba(255,255,255,0.03)" }}
                      onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.02)"}
                      onMouseLeave={e => e.currentTarget.style.background = "transparent"}>

                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0"
                            style={{ background: "rgba(201,168,92,0.12)", color: GOLD }}>
                            {initials}
                          </div>
                          <span className="text-sm font-medium text-slate-300">{name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-400">{user.email || "—"}</td>
                      <td className="px-4 py-3 text-xs text-slate-400">{property.property_name || "—"}</td>
                      <td className="px-4 py-3 text-xs text-slate-400">{unit.unit_number ? `Unit ${unit.unit_number}` : "—"}</td>
                      <td className="px-4 py-3">
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full capitalize ${lc}`}>
                          {t.lease_status || "active"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                          <path d="M9 18l6-6-6-6" />
                        </svg>
                      </td>
                    </tr>
                  );
                })}

                {tenants.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center text-sm text-slate-600">No tenants found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </main>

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