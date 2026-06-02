import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { BASE_URL } from "../baseurl";
import TenantLayout, { GOLD } from "./tenantlayout";
import { useToast, ToastContainer, TOAST_CSS } from "../components/Toast";

const BLUE = "#4a90d9";
const NAVY = "#1a3a6b";

// ── Field helpers ─────────────────────────────────────────────────
const Label = ({ children }) => (
  <label style={{
    display: "block", fontSize: 10, fontWeight: 600,
    color: "#475569", textTransform: "uppercase",
    letterSpacing: "0.1em", marginBottom: 6,
  }}>
    {children}
  </label>
);

const inputStyle = {
  width: "100%",
  background: "#f8f9fb",
  border: "1.5px solid #e2e8f0",
  borderRadius: 10,
  padding: "10px 14px",
  fontSize: 13,
  color: "#1a2236",
  outline: "none",
  fontFamily: "Outfit, sans-serif",
  transition: "border-color .2s, box-shadow .2s",
  boxSizing: "border-box",
  appearance: "none",
  WebkitAppearance: "none",
};

const focusStyle = { borderColor: "#4a90d9", boxShadow: "0 0 0 3px rgba(74,144,217,0.12)", background: "#fff" };
const blurStyle  = { borderColor: "#e2e8f0", boxShadow: "none",                             background: "#f8f9fb" };

function Field({ label, children }) {
  return (
    <div style={{ marginBottom: 18 }}>
      <Label>{label}</Label>
      {children}
    </div>
  );
}

const ChevronDown = () => (
  <svg width={14} height={14} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"
    style={{ pointerEvents: "none" }}>
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

function SelectField({ value, onChange, onFocus, onBlur, disabled, children, placeholder }) {
  return (
    <div style={{ position: "relative" }}>
      <select
        value={value}
        onChange={onChange}
        onFocus={onFocus}
        onBlur={onBlur}
        disabled={disabled}
        style={{
          ...inputStyle,
          paddingRight: 36,
          cursor: disabled ? "not-allowed" : "pointer",
          opacity: disabled ? 0.5 : 1,
          color: value ? "#1a2236" : "#94a3b8",
        }}
      >
        <option value="" disabled style={{ color: "#94a3b8", background: "#fff" }}>
          {placeholder}
        </option>
        {children}
      </select>
      <div style={{
        position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)",
        color: "#94a3b8", display: "flex", alignItems: "center",
      }}>
        <ChevronDown />
      </div>
    </div>
  );
}

// ── Constants ─────────────────────────────────────────────────────
const ISSUE_TYPES = [
  { value: "plumbing",     label: "Plumbing"               },
  { value: "roofing",      label: "Roofing"                 },
  { value: "electrical",   label: "Electrical"              },
  { value: "hvac",         label: "HVAC / Air Conditioning" },
  { value: "locksmith",    label: "Locksmith"               },
  { value: "pest_control", label: "Pest Control"            },
  { value: "handyman",     label: "Handyman / General"      },
];

const PRIORITIES = [
  { value: "normal",    label: "Normal",    desc: "Non-urgent, can be scheduled" },
  { value: "high",      label: "High",      desc: "Affects daily living"         },
  { value: "emergency", label: "Emergency", desc: "Immediate danger or damage"   },
];

const CONTACT_METHODS = [
  { value: "email", label: "Email"      },
  { value: "sms",   label: "SMS / Text" },
  { value: "phone", label: "Phone Call" },
];

const priorityColors = {
  normal:    { bg: "rgba(74,144,217,0.08)",  border: "rgba(74,144,217,0.3)",  text: BLUE,     activeBg: "rgba(74,144,217,0.10)"  },
  high:      { bg: "rgba(245,158,11,0.08)",  border: "rgba(245,158,11,0.3)",  text: "#d97706", activeBg: "rgba(245,158,11,0.08)"  },
  emergency: { bg: "rgba(239,68,68,0.07)",   border: "rgba(239,68,68,0.25)",  text: "#dc2626", activeBg: "rgba(239,68,68,0.07)"   },
};

// ── Main page ─────────────────────────────────────────────────────
export default function TenantSubmit() {
  const navigate  = useNavigate();
  const openCount = 0;
  const { toasts, toast, removeToast } = useToast();

  const user    = JSON.parse(localStorage.getItem("user") || "{}");
  const profile = JSON.parse(localStorage.getItem("profile"));
  const tenantId    = profile._id || "";
  const token       = localStorage.getItem("token") || "";
  const authHeaders = { headers: { Authorization: `Bearer ${token}` } };

  // ── Properties ────────────────────────────────────────────────
  const [properties,        setProperties]        = useState([]);
  const [propertiesLoading, setPropertiesLoading] = useState(true);
  const [propertiesError,   setPropertiesError]   = useState("");

  useEffect(() => {
    setPropertiesLoading(true);
    axios
      .get(`${BASE_URL}/properties`, authHeaders)
      .then(res => setProperties(res.data))
      .catch(() => setPropertiesError("Could not load properties. Please refresh."))
      .finally(() => setPropertiesLoading(false));
  }, []);

  // ── Form state ────────────────────────────────────────────────
  const [form, setForm] = useState({
    property_id:              "",
    unit_id:                  "",
    issue_type:               "",
    priority:                 "normal",
    description:              "",
    permission_to_enter:      false,
    preferred_contact_method: "email",
  });

  // ── Units ─────────────────────────────────────────────────────
  const [units,        setUnits]        = useState([]);
  const [unitsLoading, setUnitsLoading] = useState(false);
  const [unitsError,   setUnitsError]   = useState("");

  useEffect(() => {
    if (!form.property_id) { setUnits([]); return; }
    setUnitsLoading(true);
    setUnitsError("");
    axios
      .get(`${BASE_URL}/units/property/${form.property_id}`, authHeaders)
      .then(res => {
        setUnits(res.data);
        if (!res.data?.length) setUnitsError("No units found for this property.");
      })
      .catch(() => setUnitsError("Could not load units for this property."))
      .finally(() => setUnitsLoading(false));
  }, [form.property_id]);

  const [loading, setLoading] = useState(false);
  const [touched, setTouched] = useState({});

  const set   = (key, value) => setForm(prev => ({ ...prev, [key]: value }));
  const touch = (key)        => setTouched(prev => ({ ...prev, [key]: true }));

  const handlePropertyChange = (e) => {
    const id = e.target.value;
    set("property_id", id);
    set("unit_id", "");
    touch("property_id");
  };

  const errors = {
    property_id: !form.property_id ? "Please select a property"   : "",
    unit_id:     !form.unit_id     ? "Please select a unit"        : "",
    issue_type:  !form.issue_type  ? "Please select an issue type" : "",
    description: form.description.trim().length < 10
      ? "Description must be at least 10 characters" : "",
  };

  const isValid = !errors.property_id && !errors.unit_id &&
                  !errors.issue_type  && !errors.description;

  // ── Submit ────────────────────────────────────────────────────
  const handleSubmit = async () => {
    setTouched({ property_id: true, unit_id: true, issue_type: true, description: true });
    if (!isValid) return;
    setLoading(true);
    try {
      await axios.post(
        `${BASE_URL}/tickets`,
        {
          tenant_id:                tenantId,
          property_id:              form.property_id,
          unit_id:                  form.unit_id,
          issue_type:               form.issue_type,
          priority:                 form.priority,
          description:              form.description.trim(),
          permission_to_enter:      form.permission_to_enter,
          preferred_contact_method: form.preferred_contact_method,
        },
        { headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" } }
      );
      toast("Ticket submitted! A contractor will be assigned shortly.", "success");
      setForm({ property_id: "", unit_id: "", issue_type: "", priority: "normal", description: "", permission_to_enter: false, preferred_contact_method: "email" });
      setUnits([]);
      setTouched({});
      setTimeout(() => navigate("/tenant/tickets"), 1800);
    } catch (err) {
      const msg = err?.response?.data?.message || err?.response?.data?.error || "Failed to submit ticket. Please try again.";
      toast(msg, "error");
    } finally {
      setLoading(false);
    }
  };

  const selectedProperty = properties.find(p => p._id === form.property_id);
  const selectedUnit     = units.find(u => u._id === form.unit_id);

  // ── Render ────────────────────────────────────────────────────
  return (
    <TenantLayout openCount={openCount}>
      <style>{TOAST_CSS}</style>
      <ToastContainer toasts={toasts} removeToast={removeToast} />

      <div className="animate-fade-up">
        {/* Page header */}
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: "#1a2236", margin: 0 }}>
            New Maintenance Request
          </h1>
          <p style={{ fontSize: 13, color: "#94a3b8", marginTop: 4 }}>
            Describe your issue and we'll assign a contractor right away.
          </p>
        </div>

        <div style={{
          background: "#fff",
          border: "1.5px solid #e2e8f0",
          borderRadius: 18,
          padding: "28px 24px",
          boxShadow: "0 4px 24px rgba(26,58,107,0.07)",
          width: "100%",
        }}>

          {/* ── Location section ── */}
          <div style={{
            background: "rgba(74,144,217,0.04)",
            border: "1.5px solid rgba(74,144,217,0.15)",
            borderRadius: 12,
            padding: 16,
            marginBottom: 22,
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
              <div style={{
                width: 32, height: 32, borderRadius: 9, flexShrink: 0,
                display: "flex", alignItems: "center", justifyContent: "center",
                background: "rgba(74,144,217,0.10)", color: BLUE,
              }}>
                <svg width={14} height={14} viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                  <polyline points="9 22 9 12 15 12 15 22"/>
                </svg>
              </div>
              <span style={{ fontSize: 12, fontWeight: 600, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                Location
              </span>
            </div>

            {/* Property select */}
            <div style={{ marginBottom: 12 }}>
              <Label>Property *</Label>
              {propertiesError ? (
                <p style={{ fontSize: 12, color: "#dc2626", margin: 0 }}>{propertiesError}</p>
              ) : (
                <SelectField
                  value={form.property_id}
                  onChange={handlePropertyChange}
                  onFocus={e => { e.target.style.borderColor = focusStyle.borderColor; e.target.style.boxShadow = focusStyle.boxShadow; e.target.style.background = focusStyle.background; }}
                  onBlur={e  => { e.target.style.borderColor = blurStyle.borderColor;  e.target.style.boxShadow = blurStyle.boxShadow;  e.target.style.background = blurStyle.background; }}
                  disabled={propertiesLoading}
                  placeholder={propertiesLoading ? "Loading properties…" : "Select a property"}
                >
                  {properties.map(p => (
                    <option key={p._id} value={p._id}>
                      {p.property_name}{p.city ? ` — ${p.city}${p.state ? `, ${p.state}` : ""}` : ""}
                    </option>
                  ))}
                </SelectField>
              )}
              {touched.property_id && errors.property_id && (
                <p style={{ fontSize: 11, color: "#dc2626", marginTop: 5 }}>{errors.property_id}</p>
              )}
            </div>

            {/* Unit select */}
            <div>
              <Label>Unit *</Label>
              {unitsError ? (
                <p style={{ fontSize: 12, color: "#dc2626", margin: 0 }}>{unitsError}</p>
              ) : (
                <SelectField
                  value={form.unit_id}
                  onChange={e => { set("unit_id", e.target.value); touch("unit_id"); }}
                  onFocus={e => { e.target.style.borderColor = focusStyle.borderColor; e.target.style.boxShadow = focusStyle.boxShadow; e.target.style.background = focusStyle.background; }}
                  onBlur={e  => { e.target.style.borderColor = blurStyle.borderColor;  e.target.style.boxShadow = blurStyle.boxShadow;  e.target.style.background = blurStyle.background; }}
                  disabled={!form.property_id || unitsLoading}
                  placeholder={
                    unitsLoading        ? "Loading units…"
                    : !form.property_id ? "Select a property first"
                    : "Select a unit"
                  }
                >
                  {units.map(u => (
                    <option key={u._id} value={u._id}>Unit {u.unit_number}</option>
                  ))}
                </SelectField>
              )}
              {touched.unit_id && errors.unit_id && (
                <p style={{ fontSize: 11, color: "#dc2626", marginTop: 5 }}>{errors.unit_id}</p>
              )}
            </div>

            {/* Confirmation chip */}
            {selectedProperty && selectedUnit && (
              <div style={{
                marginTop: 12, padding: "8px 12px", borderRadius: 8,
                background: "rgba(16,185,129,0.07)", border: "1px solid rgba(16,185,129,0.2)",
                display: "flex", alignItems: "center", gap: 8,
              }}>
                <svg width={12} height={12} viewBox="0 0 24 24" fill="none"
                  stroke="#059669" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
                <span style={{ fontSize: 12, color: "#059669", fontWeight: 500 }}>
                  {selectedProperty.property_name} · Unit {selectedUnit.unit_number}
                </span>
              </div>
            )}
          </div>

          {/* ── Issue Type ── */}
          <Field label="Issue Type *">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              {ISSUE_TYPES.map(opt => {
                const selected = form.issue_type === opt.value;
                return (
                  <button
                    key={opt.value}
                    onClick={() => { set("issue_type", opt.value); touch("issue_type"); }}
                    style={{
                      padding: "10px 14px", borderRadius: 10, cursor: "pointer",
                      textAlign: "left", fontSize: 13, fontFamily: "Outfit, sans-serif",
                      background: selected ? "rgba(74,144,217,0.08)" : "#f8f9fb",
                      border: selected ? "1.5px solid rgba(74,144,217,0.35)" : "1.5px solid #e2e8f0",
                      color: selected ? NAVY : "#64748b",
                      fontWeight: selected ? 600 : 400,
                      transition: "all .15s",
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            {touched.issue_type && errors.issue_type && (
              <p style={{ fontSize: 11, color: "#dc2626", marginTop: 6 }}>{errors.issue_type}</p>
            )}
          </Field>

          {/* ── Priority ── */}
          <Field label="Priority *">
            <div style={{ display: "flex", gap: 8 }}>
              {PRIORITIES.map(opt => {
                const selected = form.priority === opt.value;
                const c = priorityColors[opt.value];
                return (
                  <button
                    key={opt.value}
                    onClick={() => set("priority", opt.value)}
                    style={{
                      flex: 1, padding: "10px 8px", borderRadius: 10, cursor: "pointer",
                      textAlign: "center", fontFamily: "Outfit, sans-serif",
                      background: selected ? c.bg : "#f8f9fb",
                      border: selected ? `1.5px solid ${c.border}` : "1.5px solid #e2e8f0",
                      color: selected ? c.text : "#64748b",
                      transition: "all .15s",
                    }}
                  >
                    <div style={{ fontSize: 12, fontWeight: 600 }}>{opt.label}</div>
                    <div style={{ fontSize: 10, marginTop: 3, opacity: .8 }}>{opt.desc}</div>
                  </button>
                );
              })}
            </div>
          </Field>

          {/* ── Description ── */}
          <Field label="Description *">
            <textarea
              value={form.description}
              onChange={e => set("description", e.target.value)}
              onFocus={e => {
                e.target.style.borderColor = focusStyle.borderColor;
                e.target.style.boxShadow   = focusStyle.boxShadow;
                e.target.style.background  = focusStyle.background;
                touch("description");
              }}
              onBlur={e => {
                e.target.style.borderColor = blurStyle.borderColor;
                e.target.style.boxShadow   = blurStyle.boxShadow;
                e.target.style.background  = blurStyle.background;
              }}
              placeholder="Describe the issue in detail — location in the unit, when it started, how severe it is…"
              rows={5}
              style={{ ...inputStyle, resize: "vertical", minHeight: 100 }}
            />
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
              {touched.description && errors.description
                ? <p style={{ fontSize: 11, color: "#dc2626", margin: 0 }}>{errors.description}</p>
                : <span />
              }
              <span style={{ fontSize: 11, color: "#94a3b8" }}>
                {form.description.length} chars
              </span>
            </div>
          </Field>

          {/* ── Preferred Contact Method ── */}
          <Field label="Preferred Contact Method">
            <div style={{ display: "flex", gap: 8 }}>
              {CONTACT_METHODS.map(opt => {
                const selected = form.preferred_contact_method === opt.value;
                return (
                  <button
                    key={opt.value}
                    onClick={() => set("preferred_contact_method", opt.value)}
                    style={{
                      flex: 1, padding: "9px 12px", borderRadius: 10, cursor: "pointer",
                      fontSize: 12, fontFamily: "Outfit, sans-serif",
                      background: selected ? "rgba(74,144,217,0.08)" : "#f8f9fb",
                      border: selected ? "1.5px solid rgba(74,144,217,0.3)" : "1.5px solid #e2e8f0",
                      color: selected ? NAVY : "#64748b",
                      fontWeight: selected ? 600 : 400,
                      transition: "all .15s",
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </Field>

          {/* ── Permission to Enter ── */}
          <div style={{ marginBottom: 28 }}>
            <div
              onClick={() => set("permission_to_enter", !form.permission_to_enter)}
              style={{
                display: "flex", alignItems: "center", gap: 12,
                padding: "14px 16px", borderRadius: 12, cursor: "pointer",
                background: form.permission_to_enter ? "rgba(74,144,217,0.05)" : "#f8f9fb",
                border: form.permission_to_enter ? "1.5px solid rgba(74,144,217,0.25)" : "1.5px solid #e2e8f0",
                transition: "all .15s", userSelect: "none",
              }}
            >
              <div style={{
                width: 20, height: 20, borderRadius: 6, flexShrink: 0,
                display: "flex", alignItems: "center", justifyContent: "center",
                background: form.permission_to_enter ? "rgba(74,144,217,0.15)" : "#fff",
                border: form.permission_to_enter ? "1.5px solid rgba(74,144,217,0.5)" : "1.5px solid #e2e8f0",
                transition: "all .15s",
              }}>
                {form.permission_to_enter && (
                  <svg width={11} height={11} viewBox="0 0 24 24" fill="none"
                    stroke={BLUE} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                )}
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 500, color: "#1a2236" }}>
                  Permission to Enter
                </div>
                <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 2 }}>
                  Allow the contractor to enter your unit if you are not home
                </div>
              </div>
            </div>
          </div>

          {/* ── Submit button ── */}
          <button
            onClick={handleSubmit}
            disabled={loading}
            style={{
              width: "100%", padding: "13px 0", borderRadius: 12,
              background: loading ? "#e2e8f0" : "linear-gradient(135deg, #1a3a6b, #2d5a9e)",
              color: loading ? "#94a3b8" : "#fff",
              fontSize: 14, fontWeight: 600,
              border: "none", cursor: loading ? "not-allowed" : "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
              boxShadow: loading ? "none" : "0 4px 16px rgba(26,58,107,0.22)",
              transition: "background .2s, box-shadow .2s",
              fontFamily: "Outfit, sans-serif",
            }}
            onMouseEnter={e => { if (!loading) e.currentTarget.style.background = "linear-gradient(135deg,#22497f,#3567b5)"; }}
            onMouseLeave={e => { if (!loading) e.currentTarget.style.background = "linear-gradient(135deg,#1a3a6b,#2d5a9e)"; }}
          >
            {loading ? (
              <>
                <div style={{
                  width: 16, height: 16,
                  border: "2px solid #cbd5e1",
                  borderTopColor: "#94a3b8",
                  borderRadius: "50%",
                  animation: "spin .8s linear infinite",
                }} />
                Submitting…
              </>
            ) : (
              <>
                <svg width={15} height={15} viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                Submit Request
              </>
            )}
          </button>

          <p style={{ fontSize: 11, color: "#94a3b8", textAlign: "center", marginTop: 12 }}>
            A contractor will be automatically assigned based on your issue type.
          </p>
        </div>
      </div>
    </TenantLayout>
  );
}