import { useState, useEffect } from "react";
import AdminLayout from "../components/AdminLayout";
import { BASE_URL } from "../baseurl";

// ── Colour tokens ─────────────────────────────────────────────────
// The full dark palette is replaced with the same light tokens used
// across every other converted file in this suite. Dark glass cards
// (#rgba(255,255,255,0.03)) become white (#fff), the faint white border
// becomes the slate divider (#e2e8f0), and every gold accent transitions
// to the navy/blue family that the rest of the suite uses.
const BLUE     = "#4a90d9";
const NAVY     = "#1a3a6b";
const BG_CARD  = "#fff";
const BG_MODAL = "#fff";
const BORDER   = "#e2e8f0";
const TEXT_MAIN = "#1a2236";
const TEXT_DIM  = "#94a3b8";
const TEXT_MID  = "#64748b";

// ── Icon helper ───────────────────────────────────────────────────
const Ico = ({ d, size = 16, sw = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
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

// ── Trade type colours ────────────────────────────────────────────
// The original colours were calibrated for dark backgrounds — they
// are bright/saturated neons that stand out against near-black. On a
// white background those same values look washed out, so we shift
// each one to a darker, more saturated tone that maintains legibility.
// Think of it like turning down the lightness on each colour without
// changing the hue: "#38bdf8" sky blue → "#0891b2" deeper cyan, etc.
const tradeColors = {
  plumbing:     "#2563eb",  // blue family — readable as text on white
  roofing:      "#7c3aed",  // purple — darker than the original violet
  electrical:   "#ca8a04",  // amber — darker than the original yellow
  hvac:         "#059669",  // emerald — matches the "active" badge colour
  locksmith:    "#dc2626",  // red — proper contrast on white
  pest_control: "#c2410c",  // deep orange
  handyman:     "#64748b",  // slate — same tone as TEXT_MID
};

const TRADE_TYPES = ["plumbing","roofing","electrical","hvac","locksmith","pest_control","handyman"];

// ── Shared input/focus helpers ────────────────────────────────────
// These are reused in both the modal form and the select elements,
// producing the same blue-ring focus behaviour as the Register page.
const inputStyle = {
  width: "100%",
  background: "#f8f9fb",
  border: `1.5px solid ${BORDER}`,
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
  display: "block",
  fontSize: 10,
  color: TEXT_MID,
  textTransform: "uppercase",
  letterSpacing: "0.1em",
  marginBottom: 5,
  fontWeight: 600,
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

// ── Contractor status badge ───────────────────────────────────────
// The original used Tailwind class strings like "bg-emerald-500/10
// text-emerald-400". Those text colours are fine on dark but too pale
// on white, so we use style objects with darker saturated text values.
function StatusBadge({ status }) {
  const isActive = status === "active";
  return (
    <span style={{
      fontSize: 10, fontWeight: 600, padding: "2px 8px", borderRadius: 99,
      background: isActive ? "rgba(16,185,129,0.08)" : "rgba(100,116,139,0.08)",
      color:      isActive ? "#059669"                : "#64748b",
    }}>
      {status}
    </span>
  );
}

// ── ContractorModal ───────────────────────────────────────────────
// The modal has a read view and an edit view, identical in structure
// to AdminTenants. The pattern is: navy gradient avatar header band,
// info rows with light icon squares, blue-ring inputs in edit mode,
// navy CTA for save, red for delete.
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

  // The trade colour for the current contractor — used as the badge
  // tint so each trade type gets a visually distinctive colour.
  const tradeColor = tradeColors[contractor.trade_type] || BLUE;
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
      onUpdated(await res.json());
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
        method: "DELETE", headers: { Authorization: `Bearer ${token}` },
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

  return (
    // Semi-transparent navy backdrop — consistent with every other
    // modal in the converted suite (AdminUnits, AdminTenants, etc.).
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
            {editing ? "Edit Contractor" : "Contractor Details"}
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

          {/* Avatar / identity band — navy gradient header strip,
              matching the pattern in AdminTenants and ContractorProfile. */}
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
              <div style={{ fontSize: 15, fontWeight: 600, color: "#fff" }}>
                {contractor.company_name}
              </div>
              {/* Trade type and status badges sit side-by-side under the name.
                  Because the header is dark, we can keep the original bright badge
                  colours here — they're designed for dark backgrounds. */}
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8 }}>
                <span style={{
                  fontSize: 10, fontWeight: 600, padding: "2px 8px", borderRadius: 99,
                  textTransform: "capitalize",
                  background: `${tradeColor}25`, color: tradeColor,
                  // Slightly brighter version of the trade colour for legibility
                  // on the dark navy strip background.
                  filter: "brightness(1.3)",
                }}>
                  {contractor.trade_type?.replace("_", " ")}
                </span>
                <span style={{
                  fontSize: 10, fontWeight: 600, padding: "2px 8px", borderRadius: 99,
                  background: contractor.status === "active"
                    ? "rgba(16,185,129,0.25)" : "rgba(100,116,139,0.25)",
                  color: contractor.status === "active" ? "#34d399" : "#94a3b8",
                }}>
                  {contractor.status}
                </span>
              </div>
            </div>
          </div>

          <div style={{ padding: 20 }}>
            {!editing ? (
              // ── READ VIEW ─────────────────────────────────────────
              // Info rows: icon tile + label + value. The icon tiles use
              // the same #f8f9fb + #e2e8f0 border style as AdminTenants.
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {[
                  { icon: <PhoneIcon />,  label: "Phone",        val: contractor.phone        || "—" },
                  { icon: <MailIcon />,   label: "Email",        val: contractor.email        || "—" },
                  { icon: <MapPinIcon />, label: "Service Area", val: contractor.service_area || "—" },
                  { icon: <ToolIcon />,   label: "Contact",      val: contractor.contact_name || "—" },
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
              </div>
            ) : (
              // ── EDIT VIEW ─────────────────────────────────────────
              // All form elements use the light input pattern with the
              // shared onFocus/onBlur handlers for the blue ring effect.
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {[
                  { key: "company_name", label: "Company Name",  type: "text"  },
                  { key: "contact_name", label: "Contact Person", type: "text"  },
                  { key: "email",        label: "Email",          type: "email" },
                  { key: "phone",        label: "Phone",          type: "tel"   },
                  { key: "service_area", label: "Service Area",   type: "text"  },
                ].map(f => (
                  <div key={f.key}>
                    <label style={labelStyle}>{f.label}</label>
                    <input type={f.type} value={form[f.key]}
                      onChange={e => set(f.key, e.target.value)}
                      style={inputStyle} onFocus={onFocus} onBlur={onBlur} />
                  </div>
                ))}

                {/* Trade type select */}
                <div>
                  <label style={labelStyle}>Trade Type</label>
                  <select value={form.trade_type} onChange={e => set("trade_type", e.target.value)}
                    style={{
                      ...inputStyle, cursor: "pointer", appearance: "none",
                      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
                      backgroundRepeat: "no-repeat", backgroundPosition: "right 12px center", paddingRight: 32,
                    }}
                    onFocus={onFocus} onBlur={onBlur}>
                    {TRADE_TYPES.map(t => (
                      <option key={t} value={t}>{t.replace("_", " ")}</option>
                    ))}
                  </select>
                </div>

                {/* Status select */}
                <div>
                  <label style={labelStyle}>Status</label>
                  <select value={form.status} onChange={e => set("status", e.target.value)}
                    style={{
                      ...inputStyle, cursor: "pointer", appearance: "none",
                      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
                      backgroundRepeat: "no-repeat", backgroundPosition: "right 12px center", paddingRight: 32,
                    }}
                    onFocus={onFocus} onBlur={onBlur}>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Modal footer */}
        <div style={{ padding: "14px 20px", display: "flex", gap: 10, borderTop: `1.5px solid ${BORDER}` }}>
          {!editing ? (
            <>
              {/* Edit — blue tint, consistent with AdminTenants */}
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
                // Confirmed destructive state — the button darkens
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
              {/* Cancel — light grey resting state */}
              <button onClick={() => setEditing(false)} style={{
                flex: 1, padding: "10px 0", borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: "pointer",
                background: "#f8f9fb", border: `1.5px solid ${BORDER}`, color: TEXT_MID, transition: "all .15s",
              }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = "#cbd5e1"; e.currentTarget.style.color = TEXT_MAIN; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = BORDER;    e.currentTarget.style.color = TEXT_MID; }}>
                Cancel
              </button>
              {/* Save — navy gradient CTA */}
              <button onClick={handleSave} disabled={saving} style={{
                flex: 1, padding: "10px 0", borderRadius: 10, fontSize: 13, fontWeight: 600,
                cursor: saving ? "not-allowed" : "pointer",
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

// ── Main page ─────────────────────────────────────────────────────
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
      <style>{`
        @keyframes modalIn { from{opacity:0;transform:scale(.96)} to{opacity:1;transform:scale(1)} }
        @keyframes shimmer { 0%{opacity:.4} 50%{opacity:.7} 100%{opacity:.4} }
        select option { background: #fff; color: #1a2236; }
      `}</style>

      <main style={{ flex: 1, padding: "24px 28px", overflowY: "auto" }}>

        {/* Page header */}
        <h1 style={{ fontSize: 20, fontWeight: 700, color: TEXT_MAIN, margin: "0 0 4px" }}>
          Contractors
        </h1>
        <p style={{ fontSize: 13, color: TEXT_DIM, margin: "0 0 24px" }}>
          Manage contractor assignments and trades
        </p>

        {/* Loading skeleton — the original used gold-tinted circles.
            On a light background we use the standard #f1f5f9 shimmer. */}
        {loading && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {[...Array(6)].map((_, i) => (
              <div key={i} style={{
                borderRadius: 14, padding: 16, display: "flex", alignItems: "center", gap: 12,
                background: BG_CARD, border: `1.5px solid ${BORDER}`,
                boxShadow: "0 2px 8px rgba(26,58,107,0.04)",
                animation: "shimmer 1.4s ease-in-out infinite",
                animationDelay: `${i * 0.1}s`,
              }}>
                <div style={{ width: 40, height: 40, borderRadius: "50%", flexShrink: 0, background: "#f1f5f9" }} />
                <div style={{ flex: 1 }}>
                  <div style={{ height: 12, borderRadius: 6, background: "#f1f5f9", width: "60%", marginBottom: 8 }} />
                  <div style={{ height: 10, borderRadius: 6, background: "#f1f5f9", width: "40%" }} />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error banner */}
        {!loading && error && (
          <div style={{
            borderRadius: 12, padding: "12px 16px", fontSize: 13, color: "#dc2626",
            background: "rgba(220,38,38,0.06)", border: "1px solid rgba(220,38,38,0.18)",
          }}>
            {error}
          </div>
        )}

        {/* Contractor card grid ─────────────────────────────────────
            Each card is a white panel. On hover the border turns blue
            rather than gold, consistent with AdminProperties cards.
            The avatar uses the navy gradient (matching AdminTenants).
            The trade badge uses the per-trade colour as a tint. */}
        {!loading && !error && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {contractors.map(c => {
              const initials   = c.company_name?.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase() || "??";
              const tradeColor = tradeColors[c.trade_type] || BLUE;

              return (
                <div key={c._id} onClick={() => setSelected(c)}
                  style={{
                    borderRadius: 14, padding: 16, cursor: "pointer",
                    display: "flex", alignItems: "center", gap: 12,
                    background: BG_CARD,
                    border: "1.5px solid #e2e8f0",
                    boxShadow: "0 2px 8px rgba(26,58,107,0.04)",
                    transition: "border-color .2s, box-shadow .2s",
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.borderColor = "rgba(74,144,217,0.35)";
                    e.currentTarget.style.boxShadow   = "0 4px 16px rgba(26,58,107,0.09)";
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.borderColor = "#e2e8f0";
                    e.currentTarget.style.boxShadow   = "0 2px 8px rgba(26,58,107,0.04)";
                  }}>

                  {/* Contractor avatar — navy gradient matches AdminTenants */}
                  <div style={{
                    width: 40, height: 40, borderRadius: "50%", flexShrink: 0,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 11, fontWeight: 700, color: "#fff",
                    background: "linear-gradient(135deg,#1a3a6b,#2d5a9e)",
                  }}>
                    {initials}
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: TEXT_MAIN, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {c.company_name}
                    </div>
                    <div style={{ fontSize: 11, color: TEXT_DIM, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", marginBottom: 6 }}>
                      {c.contact_name}
                    </div>
                    {/* Trade badge + status badge side by side */}
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span style={{
                        fontSize: 10, fontWeight: 600, padding: "2px 8px", borderRadius: 99,
                        textTransform: "capitalize",
                        // Use the trade colour as a tint background with its
                        // darker value as the text — same pattern as TradeBadge
                        // in AdminRoutingRules.
                        background: `${tradeColor}14`,
                        color: tradeColor,
                      }}>
                        {c.trade_type?.replace("_", " ")}
                      </span>
                      <StatusBadge status={c.status} />
                    </div>
                  </div>

                  {/* Right chevron — signals the card is clickable */}
                  <span style={{ color: TEXT_DIM, flexShrink: 0 }}>
                    <ChevronRight />
                  </span>
                </div>
              );
            })}

            {/* Empty state */}
            {contractors.length === 0 && (
              <div style={{ gridColumn: "1 / -1", textAlign: "center", padding: "48px 16px" }}>
                <p style={{ fontSize: 13, color: TEXT_DIM }}>No contractors found</p>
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