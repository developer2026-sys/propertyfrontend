import { useState, useEffect } from "react";
import AdminLayout from "../components/AdminLayout";
import { BASE_URL } from "../baseurl";

const GOLD     = "#C9A85C";
const BG_MAIN  = "#0a1224";
const BG_CARD  = "rgba(255,255,255,0.03)";
const BG_MODAL = "#0d1829";
const BORDER   = "rgba(255,255,255,0.07)";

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

const tradeColors = {
  plumbing:     "bg-blue-500/10 text-blue-400 border-blue-500/20",
  roofing:      "bg-slate-500/10 text-slate-400 border-slate-500/20",
  electrical:   "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  hvac:         "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
  locksmith:    "bg-purple-500/10 text-purple-400 border-purple-500/20",
  pest_control: "bg-green-500/10 text-green-400 border-green-500/20",
  handyman:     "bg-orange-500/10 text-orange-400 border-orange-500/20",
};

const inputStyle = {
  background: "rgba(255,255,255,0.04)",
  border: "1px solid rgba(255,255,255,0.08)",
  fontFamily: "'Outfit',sans-serif",
};
const selectDropStyle = {
  ...inputStyle,
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
  backgroundRepeat: "no-repeat",
  backgroundPosition: "right 10px center",
  paddingRight: 28,
};

// ── Add / Edit Modal ──────────────────────────────────────────────
function AssignmentModal({ mode, initial, properties, contractors, onSave, onClose }) {
  const [form, setForm] = useState(
    initial || { property_id: "", contractor_id: "", trade_type: "", priority_order: 1 }
  );
  const [saving, setSaving] = useState(false);
  const [error,  setError]  = useState("");

  // Filter contractors by selected trade_type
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
      const token = localStorage.getItem("token");
      const url    = mode === "edit"
        ? `${BASE_URL}/contractor-assignments/${initial._id}`
        : `${BASE_URL}/contractor-assignments`;
      const method = mode === "edit" ? "PUT" : "POST";
      const res    = await fetch(url, {
        method,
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
      const saved = await res.json();
      onSave(saved, mode);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)" }}>
      <div className="w-full max-w-md rounded-2xl p-6 space-y-5"
        style={{ background: BG_MODAL, border: `1px solid rgba(201,168,92,0.2)`, boxShadow: "0 0 60px rgba(201,168,92,0.08)" }}>

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-100">
              {mode === "edit" ? "Edit Assignment" : "New Routing Rule"}
            </h2>
            <p className="text-[11px] text-slate-600 mt-0.5">
              Link a contractor to a property for a trade type
            </p>
          </div>
          <button onClick={onClose}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-300 transition-colors"
            style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}>
            <XIcon />
          </button>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-red-400"
            style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
            <AlertIcon /> {error}
          </div>
        )}

        {/* Property */}
        <div>
          <label className="block text-[10px] text-slate-600 uppercase tracking-wider mb-1.5">Property</label>
          <select value={form.property_id} onChange={e => set("property_id", e.target.value)}
            className="w-full px-3 py-2.5 text-sm text-slate-400 outline-none rounded-lg cursor-pointer"
            style={selectDropStyle}>
            <option value="" style={{ background: BG_MAIN }}>Select property…</option>
            {properties.map(p => (
              <option key={p._id} value={p._id} style={{ background: BG_MAIN }}>{p.property_name}</option>
            ))}
          </select>
        </div>

        {/* Trade Type */}
        <div>
          <label className="block text-[10px] text-slate-600 uppercase tracking-wider mb-1.5">Trade Type</label>
          <select value={form.trade_type} onChange={e => { set("trade_type", e.target.value); set("contractor_id", ""); }}
            className="w-full px-3 py-2.5 text-sm text-slate-400 outline-none rounded-lg cursor-pointer"
            style={selectDropStyle}>
            <option value="" style={{ background: BG_MAIN }}>Select trade type…</option>
            {TRADE_TYPES.map(t => (
              <option key={t} value={t} style={{ background: BG_MAIN }}>{fmtCap(t)}</option>
            ))}
          </select>
        </div>

        {/* Contractor */}
        <div>
          <label className="block text-[10px] text-slate-600 uppercase tracking-wider mb-1.5">Contractor</label>
          <select value={form.contractor_id} onChange={e => set("contractor_id", e.target.value)}
            className="w-full px-3 py-2.5 text-sm text-slate-400 outline-none rounded-lg cursor-pointer"
            style={selectDropStyle}
            disabled={!form.trade_type}>
            <option value="" style={{ background: BG_MAIN }}>
              {form.trade_type ? "Select contractor…" : "Select trade type first…"}
            </option>
            {eligibleContractors.map(c => (
              <option key={c._id} value={c._id} style={{ background: BG_MAIN }}>
                {c.company_name} — {c.contact_name}
              </option>
            ))}
          </select>
          {form.trade_type && eligibleContractors.length === 0 && (
            <p className="text-[11px] text-amber-500/70 mt-1">
              No active contractors for {fmtCap(form.trade_type)}. Add one first.
            </p>
          )}
        </div>

        {/* Priority Order */}
        <div>
          <label className="block text-[10px] text-slate-600 uppercase tracking-wider mb-1.5">
            Priority Order
            <span className="ml-1 text-slate-700 normal-case">(1 = highest)</span>
          </label>
          <input type="number" min={1} max={99} value={form.priority_order}
            onChange={e => set("priority_order", e.target.value)}
            className="w-full px-3 py-2.5 text-sm text-slate-400 outline-none rounded-lg"
            style={inputStyle}
            onFocus={e => e.target.style.borderColor = "rgba(201,168,92,0.4)"}
            onBlur={e  => e.target.style.borderColor = "rgba(255,255,255,0.08)"}
          />
          <p className="text-[11px] text-slate-700 mt-1">
            Lower number gets assigned first. Use 2, 3… for backup contractors.
          </p>
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-1">
          <button onClick={onClose}
            className="flex-1 py-2.5 rounded-lg text-xs font-semibold text-slate-500 hover:text-slate-300 transition-colors"
            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}>
            Cancel
          </button>
          <button onClick={handleSave} disabled={saving}
            className="flex-1 py-2.5 rounded-lg text-xs font-bold text-[#0a1224] transition-all"
            style={{
              background: saving ? "rgba(201,168,92,0.5)" : "linear-gradient(135deg, #C9A85C, #b8964a)",
              boxShadow: saving ? "none" : "0 0 20px rgba(201,168,92,0.3)",
              opacity: saving ? 0.8 : 1,
            }}>
            {saving ? "Saving…" : mode === "edit" ? "Save Changes" : "Create Rule"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Delete Confirm ────────────────────────────────────────────────
function DeleteModal({ assignment, onConfirm, onClose }) {
  const [deleting, setDeleting] = useState(false);
  const property   = assignment.property_id?.property_name   || "this property";
  const contractor = assignment.contractor_id?.company_name  || "this contractor";
  const trade      = fmtCap(assignment.trade_type);

  const handleDelete = async () => {
    try {
      setDeleting(true);
      const token = localStorage.getItem("token");
      const res   = await fetch(`${BASE_URL}/contractor-assignments/${assignment._id}`, {
        method:  "DELETE",
        headers: { Authorization: `Bearer ${token}` },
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
    <div className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)" }}>
      <div className="w-full max-w-sm rounded-2xl p-6 space-y-4"
        style={{ background: BG_MODAL, border: "1px solid rgba(239,68,68,0.2)", boxShadow: "0 0 60px rgba(239,68,68,0.06)" }}>
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 text-red-400"
            style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)" }}>
            <TrashIcon />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-100">Remove Routing Rule</h2>
            <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
              Remove <span className="text-slate-300">{contractor}</span> ({trade}) from{" "}
              <span className="text-slate-300">{property}</span>? Future tickets for this trade type
              at this property will be unassigned.
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={onClose}
            className="flex-1 py-2 rounded-lg text-xs font-semibold text-slate-500 hover:text-slate-300 transition-colors"
            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}>
            Cancel
          </button>
          <button onClick={handleDelete} disabled={deleting}
            className="flex-1 py-2 rounded-lg text-xs font-bold text-red-400 transition-colors"
            style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)", opacity: deleting ? 0.7 : 1 }}>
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

  // Filters
  const [search,          setSearch]          = useState("");
  const [filterProperty,  setFilterProperty]  = useState("all");
  const [filterTrade,     setFilterTrade]     = useState("all");

  // Modals
  const [showAdd,    setShowAdd]    = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [delTarget,  setDelTarget]  = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");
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
      mode === "edit"
        ? prev.map(a => a._id === saved._id ? saved : a)
        : [saved, ...prev]
    );
    setShowAdd(false);
    setEditTarget(null);
  };

  const handleDeleted = (id) => {
    setAssignments(prev => prev.filter(a => a._id !== id));
    setDelTarget(null);
  };

  // Filtered list
  const filtered = assignments.filter(a => {
    const propName  = a.property_id?.property_name  || "";
    const compName  = a.contractor_id?.company_name || "";
    const contName  = a.contractor_id?.contact_name || "";
    const q = search.toLowerCase();
    const matchSearch = !q
      || propName.toLowerCase().includes(q)
      || compName.toLowerCase().includes(q)
      || contName.toLowerCase().includes(q)
      || (a.trade_type || "").includes(q);
    const matchProp  = filterProperty === "all" || a.property_id?._id === filterProperty;
    const matchTrade = filterTrade    === "all" || a.trade_type        === filterTrade;
    return matchSearch && matchProp && matchTrade;
  });

  const propertyOptions = [
    { value: "all", label: "All Properties" },
    ...properties.map(p => ({ value: p._id, label: p.property_name })),
  ];
  const tradeOptions = [
    { value: "all", label: "All Trade Types" },
    ...TRADE_TYPES.map(t => ({ value: t, label: fmtCap(t) })),
  ];

  // Group by property for summary badges
  const coveredTrades = {};
  assignments.forEach(a => {
    const pid = a.property_id?._id || a.property_id;
    if (!coveredTrades[pid]) coveredTrades[pid] = new Set();
    coveredTrades[pid].add(a.trade_type);
  });

  return (
    <AdminLayout>
      <main className="flex-1 p-6 overflow-y-auto">

        {/* Page header */}
        <div className="flex items-start justify-between mb-5">
          <div>
            <h1 className="text-xl font-bold text-slate-100">Routing Rules</h1>
            <p className="text-[13px] text-slate-500 mt-0.5">
              {loading ? "Loading…" : `${filtered.length} assignment${filtered.length !== 1 ? "s" : ""} · Auto-assigns tickets to contractors`}
            </p>
          </div>
          <button onClick={() => setShowAdd(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-[#0a1224] transition-all"
            style={{
              background: "linear-gradient(135deg, #C9A85C, #b8964a)",
              boxShadow: "0 0 20px rgba(201,168,92,0.3)",
            }}
            onMouseEnter={e => e.currentTarget.style.boxShadow = "0 0 28px rgba(201,168,92,0.45)"}
            onMouseLeave={e => e.currentTarget.style.boxShadow = "0 0 20px rgba(201,168,92,0.3)"}>
            <PlusIcon /> New Rule
          </button>
        </div>

        {/* Info banner */}
        <div className="flex items-start gap-3 rounded-xl px-4 py-3 mb-5"
          style={{ background: "rgba(201,168,92,0.06)", border: "1px solid rgba(201,168,92,0.15)" }}>
          <span className="mt-0.5 flex-shrink-0" style={{ color: GOLD }}><RouteIcon /></span>
          <p className="text-[12px] text-slate-400 leading-relaxed">
            Routing rules determine which contractor is auto-assigned when a tenant submits a ticket.
            Each rule links a <span className="text-slate-300">property + trade type → contractor</span>.
            Set <span className="text-slate-300">priority order 1</span> for the primary contractor,
            2 for backup, and so on.
          </p>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 mb-4 flex-wrap">
          <div className="relative flex-1 min-w-[180px]">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600"><SearchIcon /></span>
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search property, contractor, trade…"
              className="w-full rounded-lg pl-9 pr-3 py-2 text-xs text-slate-400 placeholder-slate-700 outline-none transition-all"
              style={inputStyle}
              onFocus={e => e.target.style.borderColor = "rgba(201,168,92,0.4)"}
              onBlur={e  => e.target.style.borderColor = "rgba(255,255,255,0.08)"}
            />
          </div>
          {/* Property filter */}
          <select value={filterProperty} onChange={e => setFilterProperty(e.target.value)}
            className="rounded-lg px-3 py-2 text-xs text-slate-400 outline-none cursor-pointer"
            style={selectDropStyle}>
            {propertyOptions.map(o => (
              <option key={o.value} value={o.value} style={{ background: BG_MAIN }}>{o.label}</option>
            ))}
          </select>
          {/* Trade filter */}
          <select value={filterTrade} onChange={e => setFilterTrade(e.target.value)}
            className="rounded-lg px-3 py-2 text-xs text-slate-400 outline-none cursor-pointer"
            style={selectDropStyle}>
            {tradeOptions.map(o => (
              <option key={o.value} value={o.value} style={{ background: BG_MAIN }}>{o.label}</option>
            ))}
          </select>
        </div>

        {/* Error */}
        {error && (
          <div className="rounded-xl p-4 mb-4 text-sm text-red-400"
            style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
            {error}
          </div>
        )}

        {/* Loading skeleton */}
        {loading && (
          <div className="rounded-xl overflow-hidden animate-pulse" style={{ background: BG_CARD, border: `1px solid ${BORDER}` }}>
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center gap-4 px-4 py-3" style={{ borderBottom: "1px solid rgba(255,255,255,0.03)" }}>
                <div className="h-3 rounded w-28" style={{ background: "rgba(201,168,92,0.1)" }} />
                <div className="h-3 rounded w-20" style={{ background: "rgba(255,255,255,0.05)" }} />
                <div className="h-3 rounded flex-1" style={{ background: "rgba(255,255,255,0.04)" }} />
                <div className="h-3 rounded w-12" style={{ background: "rgba(255,255,255,0.04)" }} />
              </div>
            ))}
          </div>
        )}

        {/* Table */}
        {!loading && (
          <div className="rounded-xl overflow-hidden" style={{ background: BG_CARD, border: `1px solid ${BORDER}` }}>
            <table className="w-full">
              <thead>
                <tr style={{ borderBottom: `1px solid ${BORDER}` }}>
                  {["Property","Trade Type","Contractor","Contact","Priority","Status",""].map((h, i) => (
                    <th key={i} className="text-left px-4 py-3 text-[10px] text-slate-600 uppercase tracking-wider font-semibold whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(a => {
                  const property   = a.property_id   || {};
                  const contractor = a.contractor_id  || {};
                  const isPrimary  = a.priority_order === 1;

                  return (
                    <tr key={a._id}
                      className="transition-colors border-l-2"
                      style={{
                        borderBottom: "1px solid rgba(255,255,255,0.035)",
                        borderLeftColor: isPrimary ? GOLD : "transparent",
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.02)"}
                      onMouseLeave={e => e.currentTarget.style.background = "transparent"}>

                      {/* Property */}
                      <td className="px-4 py-3">
                        <div className="text-xs font-medium text-slate-300 whitespace-nowrap">
                          {property.property_name || "—"}
                        </div>
                        <div className="text-[10px] text-slate-600">
                          {property.city ? `${property.city}, ${property.state}` : ""}
                        </div>
                      </td>

                      {/* Trade Type */}
                      <td className="px-4 py-3">
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${tradeColors[a.trade_type] || "bg-slate-500/10 text-slate-400 border-slate-500/20"}`}>
                          {fmtCap(a.trade_type)}
                        </span>
                      </td>

                      {/* Contractor */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-md flex items-center justify-center text-[9px] font-bold flex-shrink-0"
                            style={{ background: "rgba(201,168,92,0.15)", color: GOLD }}>
                            {contractor.company_name?.split(" ").map(w => w[0]).join("").slice(0,2) || "—"}
                          </div>
                          <div>
                            <div className="text-xs font-medium text-slate-300 whitespace-nowrap">
                              {contractor.company_name || "—"}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Contact */}
                      <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                        {contractor.contact_name || "—"}
                      </td>

                      {/* Priority */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            isPrimary
                              ? "text-[#C9A85C] bg-[rgba(201,168,92,0.1)] border border-[rgba(201,168,92,0.25)]"
                              : "text-slate-500 bg-slate-500/10 border border-slate-500/20"
                          }`}>
                            #{a.priority_order}
                          </span>
                          {isPrimary && (
                            <span className="text-[9px] text-slate-600">Primary</span>
                          )}
                        </div>
                      </td>

                      {/* Contractor status */}
                      <td className="px-4 py-3">
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                          contractor.status === "active"
                            ? "bg-emerald-500/10 text-emerald-400"
                            : "bg-slate-500/10 text-slate-500"
                        }`}>
                          {contractor.status ? fmtCap(contractor.status) : "—"}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <button onClick={() => setEditTarget(a)}
                            className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-600 hover:text-slate-300 transition-colors"
                            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}
                            title="Edit">
                            <EditIcon />
                          </button>
                          <button onClick={() => setDelTarget(a)}
                            className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-600 hover:text-red-400 transition-colors"
                            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}
                            title="Delete">
                            <TrashIcon />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {!loading && filtered.length === 0 && (
              <div className="text-center py-16 text-slate-600">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-4"
                  style={{ background: "rgba(201,168,92,0.08)", border: "1px solid rgba(201,168,92,0.15)" }}>
                  <span style={{ color: GOLD }}><RouteIcon /></span>
                </div>
                <p className="text-sm text-slate-500 mb-1">No routing rules yet</p>
                <p className="text-xs text-slate-700">Create a rule to enable auto-assignment</p>
                <button onClick={() => setShowAdd(true)}
                  className="mt-4 px-4 py-2 rounded-xl text-xs font-bold text-[#0a1224]"
                  style={{ background: "linear-gradient(135deg, #C9A85C, #b8964a)", boxShadow: "0 0 20px rgba(201,168,92,0.3)" }}>
                  Create First Rule
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Add Modal */}
      {showAdd && (
        <AssignmentModal
          mode="add"
          properties={properties}
          contractors={contractors}
          onSave={handleSaved}
          onClose={() => setShowAdd(false)}
        />
      )}

      {/* Edit Modal */}
      {editTarget && (
        <AssignmentModal
          mode="edit"
          initial={{
            _id:            editTarget._id,
            property_id:    editTarget.property_id?._id   || editTarget.property_id,
            contractor_id:  editTarget.contractor_id?._id || editTarget.contractor_id,
            trade_type:     editTarget.trade_type,
            priority_order: editTarget.priority_order,
          }}
          properties={properties}
          contractors={contractors}
          onSave={handleSaved}
          onClose={() => setEditTarget(null)}
        />
      )}

      {/* Delete Modal */}
      {delTarget && (
        <DeleteModal
          assignment={delTarget}
          onConfirm={handleDeleted}
          onClose={() => setDelTarget(null)}
        />
      )}
    </AdminLayout>
  );
}