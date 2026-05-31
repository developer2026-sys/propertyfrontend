import { useState, useEffect } from "react";
import AdminLayout from "../components/AdminLayout";
import { useToast, ToastContainer, TOAST_CSS } from "../components/Toast";
import { BASE_URL } from "../baseurl";

// ── colour tokens ───────────────────────────────────────────────────────────
const GOLD        = "#C9A85C";
const GOLD_DIM    = "rgba(201,168,92,0.18)";
const GOLD_BORDER = "rgba(201,168,92,0.35)";
const BG_CARD     = "rgba(255,255,255,0.03)";
const BG_MODAL    = "rgba(10,18,36,0.97)";
const BORDER      = "rgba(255,255,255,0.07)";
const TEXT_MAIN   = "#e2e8f0";
const TEXT_DIM    = "#64748b";
const TEXT_MID    = "#94a3b8";

// ── icons ───────────────────────────────────────────────────────────────────
const Ico = ({ d, size = 16, sw = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
    {Array.isArray(d) ? d.map((p, i) => <path key={i} d={p} />) : <path d={d} />}
  </svg>
);
const DoorIcon    = ({ size = 16 }) => <Ico size={size} d={["M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z", "M9 22V12h6v10"]} />;
const PlusIcon    = () => <Ico size={14} d={["M12 5v14", "M5 12h14"]} />;
const EditIcon    = () => <Ico size={13} d={["M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7", "M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"]} />;
const TrashIcon   = () => <Ico size={13} d={["M3 6h18", "M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6", "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"]} />;
const XIcon       = () => <Ico size={14} d="M18 6L6 18M6 6l12 12" />;
const SearchIcon  = () => <Ico size={14} d="M11 17a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM21 21l-4.35-4.35" />;
const RefreshIcon = () => <Ico size={14} d="M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />;
const BuildingIcon= () => <Ico size={13} d={["M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"]} />;

// ── shared styles ───────────────────────────────────────────────────────────
const inputStyle = {
  width: "100%", background: "rgba(255,255,255,0.04)",
  border: "1px solid rgba(255,255,255,0.09)", borderRadius: 10,
  padding: "10px 14px", color: TEXT_MAIN, fontSize: 13,
  outline: "none", fontFamily: "'Outfit', sans-serif", boxSizing: "border-box",
};
const labelStyle = {
  display: "block", fontSize: 11, color: TEXT_DIM,
  textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6, fontWeight: 600,
};
const selectStyle = {
  ...inputStyle,
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
  backgroundRepeat: "no-repeat", backgroundPosition: "right 12px center",
  paddingRight: 32, appearance: "none", cursor: "pointer",
};

const emptyForm = () => ({ property_id: "", unit_number: "" });

// ── UnitForm ────────────────────────────────────────────────────────────────
function UnitForm({ form, setField, properties }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div>
        <label style={labelStyle}>Property *</label>
        <select style={selectStyle} value={form.property_id}
          onChange={e => setField("property_id", e.target.value)}>
          <option value="" style={{ background: "#0a1224" }}>— Select a property —</option>
          {properties.map(p => (
            <option key={p._id} value={p._id} style={{ background: "#0a1224" }}>
              {p.property_name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label style={labelStyle}>Unit Number *</label>
        <input style={inputStyle} placeholder="e.g. 101, 2B, Ground Floor"
          value={form.unit_number} onChange={e => setField("unit_number", e.target.value)} />
      </div>
    </div>
  );
}

// ── UnitCard ────────────────────────────────────────────────────────────────
function UnitCard({ unit, onEdit, onDelete }) {
  const occupied = !!unit.tenant_id;
  return (
    <div style={{
      background: BG_CARD, border: `1px solid ${BORDER}`,
      borderRadius: 16, padding: "20px", display: "flex",
      flexDirection: "column", gap: 12,
      transition: "border-color .2s, transform .2s, box-shadow .2s",
    }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = GOLD_BORDER; e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 8px 32px rgba(201,168,92,0.08)"; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = BORDER; e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "none"; }}>

      {/* icon + unit number */}
      <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
        <div style={{ width: 40, height: 40, borderRadius: 12, background: GOLD_DIM,
          color: GOLD, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <DoorIcon size={18} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: TEXT_MAIN }}>
            Unit {unit.unit_number}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 4, color: TEXT_DIM, fontSize: 12 }}>
            <BuildingIcon />
            <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {unit.property_id?.property_name || "—"}
            </span>
          </div>
        </div>
        {/* occupancy badge */}
        <div style={{
          fontSize: 10, fontWeight: 700, padding: "3px 10px", borderRadius: 20,
          background: occupied ? "rgba(16,185,129,0.1)" : "rgba(100,116,139,0.1)",
          color: occupied ? "#10b981" : TEXT_DIM,
          border: `1px solid ${occupied ? "rgba(16,185,129,0.25)" : "rgba(100,116,139,0.15)"}`,
          whiteSpace: "nowrap",
        }}>
          {occupied ? "Occupied" : "Vacant"}
        </div>
      </div>

      {/* action buttons */}
      <div style={{ display: "flex", gap: 8, paddingLeft: 52 }}>
        <button onClick={() => onEdit(unit)} style={{
          display: "flex", alignItems: "center", gap: 5, padding: "6px 12px",
          borderRadius: 8, border: "1px solid rgba(255,255,255,0.08)",
          background: "rgba(255,255,255,0.04)", color: TEXT_MID,
          fontSize: 12, cursor: "pointer", transition: "all .15s",
        }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = GOLD_BORDER; e.currentTarget.style.color = GOLD; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; e.currentTarget.style.color = TEXT_MID; }}>
          <EditIcon /> Edit
        </button>
        <button onClick={() => onDelete(unit)} style={{
          display: "flex", alignItems: "center", gap: 5, padding: "6px 12px",
          borderRadius: 8, border: "1px solid rgba(239,68,68,0.15)",
          background: "rgba(239,68,68,0.05)", color: "rgba(239,68,68,0.6)",
          fontSize: 12, cursor: "pointer", transition: "all .15s",
        }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(239,68,68,0.4)"; e.currentTarget.style.color = "#ef4444"; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(239,68,68,0.15)"; e.currentTarget.style.color = "rgba(239,68,68,0.6)"; }}>
          <TrashIcon /> Delete
        </button>
      </div>
    </div>
  );
}

// ── Modal ────────────────────────────────────────────────────────────────────
function Modal({ title, children, onConfirm, onClose, confirmLabel, saving, danger }) {
  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 1000,
      background: "rgba(0,0,0,0.7)", backdropFilter: "blur(6px)",
      display: "flex", alignItems: "center", justifyContent: "center", padding: 20,
    }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div style={{
        background: BG_MODAL,
        border: `1px solid ${danger ? "rgba(239,68,68,0.25)" : GOLD_BORDER}`,
        borderRadius: 20, padding: 28, width: "100%", maxWidth: 440,
        boxShadow: `0 24px 64px rgba(0,0,0,0.6)`,
        animation: "modalIn .25s cubic-bezier(.2,.8,.4,1) forwards",
      }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 22 }}>
          <h2 style={{ color: TEXT_MAIN, fontSize: 16, fontWeight: 700, margin: 0 }}>{title}</h2>
          <button onClick={onClose} style={{ background: "none", border: "none", color: TEXT_DIM,
            cursor: "pointer", padding: 4, display: "flex" }}>
            <XIcon />
          </button>
        </div>

        {children}

        <div style={{ display: "flex", gap: 10, marginTop: 24, justifyContent: "flex-end" }}>
          <button onClick={onClose} style={{
            padding: "9px 18px", borderRadius: 10, border: `1px solid ${BORDER}`,
            background: "transparent", color: TEXT_MID, fontSize: 13, cursor: "pointer",
          }}>Cancel</button>
          <button onClick={onConfirm} disabled={saving} style={{
            padding: "9px 20px", borderRadius: 10, border: "none",
            cursor: saving ? "not-allowed" : "pointer",
            background: danger ? "linear-gradient(135deg,#ef4444,#dc2626)" : "linear-gradient(135deg,#C9A85C,#b8964a)",
            color: danger ? "#fff" : "#0a1224", fontSize: 13, fontWeight: 700,
            opacity: saving ? 0.6 : 1,
            boxShadow: danger ? "0 0 20px rgba(239,68,68,0.25)" : "0 0 20px rgba(201,168,92,0.3)",
          }}>
            {saving ? "Please wait…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
export default function AdminUnits() {
  const { toasts, toast, removeToast } = useToast();

  const [units,      setUnits]      = useState([]);
  const [properties, setProperties] = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [search,     setSearch]     = useState("");
  const [filterProp, setFilterProp] = useState("all");

  const [modal,    setModal]    = useState(null);
  const [selected, setSelected] = useState(null);
  const [form,     setForm]     = useState(emptyForm());
  const [saving,   setSaving]   = useState(false);

  const authHeaders = () => {
    const token = localStorage.getItem("token");
    return { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) };
  };

  // fetch both properties and units in parallel
  const fetchAll = async () => {
    setLoading(true);
    try {
      const [pRes, uRes] = await Promise.all([
        fetch(`${BASE_URL}/properties`, { headers: authHeaders() }),
        fetch(`${BASE_URL}/units`,      { headers: authHeaders() }),
      ]);
      const [pData, uData] = await Promise.all([pRes.json(), uRes.json()]);
      if (!pRes.ok) throw new Error(pData.message || "Failed to load properties");
      if (!uRes.ok) throw new Error(uData.message || "Failed to load units");
      setProperties(Array.isArray(pData) ? pData : []);
      setUnits(Array.isArray(uData) ? uData : []);
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  // filtering
  const filtered = units.filter(u => {
    const propName = u.property_id?.property_name || "";
    const matchSearch = `Unit ${u.unit_number} ${propName}`.toLowerCase().includes(search.toLowerCase());
    const matchProp   = filterProp === "all" || u.property_id?._id === filterProp;
    return matchSearch && matchProp;
  });

  const openCreate = ()  => { setForm(emptyForm()); setSelected(null); setModal("create"); };
  const openEdit   = (u) => { setForm({ property_id: u.property_id?._id || "", unit_number: u.unit_number }); setSelected(u); setModal("edit"); };
  const openDelete = (u) => { setSelected(u); setModal("delete"); };
  const closeModal = ()  => { setModal(null); setSelected(null); };
  const setField   = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const validate = () => {
    if (!form.property_id)     { toast("Please select a property", "warning"); return false; }
    if (!form.unit_number.trim()) { toast("Unit number is required", "warning"); return false; }
    return true;
  };

  const handleCreate = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      const res  = await fetch(`${BASE_URL}/units`, { method: "POST", headers: authHeaders(), body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to create unit");
      // re-fetch so we get populated property_id
      await fetchAll();
      toast(`Unit ${data.unit_number} created successfully`, "success");
      closeModal();
    } catch (err) { toast(err.message, "error"); }
    finally { setSaving(false); }
  };

  const handleUpdate = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      const res  = await fetch(`${BASE_URL}/units/${selected._id}`, { method: "PUT", headers: authHeaders(), body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update unit");
      await fetchAll();
      toast(`Unit ${data.unit_number} updated`, "success");
      closeModal();
    } catch (err) { toast(err.message, "error"); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      const res = await fetch(`${BASE_URL}/units/${selected._id}`, { method: "DELETE", headers: authHeaders() });
      if (!res.ok) { const d = await res.json(); throw new Error(d.message || "Failed to delete unit"); }
      setUnits(prev => prev.filter(u => u._id !== selected._id));
      toast(`Unit ${selected.unit_number} deleted`, "info");
      closeModal();
    } catch (err) { toast(err.message, "error"); }
    finally { setSaving(false); }
  };

  // stats
  const totalUnits    = units.length;
  const vacantUnits   = units.filter(u => !u.tenant_id).length;
  const occupiedUnits = units.filter(u =>  u.tenant_id).length;

  return (
    <AdminLayout>
      <style>{`
        ${TOAST_CSS}
        @keyframes modalIn { from{opacity:0;transform:scale(.96)} to{opacity:1;transform:scale(1)} }
        @keyframes shimmer { 0%{opacity:.4} 50%{opacity:.7} 100%{opacity:.4} }
        input:focus, select:focus { border-color: ${GOLD_BORDER} !important; box-shadow: 0 0 0 3px rgba(201,168,92,0.08); }
      `}</style>

      <ToastContainer toasts={toasts} removeToast={removeToast} />

      <main style={{ flex: 1, padding: "24px 28px", overflowY: "auto" }}>

        {/* header */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 16, marginBottom: 24 }}>
          <div>
            <h1 style={{ fontSize: 20, fontWeight: 700, color: TEXT_MAIN, margin: 0 }}>Units</h1>
            <p style={{ fontSize: 13, color: TEXT_DIM, margin: "4px 0 0" }}>
              {totalUnits} total · {occupiedUnits} occupied · {vacantUnits} vacant
            </p>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={fetchAll} title="Refresh" style={{
              width: 38, height: 38, borderRadius: 10, border: `1px solid ${BORDER}`,
              background: BG_CARD, color: TEXT_DIM, cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", transition: "color .15s, border-color .15s",
            }}
              onMouseEnter={e => { e.currentTarget.style.color = GOLD; e.currentTarget.style.borderColor = GOLD_BORDER; }}
              onMouseLeave={e => { e.currentTarget.style.color = TEXT_DIM; e.currentTarget.style.borderColor = BORDER; }}>
              <RefreshIcon />
            </button>
            <button onClick={openCreate} style={{
              display: "flex", alignItems: "center", gap: 7, padding: "0 18px", height: 38,
              borderRadius: 10, border: "none", cursor: "pointer",
              background: "linear-gradient(135deg,#C9A85C,#b8964a)",
              color: "#0a1224", fontSize: 13, fontWeight: 700,
              boxShadow: "0 0 20px rgba(201,168,92,0.3)",
            }}>
              <PlusIcon /> Add Unit
            </button>
          </div>
        </div>

        {/* filters row */}
        <div style={{ display: "flex", gap: 10, marginBottom: 24, flexWrap: "wrap" }}>
          {/* search */}
          <div style={{ position: "relative", flex: "1 1 220px", maxWidth: 320 }}>
            <div style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: TEXT_DIM, pointerEvents: "none" }}>
              <SearchIcon />
            </div>
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search units…"
              style={{ ...inputStyle, paddingLeft: 36 }} />
          </div>
          {/* property filter */}
          <select value={filterProp} onChange={e => setFilterProp(e.target.value)}
            style={{ ...selectStyle, flex: "1 1 180px", maxWidth: 260 }}>
            <option value="all" style={{ background: "#0a1224" }}>All Properties</option>
            {properties.map(p => (
              <option key={p._id} value={p._id} style={{ background: "#0a1224" }}>{p.property_name}</option>
            ))}
          </select>
        </div>

        {/* loading skeletons */}
        {loading && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", gap: 16 }}>
            {[...Array(6)].map((_, i) => (
              <div key={i} style={{
                height: 120, borderRadius: 16, background: BG_CARD, border: `1px solid ${BORDER}`,
                animation: "shimmer 1.4s ease-in-out infinite", animationDelay: `${i * 0.1}s`,
              }} />
            ))}
          </div>
        )}

        {/* empty state */}
        {!loading && filtered.length === 0 && (
          <div style={{ textAlign: "center", padding: "64px 20px" }}>
            <div style={{ width: 56, height: 56, borderRadius: 16, background: GOLD_DIM, color: GOLD,
              display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
              <DoorIcon size={24} />
            </div>
            <p style={{ color: TEXT_MAIN, fontSize: 15, fontWeight: 600, margin: "0 0 6px" }}>
              {search || filterProp !== "all" ? "No units match your filters" : "No units yet"}
            </p>
            <p style={{ color: TEXT_DIM, fontSize: 13, margin: "0 0 20px" }}>
              {search || filterProp !== "all"
                ? "Try adjusting your search or filter."
                : properties.length === 0
                  ? "You need to create a property first before adding units."
                  : "Add your first unit to get started."}
            </p>
            {!search && filterProp === "all" && properties.length > 0 && (
              <button onClick={openCreate} style={{
                padding: "9px 20px", borderRadius: 10, border: "none", cursor: "pointer",
                background: "linear-gradient(135deg,#C9A85C,#b8964a)", color: "#0a1224", fontSize: 13, fontWeight: 700,
              }}>Add Unit</button>
            )}
          </div>
        )}

        {/* grid */}
        {!loading && filtered.length > 0 && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", gap: 16 }}>
            {filtered.map(u => (
              <UnitCard key={u._id} unit={u} onEdit={openEdit} onDelete={openDelete} />
            ))}
          </div>
        )}
      </main>

      {/* CREATE modal */}
      {modal === "create" && (
        <Modal title="Add New Unit" onConfirm={handleCreate} onClose={closeModal} confirmLabel="Create Unit" saving={saving}>
          <UnitForm form={form} setField={setField} properties={properties} />
        </Modal>
      )}

      {/* EDIT modal */}
      {modal === "edit" && selected && (
        <Modal title={`Edit Unit ${selected.unit_number}`} onConfirm={handleUpdate} onClose={closeModal} confirmLabel="Save Changes" saving={saving}>
          <UnitForm form={form} setField={setField} properties={properties} />
        </Modal>
      )}

      {/* DELETE modal */}
      {modal === "delete" && selected && (
        <Modal title="Delete Unit" onConfirm={handleDelete} onClose={closeModal} confirmLabel="Yes, Delete" saving={saving} danger>
          <div style={{ textAlign: "center", padding: "8px 0 4px" }}>
            <div style={{ width: 52, height: 52, borderRadius: 14, background: "rgba(239,68,68,0.1)", color: "#ef4444",
              display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
              <TrashIcon />
            </div>
            <p style={{ color: TEXT_MAIN, fontSize: 14, fontWeight: 600, margin: "0 0 8px" }}>
              Delete Unit {selected.unit_number}?
            </p>
            <p style={{ color: TEXT_DIM, fontSize: 13, lineHeight: 1.6 }}>
              This will remove the unit from{" "}
              <span style={{ color: TEXT_MID }}>{selected.property_id?.property_name}</span>.
              Any tenant assigned to this unit will be unlinked.
            </p>
          </div>
        </Modal>
      )}
    </AdminLayout>
  );
}