import { useState, useEffect } from "react";
import AdminLayout from "../components/AdminLayout";
import { BASE_URL } from "../baseurl";

const GOLD    = "#C9A85C";
const BG_CARD = "rgba(255,255,255,0.03)";
const BORDER  = "rgba(255,255,255,0.07)";
const BG_MODAL = "#0d1829";

const Ico = ({ d, size = 16, sw = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
    {Array.isArray(d) ? d.map((p, i) => <path key={i} d={p} />) : <path d={d} />}
  </svg>
);
const ChevronRight = () => <Ico size={13} d="M9 18l6-6-6-6" />;
const ToolIcon     = () => <Ico size={18} d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />;
const XIcon        = () => <Ico size={14} d="M18 6L6 18M6 6l12 12" />;
const EditIcon     = () => <Ico size={14} d={["M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7","M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"]} />;
const TrashIcon    = () => <Ico size={14} d={["M3 6h18","M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6","M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"]} />;
const PhoneIcon    = () => <Ico size={13} d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />;
const MailIcon     = () => <Ico size={13} d={["M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z","M22 6l-10 7L2 6"]} />;
const MapPinIcon   = () => <Ico size={13} d={["M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z","M12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"]} />;

const tradeColors = {
  plumbing:     "#38bdf8",
  roofing:      "#a78bfa",
  electrical:   "#fbbf24",
  hvac:         "#34d399",
  locksmith:    "#f87171",
  pest_control: "#fb923c",
  handyman:     "#94a3b8",
};

const TRADE_TYPES = ["plumbing","roofing","electrical","hvac","locksmith","pest_control","handyman"];

// ── Contractor Detail Modal ───────────────────────────────────────
function ContractorModal({ contractor, onClose, onUpdated, onDeleted }) {
  const [editing,  setEditing]  = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [saving,   setSaving]   = useState(false);
  const [confirm,  setConfirm]  = useState(false);

  const [form, setForm] = useState({
    company_name: contractor.company_name || "",
    contact_name: contractor.contact_name || "",
    phone:        contractor.phone        || "",
    email:        contractor.email        || "",
    trade_type:   contractor.trade_type   || "",
    service_area: contractor.service_area || "",
    status:       contractor.status       || "active",
  });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const tradeColor = tradeColors[contractor.trade_type] || GOLD;
  const initials   = contractor.company_name
    ? contractor.company_name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase()
    : "??";

  const handleSave = async () => {
    try {
      setSaving(true);
      const token = localStorage.getItem("token");
      const res   = await fetch(`${BASE_URL}/contractors/admin/${contractor._id}`, {
        method:  "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body:    JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Update failed");
      const updated = await res.json();
      onUpdated(updated);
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
      const res   = await fetch(`${BASE_URL}/contractors/admin/${contractor._id}`, {
        method:  "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Delete failed");
      onDeleted(contractor._id);
      onClose();
    } catch (err) {
      alert(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const inputStyle = {
    width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 10, padding: "9px 12px", fontSize: 13, color: "#e2e8f0",
    outline: "none", fontFamily: "Outfit, sans-serif", boxSizing: "border-box",
  };
  const labelStyle = {
    display: "block", fontSize: 10, color: "#475569",
    textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 5,
  };

  return (
    // Backdrop
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)" }}
      onClick={e => e.target === e.currentTarget && onClose()}>

      <div className="w-full max-w-md rounded-2xl overflow-hidden flex flex-col"
        style={{ background: BG_MODAL, border: "1px solid rgba(201,168,92,0.2)", maxHeight: "90vh" }}>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <span className="text-sm font-bold" style={{ color: GOLD }}>
            {editing ? "Edit Contractor" : "Contractor Details"}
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
              <div className="text-base font-semibold text-slate-100">{contractor.company_name}</div>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full capitalize"
                  style={{ background: `${tradeColor}20`, color: tradeColor }}>
                  {contractor.trade_type?.replace("_", " ")}
                </span>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                  contractor.status === "active" ? "bg-emerald-500/10 text-emerald-400" : "bg-slate-500/10 text-slate-500"
                }`}>
                  {contractor.status}
                </span>
              </div>
            </div>
          </div>

          <div className="px-5 py-4 space-y-4">
            {!editing ? (
              // ── READ VIEW ──
              <>
                {[
                  { icon: <PhoneIcon />,  label: "Phone",        val: contractor.phone        || "—" },
                  { icon: <MailIcon />,   label: "Email",        val: contractor.email        || "—" },
                  { icon: <MapPinIcon />, label: "Service Area", val: contractor.service_area || "—" },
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

                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 text-slate-500"
                    style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
                    <ToolIcon />
                  </div>
                  <div>
                    <div style={labelStyle}>Contact Person</div>
                    <div className="text-sm text-slate-300">{contractor.contact_name || "—"}</div>
                  </div>
                </div>
              </>
            ) : (
              // ── EDIT VIEW ──
              <div className="space-y-3">
                {[
                  { key: "company_name", label: "Company Name", type: "text" },
                  { key: "contact_name", label: "Contact Person", type: "text" },
                  { key: "email",        label: "Email",          type: "email" },
                  { key: "phone",        label: "Phone",          type: "tel" },
                  { key: "service_area", label: "Service Area",   type: "text" },
                ].map(f => (
                  <div key={f.key}>
                    <label style={labelStyle}>{f.label}</label>
                    <input type={f.type} value={form[f.key]}
                      onChange={e => set(f.key, e.target.value)}
                      style={inputStyle}
                      onFocus={e => e.target.style.borderColor = "rgba(201,168,92,0.5)"}
                      onBlur={e  => e.target.style.borderColor = "rgba(255,255,255,0.08)"}
                    />
                  </div>
                ))}

                {/* Trade type */}
                <div>
                  <label style={labelStyle}>Trade Type</label>
                  <select value={form.trade_type} onChange={e => set("trade_type", e.target.value)}
                    style={{ ...inputStyle, cursor: "pointer" }}>
                    {TRADE_TYPES.map(t => (
                      <option key={t} value={t} style={{ background: "#0d1829" }}>
                        {t.replace("_", " ")}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Status */}
                <div>
                  <label style={labelStyle}>Status</label>
                  <select value={form.status} onChange={e => set("status", e.target.value)}
                    style={{ ...inputStyle, cursor: "pointer" }}>
                    <option value="active"   style={{ background: "#0d1829" }}>Active</option>
                    <option value="inactive" style={{ background: "#0d1829" }}>Inactive</option>
                  </select>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer actions */}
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
              <button onClick={() => setEditing(false)}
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
export default function AdminContractors() {
  const [contractors, setContractors] = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState("");
  const [selected,    setSelected]    = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");
        const res   = await fetch(`${BASE_URL}/contractors`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Failed to load contractors");
        setContractors(await res.json());
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleUpdated = (updated) =>
    setContractors(prev => prev.map(c => c._id === updated._id ? updated : c));

  const handleDeleted = (id) =>
    setContractors(prev => prev.filter(c => c._id !== id));

  return (
    <AdminLayout>
      <main className="flex-1 p-6 overflow-y-auto">
        <h1 className="text-xl font-bold text-slate-100 mb-1">Contractors</h1>
        <p className="text-[13px] text-slate-500 mb-5">Manage contractor assignments and trades</p>

        {loading && (
          <div className="grid grid-cols-2 gap-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="rounded-xl p-4 flex items-center gap-3 animate-pulse"
                style={{ background: BG_CARD, border: `1px solid ${BORDER}` }}>
                <div className="w-10 h-10 rounded-full flex-shrink-0" style={{ background: "rgba(201,168,92,0.1)" }} />
                <div className="flex-1 space-y-2">
                  <div className="h-3 rounded" style={{ background: "rgba(255,255,255,0.06)", width: "60%" }} />
                  <div className="h-2 rounded" style={{ background: "rgba(255,255,255,0.04)", width: "40%" }} />
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="rounded-xl p-4 text-sm text-red-400"
            style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
            {error}
          </div>
        )}

        {!loading && !error && (
          <div className="grid grid-cols-2 gap-3">
            {contractors.map(c => {
              const initials   = c.company_name?.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase() || "??";
              const tradeColor = tradeColors[c.trade_type] || GOLD;
              return (
                <div key={c._id} onClick={() => setSelected(c)}
                  className="rounded-xl p-4 cursor-pointer transition-all flex items-center gap-3"
                  style={{ background: BG_CARD, border: `1px solid ${BORDER}` }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = "rgba(201,168,92,0.3)"}
                  onMouseLeave={e => e.currentTarget.style.borderColor = BORDER}>
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-[11px] font-bold text-white flex-shrink-0"
                    style={{ background: "linear-gradient(135deg, #C9A85C, #8a7740)" }}>
                    {initials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-slate-200 truncate">{c.company_name}</div>
                    <div className="text-[11px] text-slate-500 truncate">{c.contact_name}</div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full capitalize"
                        style={{ background: `${tradeColor}18`, color: tradeColor }}>
                        {c.trade_type?.replace("_", " ")}
                      </span>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        c.status === "active" ? "bg-emerald-500/10 text-emerald-400" : "bg-slate-500/10 text-slate-500"
                      }`}>
                        {c.status}
                      </span>
                    </div>
                  </div>
                  <span className="text-slate-600 flex-shrink-0"><ChevronRight /></span>
                </div>
              );
            })}

            {contractors.length === 0 && (
              <div className="col-span-2 text-center py-12 text-slate-600">
                <p className="text-sm">No contractors found</p>
              </div>
            )}
          </div>
        )}
      </main>

      {selected && (
        <ContractorModal
          contractor={selected}
          onClose={() => setSelected(null)}
          onUpdated={(updated) => { handleUpdated(updated); setSelected(updated); }}
          onDeleted={handleDeleted}
        />
      )}
    </AdminLayout>
  );
}