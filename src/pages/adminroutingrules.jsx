import { useState, useEffect } from "react";
import AdminLayout from "../components/AdminLayout";
import { BASE_URL } from "../baseurl";

// ── Colour tokens ─────────────────────────────────────────────────
// The whole dark palette is replaced with the same light tokens used
// across every converted file in this suite. Keeping them at the top
// makes future tweaks trivial — change one constant, the whole file
// updates automatically.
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
const PlusIcon   = () => <Ico size={14} d={["M12 5v14","M5 12h14"]} />;
const XIcon      = () => <Ico size={14} d="M18 6L6 18M6 6l12 12" />;
const TrashIcon  = () => <Ico size={13} d={["M3 6h18","M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6","M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"]} />;
const EditIcon   = () => <Ico size={13} d={["M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7","M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"]} />;
const SearchIcon = () => <Ico size={14} d="M11 17a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM21 21l-4.35-4.35" />;
const RouteIcon  = () => <Ico size={14} d={["M3 11l19-9-9 19-2-8-8-2z"]} />;
const AlertIcon  = () => <Ico size={13} d={["M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z","M12 9v4","M12 17h.01"]} />;

// ── Helpers ───────────────────────────────────────────────────────
const fmt    = s => s?.replace(/_/g, " ") || "—";
const fmtCap = s => fmt(s).replace(/\b\w/g, c => c.toUpperCase());

const TRADE_TYPES = [
  "plumbing","roofing","electrical","hvac","locksmith","pest_control","handyman",
];

// Trade badge colours — all shifted to be readable on a white background.
// The original Tailwind classes like "text-blue-400" (#60a5fa) look fine on
// dark but are too pale on white; we swap them for saturated, accessible tones.
const tradeStyles = {
  plumbing:     { bg: "rgba(59,130,246,0.08)",  text: "#2563eb", border: "rgba(59,130,246,0.2)"  },
  roofing:      { bg: "rgba(100,116,139,0.08)", text: "#475569", border: "rgba(100,116,139,0.2)" },
  electrical:   { bg: "rgba(234,179,8,0.08)",   text: "#ca8a04", border: "rgba(234,179,8,0.2)"   },
  hvac:         { bg: "rgba(6,182,212,0.08)",   text: "#0891b2", border: "rgba(6,182,212,0.2)"   },
  locksmith:    { bg: "rgba(168,85,247,0.08)",  text: "#7c3aed", border: "rgba(168,85,247,0.2)"  },
  pest_control: { bg: "rgba(16,185,129,0.08)",  text: "#059669", border: "rgba(16,185,129,0.2)"  },
  handyman:     { bg: "rgba(249,115,22,0.08)",  text: "#c2410c", border: "rgba(249,115,22,0.2)"  },
};

function TradeBadge({ tradeType }) {
  const s = tradeStyles[tradeType] || { bg: "rgba(100,116,139,0.08)", text: "#64748b", border: "rgba(100,116,139,0.2)" };
  return (
    <span style={{ fontSize: 10, fontWeight: 600, padding: "2px 8px", borderRadius: 99, background: s.bg, color: s.text, border: `1px solid ${s.border}` }}>
      {fmtCap(tradeType)}
    </span>
  );
}

// ── Shared input/select styles ────────────────────────────────────
// The same pattern used across the whole suite: light grey at rest,
// white with a blue ring on focus.
const fieldStyle = {
  background: "#f8f9fb",
  border: `1.5px solid ${BORDER}`,
  borderRadius: 10,
  padding: "9px 12px",
  color: TEXT_MAIN,
  fontSize: 13,
  outline: "none",
  fontFamily: "'Outfit',sans-serif",
  transition: "border-color .2s, box-shadow .2s, background .2s",
  boxSizing: "border-box",
};
const selectStyle = {
  ...fieldStyle,
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
  backgroundRepeat: "no-repeat",
  backgroundPosition: "right 10px center",
  paddingRight: 28,
  appearance: "none",
  cursor: "pointer",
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

// ── Add / Edit Modal ──────────────────────────────────────────────
function AssignmentModal({ mode, initial, properties, contractors, onSave, onClose }) {
  const [form, setForm] = useState(
    initial || { property_id: "", contractor_id: "", trade_type: "", priority_order: 1 }
  );
  const [saving, setSaving] = useState(false);
  const [error,  setError]  = useState("");

  // When a trade type is selected, only show contractors who work that trade
  // and are not inactive — this prevents accidental mis-routing.
  const eligibleContractors = form.trade_type
    ? contractors.filter(c => c.trade_type === form.trade_type && c.status !== "inactive")
    : contractors.filter(c => c.status !== "inactive");

  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  const handleSave = async () => {
    if (!form.property_id || !form.contractor_id || !form.trade_type) {
      setError("Property, contractor, and trade type are required.");
      return;
    }
    try {
      setSaving(true);
      setError("");
      const token  = localStorage.getItem("token");
      const url    = mode === "edit"
        ? `${BASE_URL}/contractor-assignments/${initial._id}`
        : `${BASE_URL}/contractor-assignments`;
      const res = await fetch(url, {
        method:  mode === "edit" ? "PUT" : "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          property_id:    form.property_id,
          contractor_id:  form.contractor_id,
          trade_type:     form.trade_type,
          priority_order: Number(form.priority_order) || 1,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || "Failed to save assignment");
      }
      onSave(await res.json(), mode);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    // Semi-transparent navy backdrop instead of pure black — consistent
    // with the AdminUnits and AdminTickets modals in this suite.
    <div style={{
      position: "fixed", inset: 0, zIndex: 50,
      display: "flex", alignItems: "center", justifyContent: "center",
      background: "rgba(26,34,54,0.5)", backdropFilter: "blur(4px)",
    }}>
      <div style={{
        width: "100%", maxWidth: 440, borderRadius: 20, padding: 24,
        background: BG_MODAL,
        border: `1.5px solid ${BORDER}`,
        boxShadow: "0 24px 64px rgba(26,58,107,0.15)",
        animation: "modalIn .25s cubic-bezier(.2,.8,.4,1) forwards",
        display: "flex", flexDirection: "column", gap: 18,
      }}>

        {/* Modal header */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
          <div>
            <h2 style={{ fontSize: 15, fontWeight: 700, color: TEXT_MAIN, margin: 0 }}>
              {mode === "edit" ? "Edit Assignment" : "New Routing Rule"}
            </h2>
            <p style={{ fontSize: 11, color: TEXT_DIM, marginTop: 4 }}>
              Link a contractor to a property for a trade type
            </p>
          </div>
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

        {/* Validation error */}
        {error && (
          <div style={{
            display: "flex", alignItems: "center", gap: 8, borderRadius: 10,
            padding: "10px 12px", fontSize: 12, color: "#dc2626",
            background: "rgba(220,38,38,0.06)", border: "1px solid rgba(220,38,38,0.18)",
          }}>
            <AlertIcon /> {error}
          </div>
        )}

        {/* Property select */}
        <div>
          <label style={{ display: "block", fontSize: 10, color: TEXT_MID, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 6, fontWeight: 600 }}>Property</label>
          <select value={form.property_id} onChange={e => set("property_id", e.target.value)}
            style={{ ...selectStyle, width: "100%" }} onFocus={onFocus} onBlur={onBlur}>
            <option value="">Select property…</option>
            {properties.map(p => <option key={p._id} value={p._id}>{p.property_name}</option>)}
          </select>
        </div>

        {/* Trade type select — resetting contractor when this changes prevents
            a mismatch where the old contractor doesn't cover the new trade. */}
        <div>
          <label style={{ display: "block", fontSize: 10, color: TEXT_MID, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 6, fontWeight: 600 }}>Trade Type</label>
          <select value={form.trade_type} onChange={e => { set("trade_type", e.target.value); set("contractor_id", ""); }}
            style={{ ...selectStyle, width: "100%" }} onFocus={onFocus} onBlur={onBlur}>
            <option value="">Select trade type…</option>
            {TRADE_TYPES.map(t => <option key={t} value={t}>{fmtCap(t)}</option>)}
          </select>
        </div>

        {/* Contractor select */}
        <div>
          <label style={{ display: "block", fontSize: 10, color: TEXT_MID, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 6, fontWeight: 600 }}>Contractor</label>
          <select value={form.contractor_id} onChange={e => set("contractor_id", e.target.value)}
            style={{ ...selectStyle, width: "100%", opacity: !form.trade_type ? 0.5 : 1 }}
            disabled={!form.trade_type}
            onFocus={onFocus} onBlur={onBlur}>
            <option value="">{form.trade_type ? "Select contractor…" : "Select trade type first…"}</option>
            {eligibleContractors.map(c => (
              <option key={c._id} value={c._id}>{c.company_name} — {c.contact_name}</option>
            ))}
          </select>
          {/* Helpful nudge when no contractors are available for the chosen trade */}
          {form.trade_type && eligibleContractors.length === 0 && (
            <p style={{ fontSize: 11, color: "#d97706", marginTop: 5 }}>
              No active contractors for {fmtCap(form.trade_type)}. Add one first.
            </p>
          )}
        </div>

        {/* Priority order input */}
        <div>
          <label style={{ display: "block", fontSize: 10, color: TEXT_MID, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 6, fontWeight: 600 }}>
            Priority Order <span style={{ color: TEXT_DIM, textTransform: "none", fontWeight: 400 }}>(1 = highest)</span>
          </label>
          <input type="number" min={1} max={99} value={form.priority_order}
            onChange={e => set("priority_order", e.target.value)}
            style={{ ...fieldStyle, width: "100%" }}
            onFocus={onFocus} onBlur={onBlur}
          />
          <p style={{ fontSize: 11, color: TEXT_DIM, marginTop: 5 }}>
            Lower number gets assigned first. Use 2, 3… for backup contractors.
          </p>
        </div>

        {/* Footer buttons */}
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={onClose} style={{
            flex: 1, padding: "10px 0", borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: "pointer",
            background: "#f8f9fb", border: `1.5px solid ${BORDER}`, color: TEXT_MID, transition: "all .15s",
          }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = "#cbd5e1"; e.currentTarget.style.color = TEXT_MAIN; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = BORDER;    e.currentTarget.style.color = TEXT_MID; }}>
            Cancel
          </button>
          {/* Primary CTA — navy gradient, matching every other Save/Create button */}
          <button onClick={handleSave} disabled={saving} style={{
            flex: 1, padding: "10px 0", borderRadius: 10, fontSize: 12, fontWeight: 700, cursor: saving ? "not-allowed" : "pointer",
            background: saving ? "#e2e8f0" : "linear-gradient(135deg,#1a3a6b,#2d5a9e)",
            color: saving ? TEXT_DIM : "#fff", border: "none",
            boxShadow: saving ? "none" : "0 4px 14px rgba(26,58,107,0.2)",
            opacity: saving ? 0.8 : 1, transition: "background .2s",
          }}>
            {saving ? "Saving…" : mode === "edit" ? "Save Changes" : "Create Rule"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Delete Confirm Modal ──────────────────────────────────────────
// A focused confirmation dialog — intentionally minimal so the admin
// can't accidentally dismiss it without reading what will be deleted.
function DeleteModal({ assignment, onConfirm, onClose }) {
  const [deleting, setDeleting] = useState(false);
  const property   = assignment.property_id?.property_name  || "this property";
  const contractor = assignment.contractor_id?.company_name || "this contractor";
  const trade      = fmtCap(assignment.trade_type);

  const handleDelete = async () => {
    try {
      setDeleting(true);
      const token = localStorage.getItem("token");
      const res   = await fetch(`${BASE_URL}/contractor-assignments/${assignment._id}`, {
        method: "DELETE", headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Delete failed");
      onConfirm(assignment._id);
    } catch (err) {
      alert(err.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 50,
      display: "flex", alignItems: "center", justifyContent: "center",
      background: "rgba(26,34,54,0.5)", backdropFilter: "blur(4px)",
    }}>
      <div style={{
        width: "100%", maxWidth: 380, borderRadius: 20, padding: 24,
        background: BG_MODAL,
        // Red-tinted border signals destructive action
        border: "1.5px solid rgba(220,38,38,0.25)",
        boxShadow: "0 24px 64px rgba(220,38,38,0.08)",
        animation: "modalIn .25s cubic-bezier(.2,.8,.4,1) forwards",
        display: "flex", flexDirection: "column", gap: 20,
      }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10, flexShrink: 0,
            display: "flex", alignItems: "center", justifyContent: "center",
            background: "rgba(220,38,38,0.08)", color: "#dc2626",
            border: "1px solid rgba(220,38,38,0.2)",
          }}>
            <TrashIcon />
          </div>
          <div>
            <h2 style={{ fontSize: 14, fontWeight: 700, color: TEXT_MAIN, margin: "0 0 6px" }}>Remove Routing Rule</h2>
            <p style={{ fontSize: 12, color: TEXT_DIM, lineHeight: 1.6, margin: 0 }}>
              Remove <span style={{ color: TEXT_MAIN, fontWeight: 500 }}>{contractor}</span> ({trade}) from{" "}
              <span style={{ color: TEXT_MAIN, fontWeight: 500 }}>{property}</span>? Future tickets for this
              trade type at this property will be unassigned.
            </p>
          </div>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={onClose} style={{
            flex: 1, padding: "9px 0", borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: "pointer",
            background: "#f8f9fb", border: `1.5px solid ${BORDER}`, color: TEXT_MID, transition: "all .15s",
          }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = "#cbd5e1"; e.currentTarget.style.color = TEXT_MAIN; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = BORDER;    e.currentTarget.style.color = TEXT_MID; }}>
            Cancel
          </button>
          <button onClick={handleDelete} disabled={deleting} style={{
            flex: 1, padding: "9px 0", borderRadius: 10, fontSize: 12, fontWeight: 700, cursor: "pointer",
            background: "rgba(220,38,38,0.08)", border: "1px solid rgba(220,38,38,0.25)", color: "#dc2626",
            opacity: deleting ? 0.7 : 1, transition: "all .15s",
          }}
            onMouseEnter={e => e.currentTarget.style.background = "rgba(220,38,38,0.14)"}
            onMouseLeave={e => e.currentTarget.style.background = "rgba(220,38,38,0.08)"}>
            {deleting ? "Removing…" : "Remove Rule"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────
export default function AdminRoutingRules() {
  const [assignments,  setAssignments]  = useState([]);
  const [properties,   setProperties]   = useState([]);
  const [contractors,  setContractors]  = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState("");

  const [search,         setSearch]         = useState("");
  const [filterProperty, setFilterProperty] = useState("all");
  const [filterTrade,    setFilterTrade]    = useState("all");

  const [showAdd,    setShowAdd]    = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [delTarget,  setDelTarget]  = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const token   = localStorage.getItem("token");
        const headers = { Authorization: `Bearer ${token}` };
        const [aRes, pRes, cRes] = await Promise.all([
          fetch(`${BASE_URL}/contractor-assignments`, { headers }),
          fetch(`${BASE_URL}/properties`,             { headers }),
          fetch(`${BASE_URL}/contractors`,            { headers }),
        ]);
        if (!aRes.ok) throw new Error("Failed to load routing rules");
        setAssignments(await aRes.json());
        if (pRes.ok) setProperties(await pRes.json());
        if (cRes.ok) setContractors(await cRes.json());
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSaved = (saved, mode) => {
    setAssignments(prev =>
      mode === "edit" ? prev.map(a => a._id === saved._id ? saved : a) : [saved, ...prev]
    );
    setShowAdd(false);
    setEditTarget(null);
  };

  const handleDeleted = (id) => {
    setAssignments(prev => prev.filter(a => a._id !== id));
    setDelTarget(null);
  };

  const filtered = assignments.filter(a => {
    const propName = a.property_id?.property_name  || "";
    const compName = a.contractor_id?.company_name || "";
    const contName = a.contractor_id?.contact_name || "";
    const q = search.toLowerCase();
    const matchSearch = !q
      || propName.toLowerCase().includes(q)
      || compName.toLowerCase().includes(q)
      || contName.toLowerCase().includes(q)
      || (a.trade_type || "").includes(q);
    return matchSearch
      && (filterProperty === "all" || a.property_id?._id === filterProperty)
      && (filterTrade    === "all" || a.trade_type        === filterTrade);
  });

  const propertyOptions = [{ value: "all", label: "All Properties" }, ...properties.map(p => ({ value: p._id, label: p.property_name }))];
  const tradeOptions    = [{ value: "all", label: "All Trade Types" }, ...TRADE_TYPES.map(t => ({ value: t, label: fmtCap(t) }))];

  return (
    <AdminLayout>
      <style>{`
        @keyframes modalIn { from{opacity:0;transform:scale(.96)} to{opacity:1;transform:scale(1)} }
        @keyframes shimmer { 0%{opacity:.4} 50%{opacity:.7} 100%{opacity:.4} }
        select option { background: #fff; color: #1a2236; }
      `}</style>

      <main style={{ flex: 1, padding: "24px 28px", overflowY: "auto" }}>

        {/* Page header */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 }}>
          <div>
            <h1 style={{ fontSize: 20, fontWeight: 700, color: TEXT_MAIN, margin: 0 }}>Routing Rules</h1>
            <p style={{ fontSize: 13, color: TEXT_DIM, marginTop: 4 }}>
              {loading ? "Loading…" : `${filtered.length} assignment${filtered.length !== 1 ? "s" : ""} · Auto-assigns tickets to contractors`}
            </p>
          </div>
          {/* Navy gradient CTA — same as every other primary button in the suite */}
          <button onClick={() => setShowAdd(true)} style={{
            display: "flex", alignItems: "center", gap: 8,
            padding: "9px 18px", borderRadius: 10, border: "none", cursor: "pointer",
            background: "linear-gradient(135deg,#1a3a6b,#2d5a9e)",
            color: "#fff", fontSize: 13, fontWeight: 700,
            boxShadow: "0 4px 14px rgba(26,58,107,0.22)",
            transition: "background .2s, box-shadow .2s",
          }}
            onMouseEnter={e => { e.currentTarget.style.background = "linear-gradient(135deg,#22497f,#3567b5)"; e.currentTarget.style.boxShadow = "0 6px 20px rgba(26,58,107,0.28)"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "linear-gradient(135deg,#1a3a6b,#2d5a9e)"; e.currentTarget.style.boxShadow = "0 4px 14px rgba(26,58,107,0.22)"; }}>
            <PlusIcon /> New Rule
          </button>
        </div>

        {/* Info banner — blue tint on white instead of the original gold tint on dark */}
        <div style={{
          display: "flex", alignItems: "flex-start", gap: 12, borderRadius: 12,
          padding: "12px 16px", marginBottom: 20,
          background: "rgba(74,144,217,0.06)", border: "1px solid rgba(74,144,217,0.18)",
        }}>
          <span style={{ color: BLUE, flexShrink: 0, marginTop: 1 }}><RouteIcon /></span>
          <p style={{ fontSize: 12, color: TEXT_MID, lineHeight: 1.6, margin: 0 }}>
            Routing rules determine which contractor is auto-assigned when a tenant submits a ticket.
            Each rule links a <span style={{ color: TEXT_MAIN, fontWeight: 500 }}>property + trade type → contractor</span>.
            Set <span style={{ color: TEXT_MAIN, fontWeight: 500 }}>priority order 1</span> for the primary contractor,
            2 for backup, and so on.
          </p>
        </div>

        {/* Filters row */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20, flexWrap: "wrap" }}>
          {/* Search */}
          <div style={{ position: "relative", flex: "1 1 200px", maxWidth: 340 }}>
            <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: TEXT_DIM, pointerEvents: "none" }}>
              <SearchIcon />
            </span>
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search property, contractor, trade…"
              style={{ ...fieldStyle, width: "100%", paddingLeft: 36 }}
              onFocus={onFocus} onBlur={onBlur}
            />
          </div>
          {/* Property filter */}
          <select value={filterProperty} onChange={e => setFilterProperty(e.target.value)}
            style={selectStyle} onFocus={onFocus} onBlur={onBlur}>
            {propertyOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          {/* Trade filter */}
          <select value={filterTrade} onChange={e => setFilterTrade(e.target.value)}
            style={selectStyle} onFocus={onFocus} onBlur={onBlur}>
            {tradeOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>

        {/* Error banner */}
        {error && (
          <div style={{ borderRadius: 12, padding: "12px 16px", marginBottom: 16, fontSize: 13, color: "#dc2626", background: "rgba(220,38,38,0.06)", border: "1px solid rgba(220,38,38,0.18)" }}>
            {error}
          </div>
        )}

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
                {[110, 80, "1fr", 90, 60, 80].map((w, j) => (
                  <div key={j} style={{ height: 10, borderRadius: 6, background: "#f1f5f9", flex: w === "1fr" ? 1 : undefined, width: w === "1fr" ? undefined : w }} />
                ))}
              </div>
            ))}
          </div>
        )}

        {/* Routing rules table */}
        {!loading && (
          <div style={{
            borderRadius: 16, overflow: "hidden",
            background: BG_CARD, border: `1.5px solid ${BORDER}`,
            boxShadow: "0 2px 12px rgba(26,58,107,0.06)",
          }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: `1.5px solid ${BORDER}`, background: "#fafbfc" }}>
                  {["Property","Trade Type","Contractor","Contact","Priority","Status",""].map((h, i) => (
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
                {filtered.map((a, rowIdx) => {
                  const property   = a.property_id   || {};
                  const contractor = a.contractor_id  || {};
                  const isPrimary  = a.priority_order === 1;

                  return (
                    <tr key={a._id}
                      style={{
                        borderBottom: `1px solid ${BORDER}`,
                        // Primary assignments get a blue left accent; backups are neutral.
                        // This makes the priority hierarchy scannable at a glance.
                        borderLeft: `3px solid ${isPrimary ? BLUE : "transparent"}`,
                        background: rowIdx % 2 === 0 ? "#fff" : "#fafbfc",
                        transition: "background .15s",
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = "rgba(74,144,217,0.04)"}
                      onMouseLeave={e => e.currentTarget.style.background = rowIdx % 2 === 0 ? "#fff" : "#fafbfc"}>

                      {/* Property */}
                      <td style={{ padding: "12px 16px" }}>
                        <div style={{ fontSize: 12, fontWeight: 500, color: TEXT_MAIN, whiteSpace: "nowrap" }}>
                          {property.property_name || "—"}
                        </div>
                        <div style={{ fontSize: 10, color: TEXT_DIM }}>
                          {property.city ? `${property.city}, ${property.state}` : ""}
                        </div>
                      </td>

                      {/* Trade type badge */}
                      <td style={{ padding: "12px 16px" }}>
                        <TradeBadge tradeType={a.trade_type} />
                      </td>

                      {/* Contractor with small avatar */}
                      <td style={{ padding: "12px 16px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <div style={{
                            width: 24, height: 24, borderRadius: 7, flexShrink: 0,
                            display: "flex", alignItems: "center", justifyContent: "center",
                            fontSize: 9, fontWeight: 700,
                            background: "rgba(74,144,217,0.12)", color: BLUE,
                          }}>
                            {contractor.company_name?.split(" ").map(w => w[0]).join("").slice(0,2) || "—"}
                          </div>
                          <div style={{ fontSize: 12, fontWeight: 500, color: TEXT_MAIN, whiteSpace: "nowrap" }}>
                            {contractor.company_name || "—"}
                          </div>
                        </div>
                      </td>

                      {/* Contact person */}
                      <td style={{ padding: "12px 16px", fontSize: 12, color: TEXT_MID, whiteSpace: "nowrap" }}>
                        {contractor.contact_name || "—"}
                      </td>

                      {/* Priority badge — primary is blue, backup is neutral */}
                      <td style={{ padding: "12px 16px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <span style={{
                            fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 99,
                            background: isPrimary ? "rgba(74,144,217,0.10)" : "rgba(100,116,139,0.08)",
                            color:      isPrimary ? NAVY : TEXT_DIM,
                            border:     isPrimary ? "1px solid rgba(74,144,217,0.25)" : "1px solid rgba(100,116,139,0.15)",
                          }}>
                            #{a.priority_order}
                          </span>
                          {isPrimary && (
                            <span style={{ fontSize: 9, color: TEXT_DIM }}>Primary</span>
                          )}
                        </div>
                      </td>

                      {/* Contractor status */}
                      <td style={{ padding: "12px 16px" }}>
                        <span style={{
                          fontSize: 10, fontWeight: 600, padding: "2px 8px", borderRadius: 99,
                          background: contractor.status === "active" ? "rgba(16,185,129,0.08)" : "rgba(100,116,139,0.08)",
                          color:      contractor.status === "active" ? "#059669" : TEXT_DIM,
                        }}>
                          {contractor.status ? fmtCap(contractor.status) : "—"}
                        </span>
                      </td>

                      {/* Edit / Delete action buttons */}
                      <td style={{ padding: "12px 16px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <button onClick={() => setEditTarget(a)} title="Edit" style={{
                            width: 28, height: 28, borderRadius: 8, cursor: "pointer",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            background: "#f8f9fb", border: `1.5px solid ${BORDER}`, color: TEXT_DIM,
                            transition: "all .15s",
                          }}
                            onMouseEnter={e => { e.currentTarget.style.color = NAVY; e.currentTarget.style.borderColor = "rgba(74,144,217,0.3)"; e.currentTarget.style.background = "rgba(74,144,217,0.07)"; }}
                            onMouseLeave={e => { e.currentTarget.style.color = TEXT_DIM; e.currentTarget.style.borderColor = BORDER; e.currentTarget.style.background = "#f8f9fb"; }}>
                            <EditIcon />
                          </button>
                          <button onClick={() => setDelTarget(a)} title="Delete" style={{
                            width: 28, height: 28, borderRadius: 8, cursor: "pointer",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            background: "#f8f9fb", border: `1.5px solid ${BORDER}`, color: TEXT_DIM,
                            transition: "all .15s",
                          }}
                            onMouseEnter={e => { e.currentTarget.style.color = "#dc2626"; e.currentTarget.style.borderColor = "rgba(220,38,38,0.3)"; e.currentTarget.style.background = "rgba(220,38,38,0.06)"; }}
                            onMouseLeave={e => { e.currentTarget.style.color = TEXT_DIM; e.currentTarget.style.borderColor = BORDER; e.currentTarget.style.background = "#f8f9fb"; }}>
                            <TrashIcon />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Empty state */}
            {!loading && filtered.length === 0 && (
              <div style={{ textAlign: "center", padding: "56px 20px" }}>
                <div style={{
                  width: 48, height: 48, borderRadius: 14, margin: "0 auto 16px",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  background: "rgba(74,144,217,0.08)", color: BLUE,
                  border: "1.5px solid rgba(74,144,217,0.18)",
                }}>
                  <RouteIcon />
                </div>
                <p style={{ fontSize: 14, fontWeight: 600, color: TEXT_MAIN, margin: "0 0 6px" }}>No routing rules yet</p>
                <p style={{ fontSize: 12, color: TEXT_DIM, margin: "0 0 20px" }}>Create a rule to enable auto-assignment</p>
                <button onClick={() => setShowAdd(true)} style={{
                  padding: "9px 20px", borderRadius: 10, border: "none", cursor: "pointer",
                  background: "linear-gradient(135deg,#1a3a6b,#2d5a9e)",
                  color: "#fff", fontSize: 13, fontWeight: 700,
                  boxShadow: "0 4px 14px rgba(26,58,107,0.2)",
                }}>
                  Create First Rule
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      {showAdd && (
        <AssignmentModal mode="add" properties={properties} contractors={contractors} onSave={handleSaved} onClose={() => setShowAdd(false)} />
      )}
      {editTarget && (
        <AssignmentModal mode="edit"
          initial={{ _id: editTarget._id, property_id: editTarget.property_id?._id || editTarget.property_id, contractor_id: editTarget.contractor_id?._id || editTarget.contractor_id, trade_type: editTarget.trade_type, priority_order: editTarget.priority_order }}
          properties={properties} contractors={contractors} onSave={handleSaved} onClose={() => setEditTarget(null)}
        />
      )}
      {delTarget && (
        <DeleteModal assignment={delTarget} onConfirm={handleDeleted} onClose={() => setDelTarget(null)} />
      )}
    </AdminLayout>
  );
}