import { useState, useEffect } from "react";
import AdminLayout from "../components/AdminLayout";
import { useToast, ToastContainer, TOAST_CSS } from "../components/Toast";
import { BASE_URL } from "../baseurl";

// ── Colour tokens ─────────────────────────────────────────────────
// Every dark token is replaced with its light-theme counterpart.
// BG_CARD is white, BORDER is the soft slate used throughout the suite,
// and the accent pair shifts from gold to the navy/blue family that
// every other converted component uses for interactive elements.
const BLUE        = "#4a90d9";
const NAVY        = "#1a3a6b";
const BLUE_DIM    = "rgba(74,144,217,0.10)";
const BLUE_BORDER = "rgba(74,144,217,0.3)";
const BG_CARD     = "#fff";
const BG_MODAL    = "#fff";
const BORDER      = "#e2e8f0";
const TEXT_MAIN   = "#1a2236";
const TEXT_DIM    = "#94a3b8";
const TEXT_MID    = "#64748b";

// ── Icon helper ───────────────────────────────────────────────────
const Ico = ({ d, size = 16, sw = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
    {Array.isArray(d) ? d.map((p, i) => <path key={i} d={p} />) : <path d={d} />}
  </svg>
);

const BuildingIcon = ({ size = 16 }) => <Ico size={size} d={["M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z","M9 22V12h6v10"]} />;
const PlusIcon     = () => <Ico size={14} d={["M12 5v14","M5 12h14"]} />;
const EditIcon     = () => <Ico size={13} d={["M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7","M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"]} />;
const TrashIcon    = () => <Ico size={13} d={["M3 6h18","M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6","M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"]} />;
const XIcon        = () => <Ico size={14} d="M18 6L6 18M6 6l12 12" />;
const MapPinIcon   = () => <Ico size={13} d={["M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z","M12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"]} />;
const SearchIcon   = () => <Ico size={14} d="M11 17a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM21 21l-4.35-4.35" />;
const RefreshIcon  = () => <Ico size={14} d="M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />;

// ── Shared input and label styles ─────────────────────────────────
// Follows the exact same light-input pattern as the Register page:
// #f8f9fb background at rest, white with a blue ring on focus.
const inputStyle = {
  width: "100%",
  background: "#f8f9fb",
  border: `1.5px solid ${BORDER}`,
  borderRadius: 10,
  padding: "10px 14px",
  color: TEXT_MAIN,
  fontSize: 13,
  outline: "none",
  fontFamily: "'Outfit', sans-serif",
  boxSizing: "border-box",
  transition: "border-color .2s, box-shadow .2s, background .2s",
};
const labelStyle = {
  display: "block",
  fontSize: 11,
  color: TEXT_MID,
  textTransform: "uppercase",
  letterSpacing: "0.08em",
  marginBottom: 6,
  fontWeight: 600,
};

// A shared focus/blur pair used on every input in both the form and
// the search bar — identical to the focus behaviour in Register.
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

const emptyForm = () => ({ property_name: "", address: "", city: "", state: "", zip: "" });

// ── PropertyForm ──────────────────────────────────────────────────
// Defined outside the main component so React never sees it as a new
// component type on re-render (which would cause the modal to remount
// and lose focus after every keystroke). Receives form and setField
// as props rather than closing over parent state.
function PropertyForm({ form, setField }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div>
        <label style={labelStyle}>Property Name *</label>
        <input style={inputStyle} placeholder="e.g. Sunset Apartments"
          value={form.property_name}
          onChange={e => setField("property_name", e.target.value)}
          onFocus={onFocus} onBlur={onBlur} />
      </div>
      <div>
        <label style={labelStyle}>Street Address *</label>
        <input style={inputStyle} placeholder="e.g. 123 Main St"
          value={form.address}
          onChange={e => setField("address", e.target.value)}
          onFocus={onFocus} onBlur={onBlur} />
      </div>
      {/* City and State sit side-by-side — two columns of equal width */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <div>
          <label style={labelStyle}>City *</label>
          <input style={inputStyle} placeholder="e.g. Los Angeles"
            value={form.city}
            onChange={e => setField("city", e.target.value)}
            onFocus={onFocus} onBlur={onBlur} />
        </div>
        <div>
          <label style={labelStyle}>State *</label>
          <input style={inputStyle} placeholder="e.g. CA"
            value={form.state}
            onChange={e => setField("state", e.target.value)}
            onFocus={onFocus} onBlur={onBlur} />
        </div>
      </div>
      <div>
        <label style={labelStyle}>ZIP Code *</label>
        <input style={inputStyle} placeholder="e.g. 90001"
          value={form.zip}
          onChange={e => setField("zip", e.target.value)}
          onFocus={onFocus} onBlur={onBlur} />
      </div>
    </div>
  );
}

// ── PropertyCard ──────────────────────────────────────────────────
// Each card is a white panel with a left accent that turns blue on
// hover — a subtle but effective visual cue that the card is interactive.
// The original used a gold glow on hover; the light equivalent uses a
// blue border tint and a slightly deeper shadow.
function PropertyCard({ p, onEdit, onDelete }) {
  return (
    <div style={{
      background: BG_CARD,
      border: "1.5px solid #e2e8f0",
      borderRadius: 16,
      padding: "20px",
      display: "flex",
      flexDirection: "column",
      gap: 12,
      boxShadow: "0 2px 8px rgba(26,58,107,0.05)",
      transition: "border-color .2s, transform .2s, box-shadow .2s",
    }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = BLUE_BORDER;
        e.currentTarget.style.transform   = "translateY(-2px)";
        e.currentTarget.style.boxShadow   = "0 8px 24px rgba(26,58,107,0.10)";
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = "#e2e8f0";
        e.currentTarget.style.transform   = "translateY(0)";
        e.currentTarget.style.boxShadow   = "0 2px 8px rgba(26,58,107,0.05)";
      }}>

      {/* Icon + property name + location */}
      <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
        <div style={{
          width: 40, height: 40, borderRadius: 12, flexShrink: 0,
          background: BLUE_DIM, color: BLUE,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <BuildingIcon size={18} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: TEXT_MAIN, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {p.property_name}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 4, color: TEXT_DIM, fontSize: 12 }}>
            <MapPinIcon />
            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {p.city}, {p.state} {p.zip}
            </span>
          </div>
        </div>
      </div>

      {/* Street address — indented to align with the text above */}
      <div style={{ fontSize: 12, color: TEXT_DIM, paddingLeft: 52 }}>{p.address}</div>

      {/* Edit and Delete buttons */}
      <div style={{ display: "flex", gap: 8, paddingLeft: 52 }}>
        <button onClick={() => onEdit(p)} style={{
          display: "flex", alignItems: "center", gap: 5, padding: "6px 12px",
          borderRadius: 8, border: "1.5px solid #e2e8f0",
          background: "#f8f9fb", color: TEXT_MID,
          fontSize: 12, cursor: "pointer", transition: "all .15s",
        }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = BLUE_BORDER; e.currentTarget.style.color = NAVY; e.currentTarget.style.background = BLUE_DIM; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = "#e2e8f0"; e.currentTarget.style.color = TEXT_MID; e.currentTarget.style.background = "#f8f9fb"; }}>
          <EditIcon /> Edit
        </button>
        <button onClick={() => onDelete(p)} style={{
          display: "flex", alignItems: "center", gap: 5, padding: "6px 12px",
          borderRadius: 8, border: "1px solid rgba(220,38,38,0.18)",
          background: "rgba(220,38,38,0.05)", color: "rgba(220,38,38,0.7)",
          fontSize: 12, cursor: "pointer", transition: "all .15s",
        }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(220,38,38,0.4)"; e.currentTarget.style.color = "#dc2626"; e.currentTarget.style.background = "rgba(220,38,38,0.08)"; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(220,38,38,0.18)"; e.currentTarget.style.color = "rgba(220,38,38,0.7)"; e.currentTarget.style.background = "rgba(220,38,38,0.05)"; }}>
          <TrashIcon /> Delete
        </button>
      </div>
    </div>
  );
}

// ── Modal ─────────────────────────────────────────────────────────
// White card on a semi-transparent navy backdrop, consistent with
// AdminUnits and AdminTickets. The confirm button uses the navy
// gradient CTA for normal operations and a red gradient for destructive
// operations — both patterns match the rest of the converted suite.
function Modal({ title, children, onConfirm, onClose, confirmLabel, saving, danger }) {
  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 1000,
      background: "rgba(26,34,54,0.5)", backdropFilter: "blur(6px)",
      display: "flex", alignItems: "center", justifyContent: "center", padding: 20,
    }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div style={{
        background: BG_MODAL,
        border: `1.5px solid ${danger ? "rgba(220,38,38,0.25)" : BLUE_BORDER}`,
        borderRadius: 20,
        padding: 28,
        width: "100%",
        maxWidth: 480,
        boxShadow: "0 24px 64px rgba(26,58,107,0.15)",
        animation: "modalIn .25s cubic-bezier(.2,.8,.4,1) forwards",
      }}>
        {/* Modal header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 22 }}>
          <h2 style={{ color: TEXT_MAIN, fontSize: 16, fontWeight: 700, margin: 0 }}>{title}</h2>
          <button onClick={onClose} style={{
            background: "#f8f9fb", border: "1.5px solid #e2e8f0", borderRadius: 8,
            color: TEXT_DIM, cursor: "pointer", padding: "4px 6px",
            display: "flex", alignItems: "center", justifyContent: "center", transition: "all .15s",
          }}
            onMouseEnter={e => { e.currentTarget.style.color = TEXT_MAIN; e.currentTarget.style.borderColor = "#cbd5e1"; }}
            onMouseLeave={e => { e.currentTarget.style.color = TEXT_DIM;  e.currentTarget.style.borderColor = BORDER; }}>
            <XIcon />
          </button>
        </div>

        {children}

        {/* Footer actions */}
        <div style={{ display: "flex", gap: 10, marginTop: 24, justifyContent: "flex-end" }}>
          {/* Cancel — light grey resting state */}
          <button onClick={onClose} style={{
            padding: "9px 18px", borderRadius: 10,
            border: "1.5px solid #e2e8f0", background: "#f8f9fb",
            color: TEXT_MID, fontSize: 13, cursor: "pointer", transition: "all .15s",
          }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = "#cbd5e1"; e.currentTarget.style.color = TEXT_MAIN; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = BORDER;    e.currentTarget.style.color = TEXT_MID; }}>
            Cancel
          </button>
          {/* Confirm — navy gradient for normal, red gradient for destructive */}
          <button onClick={onConfirm} disabled={saving} style={{
            padding: "9px 20px", borderRadius: 10, border: "none",
            cursor: saving ? "not-allowed" : "pointer",
            background: danger
              ? "linear-gradient(135deg,#ef4444,#dc2626)"
              : "linear-gradient(135deg,#1a3a6b,#2d5a9e)",
            color: "#fff",
            fontSize: 13, fontWeight: 700,
            opacity: saving ? 0.6 : 1,
            boxShadow: danger
              ? "0 4px 14px rgba(220,38,38,0.25)"
              : "0 4px 14px rgba(26,58,107,0.22)",
            transition: "background .2s",
          }}>
            {saving ? "Please wait…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════
export default function AdminProperties() {
  const { toasts, toast, removeToast } = useToast();

  const [properties, setProperties] = useState([]);
  const [loading,    setLoading]     = useState(true);
  const [search,     setSearch]      = useState("");

  const [modal,    setModal]    = useState(null);
  const [selected, setSelected] = useState(null);
  const [form,     setForm]     = useState(emptyForm());
  const [saving,   setSaving]   = useState(false);

  const authHeaders = () => {
    const token = localStorage.getItem("token");
    return { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) };
  };

  const fetchProperties = async () => {
    setLoading(true);
    try {
      const res  = await fetch(`${BASE_URL}/properties`, { headers: authHeaders() });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to load properties");
      setProperties(Array.isArray(data) ? data : []);
    } catch (err) {
      toast(err.message, "error");
      setProperties([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProperties(); }, []);

  const filtered = properties.filter(p =>
    [p.property_name, p.city, p.state, p.address].join(" ").toLowerCase().includes(search.toLowerCase())
  );

  const openCreate = ()  => { setForm(emptyForm()); setSelected(null); setModal("create"); };
  const openEdit   = (p) => { setForm({ property_name: p.property_name, address: p.address, city: p.city, state: p.state, zip: p.zip }); setSelected(p); setModal("edit"); };
  const openDelete = (p) => { setSelected(p); setModal("delete"); };
  const closeModal = ()  => { setModal(null); setSelected(null); };
  const setField   = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const validate = () => {
    for (const k of ["property_name", "address", "city", "state", "zip"]) {
      if (!form[k].trim()) { toast(`${k.replace("_", " ")} is required`, "warning"); return false; }
    }
    return true;
  };

  const handleCreate = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      const body = { ...form, property_manager_id: user._id };
      const res  = await fetch(`${BASE_URL}/properties`, { method: "POST", headers: authHeaders(), body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to create property");
      setProperties(prev => [data, ...prev]);
      toast(`"${data.property_name}" created successfully`, "success");
      closeModal();
    } catch (err) { toast(err.message, "error"); }
    finally { setSaving(false); }
  };

  const handleUpdate = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      const res  = await fetch(`${BASE_URL}/properties/${selected._id}`, { method: "PUT", headers: authHeaders(), body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update property");
      setProperties(prev => prev.map(p => p._id === selected._id ? data : p));
      toast(`"${data.property_name}" updated successfully`, "success");
      closeModal();
    } catch (err) { toast(err.message, "error"); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      const res = await fetch(`${BASE_URL}/properties/${selected._id}`, { method: "DELETE", headers: authHeaders() });
      if (!res.ok) { const d = await res.json(); throw new Error(d.message || "Failed to delete property"); }
      setProperties(prev => prev.filter(p => p._id !== selected._id));
      toast(`"${selected.property_name}" deleted`, "info");
      closeModal();
    } catch (err) { toast(err.message, "error"); }
    finally { setSaving(false); }
  };

  return (
    <AdminLayout>
      <style>{`
        ${TOAST_CSS}
        @keyframes modalIn { from{opacity:0;transform:scale(.96)} to{opacity:1;transform:scale(1)} }
        @keyframes shimmer { 0%{opacity:.4} 50%{opacity:.65} 100%{opacity:.4} }
        select option { background: #fff; color: #1a2236; }
      `}</style>

      <ToastContainer toasts={toasts} removeToast={removeToast} />

      <main style={{ flex: 1, padding: "24px 28px", overflowY: "auto" }}>

        {/* Page header */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 16, marginBottom: 24 }}>
          <div>
            <h1 style={{ fontSize: 20, fontWeight: 700, color: TEXT_MAIN, margin: 0 }}>Properties</h1>
            <p style={{ fontSize: 13, color: TEXT_DIM, margin: "4px 0 0" }}>
              {properties.length} propert{properties.length !== 1 ? "ies" : "y"} in your portfolio
            </p>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            {/* Refresh button — light card style, blue on hover */}
            <button onClick={fetchProperties} title="Refresh" style={{
              width: 38, height: 38, borderRadius: 10,
              border: "1.5px solid #e2e8f0", background: "#fff",
              color: TEXT_DIM, cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 1px 4px rgba(26,58,107,0.05)", transition: "all .15s",
            }}
              onMouseEnter={e => { e.currentTarget.style.color = NAVY; e.currentTarget.style.borderColor = BLUE_BORDER; e.currentTarget.style.background = BLUE_DIM; }}
              onMouseLeave={e => { e.currentTarget.style.color = TEXT_DIM; e.currentTarget.style.borderColor = "#e2e8f0"; e.currentTarget.style.background = "#fff"; }}>
              <RefreshIcon />
            </button>
            {/* Add Property — navy gradient CTA, matching every other primary button */}
            <button onClick={openCreate} style={{
              display: "flex", alignItems: "center", gap: 7,
              padding: "0 18px", height: 38, borderRadius: 10, border: "none", cursor: "pointer",
              background: "linear-gradient(135deg,#1a3a6b,#2d5a9e)",
              color: "#fff", fontSize: 13, fontWeight: 700,
              boxShadow: "0 4px 14px rgba(26,58,107,0.22)", transition: "background .2s, box-shadow .2s",
            }}
              onMouseEnter={e => { e.currentTarget.style.background = "linear-gradient(135deg,#22497f,#3567b5)"; e.currentTarget.style.boxShadow = "0 6px 20px rgba(26,58,107,0.28)"; }}
              onMouseLeave={e => { e.currentTarget.style.background = "linear-gradient(135deg,#1a3a6b,#2d5a9e)"; e.currentTarget.style.boxShadow = "0 4px 14px rgba(26,58,107,0.22)"; }}>
              <PlusIcon /> Add Property
            </button>
          </div>
        </div>

        {/* Search input */}
        <div style={{ position: "relative", maxWidth: 360, marginBottom: 24 }}>
          <div style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: TEXT_DIM, pointerEvents: "none" }}>
            <SearchIcon />
          </div>
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by name, city, state…"
            style={{ ...inputStyle, paddingLeft: 36 }}
            onFocus={onFocus} onBlur={onBlur}
          />
        </div>

        {/* Loading skeletons — pulsing grey rectangles on white */}
        {loading && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 16 }}>
            {[...Array(6)].map((_, i) => (
              <div key={i} style={{
                height: 140, borderRadius: 16,
                background: "#f1f5f9", border: "1.5px solid #e2e8f0",
                animation: "shimmer 1.4s ease-in-out infinite",
                animationDelay: `${i * 0.1}s`,
              }} />
            ))}
          </div>
        )}

        {/* Empty state */}
        {!loading && filtered.length === 0 && (
          <div style={{ textAlign: "center", padding: "64px 20px" }}>
            <div style={{
              width: 56, height: 56, borderRadius: 16,
              background: BLUE_DIM, color: BLUE,
              display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px",
            }}>
              <BuildingIcon size={24} />
            </div>
            <p style={{ color: TEXT_MAIN, fontSize: 15, fontWeight: 600, margin: "0 0 6px" }}>
              {search ? "No properties match your search" : "No properties yet"}
            </p>
            <p style={{ color: TEXT_DIM, fontSize: 13, margin: "0 0 20px" }}>
              {search ? "Try a different keyword." : "Add your first property to get started."}
            </p>
            {!search && (
              <button onClick={openCreate} style={{
                padding: "9px 20px", borderRadius: 10, border: "none", cursor: "pointer",
                background: "linear-gradient(135deg,#1a3a6b,#2d5a9e)",
                color: "#fff", fontSize: 13, fontWeight: 700,
                boxShadow: "0 4px 14px rgba(26,58,107,0.2)",
              }}>Add Property</button>
            )}
          </div>
        )}

        {/* Property card grid */}
        {!loading && filtered.length > 0 && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 16 }}>
            {filtered.map(p => (
              <PropertyCard key={p._id} p={p} onEdit={openEdit} onDelete={openDelete} />
            ))}
          </div>
        )}
      </main>

      {/* CREATE modal */}
      {modal === "create" && (
        <Modal title="Add New Property" onConfirm={handleCreate} onClose={closeModal} confirmLabel="Create Property" saving={saving}>
          <PropertyForm form={form} setField={setField} />
        </Modal>
      )}

      {/* EDIT modal */}
      {modal === "edit" && selected && (
        <Modal title={`Edit — ${selected.property_name}`} onConfirm={handleUpdate} onClose={closeModal} confirmLabel="Save Changes" saving={saving}>
          <PropertyForm form={form} setField={setField} />
        </Modal>
      )}

      {/* DELETE confirmation modal */}
      {modal === "delete" && selected && (
        <Modal title="Delete Property" onConfirm={handleDelete} onClose={closeModal} confirmLabel="Yes, Delete" saving={saving} danger>
          <div style={{ textAlign: "center", padding: "8px 0 4px" }}>
            <div style={{
              width: 52, height: 52, borderRadius: 14,
              background: "rgba(220,38,38,0.08)", color: "#dc2626",
              display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px",
            }}>
              <TrashIcon />
            </div>
            <p style={{ color: TEXT_MAIN, fontSize: 14, fontWeight: 600, margin: "0 0 8px" }}>
              Delete "{selected.property_name}"?
            </p>
            <p style={{ color: TEXT_DIM, fontSize: 13, lineHeight: 1.6 }}>
              This action is permanent and cannot be undone. All associated units and data will be affected.
            </p>
          </div>
        </Modal>
      )}
    </AdminLayout>
  );
}