import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { BASE_URL } from "../baseurl";

// ─── Axios instance ───────────────────────────────────────────────────────────
const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// ─── Toast system ─────────────────────────────────────────────────────────────
function useToast() {
  const [toasts, setToasts] = useState([]);
  const addToast = useCallback((message, type = "info") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4500);
  }, []);
  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);
  return { toasts, toast: addToast, removeToast };
}

function ToastContainer({ toasts, removeToast }) {
  const icons = {
    success: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>,
    error:   <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></svg>,
    info:    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>,
    warning: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>,
  };
  const colors = {
    success: { bg: "rgba(16,185,129,0.08)",  border: "rgba(16,185,129,0.25)", icon: "#10b981", bar: "#10b981" },
    error:   { bg: "rgba(220,38,38,0.06)",   border: "rgba(220,38,38,0.2)",  icon: "#dc2626", bar: "#dc2626" },
    info:    { bg: "rgba(74,144,217,0.08)",  border: "rgba(74,144,217,0.25)", icon: "#4a90d9", bar: "#4a90d9" },
    warning: { bg: "rgba(245,158,11,0.08)",  border: "rgba(245,158,11,0.25)", icon: "#f59e0b", bar: "#f59e0b" },
  };
  return (
    <div style={{ position: "fixed", top: 20, right: 20, zIndex: 9999, display: "flex", flexDirection: "column", gap: 10, maxWidth: 360, width: "calc(100vw - 40px)" }}>
      {toasts.map((t) => {
        const c = colors[t.type] || colors.info;
        return (
          <div key={t.id} className="toast-enter"
            style={{ background: "#fff", border: `1.5px solid ${c.border}`, borderRadius: 10, padding: "12px 14px", boxShadow: "0 4px 20px rgba(26,58,107,0.10)", display: "flex", alignItems: "flex-start", gap: 10, overflow: "hidden", position: "relative" }}>
            <div className="toast-bar" style={{ position: "absolute", bottom: 0, left: 0, height: 3, background: c.bar, borderRadius: "0 0 10px 10px" }} />
            <div style={{ color: c.icon, flexShrink: 0, marginTop: 1 }}>{icons[t.type]}</div>
            <p style={{ color: "#1a2236", fontSize: 13, lineHeight: 1.5, flex: 1, margin: 0 }}>{t.message}</p>
            <button onClick={() => removeToast(t.id)} style={{ color: "#94a3b8", background: "none", border: "none", cursor: "pointer", padding: 2, flexShrink: 0, lineHeight: 0 }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
            </button>
          </div>
        );
      })}
    </div>
  );
}

// ─── Role config ──────────────────────────────────────────────────────────────
const ROLES = [
  {
    value: "tenant",
    label: "Tenant",
    desc: "Submit & track maintenance requests",
    color: "#1a3a6b",
    endpoint: "/auth/register/tenant",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
      </svg>
    ),
  },
  {
    value: "contractor",
    label: "Contractor",
    desc: "Receive and manage job assignments",
    color: "#2d5a9e",
    endpoint: "/auth/register/contractor",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
      </svg>
    ),
  },
];

const BLUE = "#4a90d9";

// ─── Main component ───────────────────────────────────────────────────────────
export default function RegisterPage() {
  const [step, setStep] = useState(1);
  const [role, setRole] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errors, setErrors] = useState({});
  const [properties, setProperties] = useState([]);
  const [units, setUnits] = useState([]);
  const [loadingProps, setLoadingProps] = useState(false);
  const [loadingUnits, setLoadingUnits] = useState(false);
  const { toasts, toast, removeToast } = useToast();

  const [form, setForm] = useState({
    firstName: "", lastName: "", email: "", phone: "",
    password: "", confirmPassword: "",
    propertyAddress: "", unitNumber: "",
    companyName: "", tradeType: "", serviceArea: "",
  });

  const set = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    setErrors((er) => ({ ...er, [field]: "" }));
  };

  useEffect(() => {
    if (role !== "tenant") return;
    setLoadingProps(true);
    api.get(`${BASE_URL}/properties`)
      .then((res) => setProperties(res.data))
      .catch(() => toast("Could not load properties.", "error"))
      .finally(() => setLoadingProps(false));
  }, [role]);

  useEffect(() => {
    if (!form.propertyAddress) { setUnits([]); return; }
    setLoadingUnits(true);
    api.get(`${BASE_URL}/units/property/${form.propertyAddress}`)
      .then((res) => setUnits(res.data))
      .catch(() => toast("Could not load units.", "error"))
      .finally(() => setLoadingUnits(false));
  }, [form.propertyAddress]);

  const validate = () => {
    const e = {};
    if (!form.firstName.trim()) e.firstName = "Required";
    if (!form.lastName.trim()) e.lastName = "Required";
    if (!form.email.trim()) e.email = "Required";
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Invalid email";
    if (!form.phone.trim()) e.phone = "Required";
    if (!form.password) e.password = "Required";
    else if (form.password.length < 8) e.password = "Min 8 characters";
    if (form.password !== form.confirmPassword) e.confirmPassword = "Passwords do not match";
    if (role === "tenant") {
      if (!form.propertyAddress.trim()) e.propertyAddress = "Required";
      if (!form.unitNumber.trim()) e.unitNumber = "Required";
    }
    if (role === "contractor") {
      if (!form.companyName.trim()) e.companyName = "Required";
      if (!form.tradeType) e.tradeType = "Required";
      if (!form.serviceArea.trim()) e.serviceArea = "Required";
    }
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      toast("Please fix the errors before submitting.", "warning");
      return;
    }
    setLoading(true);
    const selectedRole = ROLES.find((r) => r.value === role);
    const payload =
      role === "tenant"
        ? { firstName: form.firstName, lastName: form.lastName, email: form.email, phone: form.phone, password: form.password, property_id: form.propertyAddress, unit_id: form.unitNumber }
        : { firstName: form.firstName, lastName: form.lastName, email: form.email, phone: form.phone, password: form.password, company_name: form.companyName, trade_type: form.tradeType.toLowerCase(), service_area: form.serviceArea };
    try {
      await api.post(selectedRole.endpoint, payload);
      toast("Account created successfully! You can now sign in.", "success");
      setSuccess(true);
    } catch (err) {
      if (err.response) {
        const status = err.response.status;
        const msg = err.response.data?.message || err.response.data?.error || "Registration failed. Please try again.";
        if (status === 409 || msg.toLowerCase().includes("duplicate") || msg.toLowerCase().includes("already")) {
          toast("An account with this email already exists.", "error");
          setErrors((prev) => ({ ...prev, email: "Email already in use" }));
        } else if (status === 400) {
          toast(`Validation error: ${msg}`, "error");
        } else if (status === 500) {
          toast("Server error. Please try again later.", "error");
        } else {
          toast(msg, "error");
        }
      } else if (err.request) {
        toast("Cannot reach the server. Check your connection.", "error");
      } else {
        toast("Unexpected error. Please try again.", "error");
      }
    } finally {
      setLoading(false);
    }
  };

  const selectedRole = ROLES.find((r) => r.value === role);

  // ─── Success screen ──────────────────────────────────────────────────────────
  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden" style={{ background: "#ffffff", color: "#1a2236" }}>
        <style>{CSS}</style>
        <ToastContainer toasts={toasts} removeToast={removeToast} />
        <BgDecor />
        <div className="relative z-10 text-center max-w-sm animate-fade-up">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl mb-6 relative">
            <div className="absolute inset-0 rounded-2xl pulse-ring" style={{ background: "rgba(26,58,107,0.15)" }} />
            <div className="relative w-20 h-20 rounded-2xl flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, #1a3a6b, #2d5a9e)", boxShadow: "0 10px 32px rgba(26,58,107,0.28)" }}>
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
          </div>
          <h1 className="font-display text-3xl font-bold mb-1" style={{ color: "#1a2236" }}>Total Property Management</h1>
          <p className="text-xs tracking-[0.25em] uppercase mb-6" style={{ color: BLUE }}>Partner Portal</p>
          <h2 className="text-xl font-semibold mb-3" style={{ color: "#1a2236" }}>Account Created!</h2>
          <p className="text-sm mb-8 leading-relaxed" style={{ color: "#64748b" }}>
            Your <span style={{ color: selectedRole?.color, fontWeight: 600 }}>{selectedRole?.label}</span> account has been submitted. You can now sign in and get started.
          </p>
          <a href="/"
            className="inline-flex items-center gap-2 px-8 py-3 rounded-lg text-white font-semibold text-sm transition-all"
            style={{ background: "linear-gradient(135deg, #1a3a6b, #2d5a9e)", boxShadow: "0 4px 16px rgba(26,58,107,0.22)" }}>
            Go to Sign In
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
            </svg>
          </a>
        </div>
      </div>
    );
  }

  // ─── Step 1: Role selection ───────────────────────────────────────────────────
  if (step === 1) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-10 relative overflow-hidden" style={{ background: "#ffffff", color: "#1a2236" }}>
        <style>{CSS}</style>
        <ToastContainer toasts={toasts} removeToast={removeToast} />
        <BgDecor />

        <div className="relative z-10 w-full max-w-sm">
          <Logo />

          <div className="rounded-2xl animate-fade-up-1"
            style={{ background: "#ffffff", border: "1.5px solid #e2e8f0", boxShadow: "0 4px 32px rgba(26,58,107,0.08), 0 1px 4px rgba(0,0,0,0.04)", padding: "32px 28px" }}>

            <h2 className="text-lg font-semibold mb-1" style={{ color: "#1a2236" }}>Create your account</h2>
            <p className="text-sm mb-6" style={{ color: "#64748b" }}>Select your role to get started</p>

            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 20 }}>
              {ROLES.map((r) => (
                <button key={r.value} onClick={() => setRole(r.value)}
                  className="w-full flex items-center gap-3 text-left transition-all duration-200"
                  style={{
                    padding: "14px 16px",
                    borderRadius: 10,
                    background: role === r.value ? "rgba(74,144,217,0.07)" : "#f8f9fb",
                    border: role === r.value ? `1.5px solid rgba(74,144,217,0.4)` : "1.5px solid #e2e8f0",
                    cursor: "pointer",
                  }}>
                  <div style={{ flexShrink: 0, width: 40, height: 40, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", background: role === r.value ? "rgba(26,58,107,0.1)" : "#eef2f7", color: "#1a3a6b" }}>
                    {r.icon}
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontWeight: 600, color: "#1a2236", fontSize: 14, margin: 0 }}>{r.label}</p>
                    <p style={{ color: "#64748b", fontSize: 12, margin: 0 }}>{r.desc}</p>
                  </div>
                  <div style={{ width: 18, height: 18, borderRadius: "50%", border: `2px solid ${role === r.value ? "#4a90d9" : "#cbd5e1"}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    {role === r.value && <div style={{ width: 9, height: 9, borderRadius: "50%", background: "#4a90d9" }} />}
                  </div>
                </button>
              ))}
            </div>

            <button disabled={!role} onClick={() => setStep(2)} className="login-btn"
              style={{ opacity: role ? 1 : 0.45, cursor: role ? "pointer" : "not-allowed" }}>
              Continue
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
              </svg>
            </button>

            <p className="text-center text-sm mt-5" style={{ color: "#64748b" }}>
              Already have an account?{" "}
              <a href="/" style={{ color: BLUE }} className="font-medium hover:underline">Sign in</a>
            </p>
          </div>

          <p className="mt-5 text-center text-xs animate-fade-up-4" style={{ color: "#94a3b8" }}>
            © {new Date().getFullYear()} Total Property Management · Partner Portal
          </p>
        </div>
      </div>
    );
  }

  // ─── Step 2: Registration form ────────────────────────────────────────────────
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 relative overflow-hidden" style={{ background: "#ffffff", color: "#1a2236" }}>
      <style>{CSS}</style>
      <ToastContainer toasts={toasts} removeToast={removeToast} />
      <BgDecor />

      <div className="relative z-10 w-full max-w-sm">
        <Logo />

        {/* Role badge + back */}
        <div className="flex items-center justify-center gap-3 mb-5 animate-fade-up">
          <button onClick={() => setStep(1)}
            style={{ display: "flex", alignItems: "center", gap: 5, color: "#64748b", background: "none", border: "none", cursor: "pointer", fontSize: 12 }}
            onMouseEnter={(e) => (e.currentTarget.style.color = "#1a2236")}
            onMouseLeave={(e) => (e.currentTarget.style.color = "#64748b")}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" />
            </svg>
            Change role
          </button>
          <span style={{ color: "#cbd5e1" }}>·</span>
          <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, fontWeight: 500, padding: "3px 10px", borderRadius: 20, color: "#1a3a6b", background: "rgba(74,144,217,0.1)", border: "1px solid rgba(74,144,217,0.25)" }}>
            {selectedRole?.icon}
            Registering as {selectedRole?.label}
          </span>
        </div>

        <div className="rounded-2xl animate-fade-up-1"
          style={{ background: "#ffffff", border: "1.5px solid #e2e8f0", boxShadow: "0 4px 32px rgba(26,58,107,0.08), 0 1px 4px rgba(0,0,0,0.04)", padding: "32px 28px" }}>

          <h2 className="text-lg font-semibold mb-1" style={{ color: "#1a2236" }}>Personal Information</h2>
          <p className="text-sm mb-6" style={{ color: "#64748b" }}>Fill in your details to create your account</p>

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>

            {/* Name row */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="reg-label">First Name</label>
                <input value={form.firstName} onChange={set("firstName")} placeholder="John"
                  className={`login-input ${errors.firstName ? "input-error" : ""}`} style={{ paddingLeft: 14 }} />
                {errors.firstName && <p className="err-msg">{errors.firstName}</p>}
              </div>
              <div>
                <label className="reg-label">Last Name</label>
                <input value={form.lastName} onChange={set("lastName")} placeholder="Doe"
                  className={`login-input ${errors.lastName ? "input-error" : ""}`} style={{ paddingLeft: 14 }} />
                {errors.lastName && <p className="err-msg">{errors.lastName}</p>}
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="reg-label">Email Address</label>
              <div className="relative">
                <svg style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", color: "#94a3b8" }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" />
                </svg>
                <input type="email" value={form.email} onChange={set("email")} placeholder="you@example.com"
                  className={`login-input ${errors.email ? "input-error" : ""}`} />
              </div>
              {errors.email && <p className="err-msg">{errors.email}</p>}
            </div>

            {/* Phone */}
            <div>
              <label className="reg-label">Phone Number</label>
              <div className="relative">
                <svg style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", color: "#94a3b8" }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.63 3.37 2 2 0 0 1 3.6 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.6a16 16 0 0 0 6.08 6.08l.98-.98a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
                <input type="tel" value={form.phone} onChange={set("phone")} placeholder="(555) 000-0000"
                  className={`login-input ${errors.phone ? "input-error" : ""}`} />
              </div>
              {errors.phone && <p className="err-msg">{errors.phone}</p>}
            </div>

            {/* Tenant fields */}
            {role === "tenant" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <Divider label="Property Details" />
                <div>
                  <label className="reg-label">Property</label>
                  <select value={form.propertyAddress}
                    onChange={(e) => { set("propertyAddress")(e); setForm((f) => ({ ...f, unitNumber: "" })); }}
                    disabled={loadingProps}
                    className={`login-input ${errors.propertyAddress ? "input-error" : ""}`}
                    style={{ paddingLeft: 14, appearance: "none", backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E")`, backgroundRepeat: "no-repeat", backgroundPosition: "right 12px center" }}>
                    <option value="">{loadingProps ? "Loading properties..." : "Select your property"}</option>
                    {properties.map((p) => (
                      <option key={p._id} value={p._id}>{p.property_name} — {p.address}, {p.city}</option>
                    ))}
                  </select>
                  {errors.propertyAddress && <p className="err-msg">{errors.propertyAddress}</p>}
                </div>
                {form.propertyAddress && (
                  <div>
                    <label className="reg-label">Unit</label>
                    <select value={form.unitNumber} onChange={set("unitNumber")} disabled={loadingUnits}
                      className={`login-input ${errors.unitNumber ? "input-error" : ""}`}
                      style={{ paddingLeft: 14, appearance: "none", backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E")`, backgroundRepeat: "no-repeat", backgroundPosition: "right 12px center" }}>
                      <option value="">{loadingUnits ? "Loading units..." : "Select your unit"}</option>
                      {units.length === 0 && !loadingUnits && <option disabled>No units found for this property</option>}
                      {units.map((u) => (
                        <option key={u._id} value={u._id}>Unit {u.unit_number}</option>
                      ))}
                    </select>
                    {errors.unitNumber && <p className="err-msg">{errors.unitNumber}</p>}
                  </div>
                )}
              </div>
            )}

            {/* Contractor fields */}
            {role === "contractor" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <Divider label="Company Details" />
                <div>
                  <label className="reg-label">Company Name</label>
                  <input value={form.companyName} onChange={set("companyName")} placeholder="AquaFix Plumbing LLC"
                    className={`login-input ${errors.companyName ? "input-error" : ""}`} style={{ paddingLeft: 14 }} />
                  {errors.companyName && <p className="err-msg">{errors.companyName}</p>}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="reg-label">Trade Type</label>
                    <select value={form.tradeType} onChange={set("tradeType")}
                      className={`login-input ${errors.tradeType ? "input-error" : ""}`}
                      style={{ paddingLeft: 14, appearance: "none", backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E")`, backgroundRepeat: "no-repeat", backgroundPosition: "right 12px center" }}>
                      <option value="">Select trade</option>
                      {[
                        { label: "Plumbing", value: "plumbing" },
                        { label: "Roofing", value: "roofing" },
                        { label: "Electrician", value: "electrical" },
                        { label: "HVAC", value: "hvac" },
                        { label: "Locksmith", value: "locksmith" },
                        { label: "Pest Control", value: "pest_control" },
                        { label: "Handyman", value: "handyman" },
                      ].map((t) => (
                        <option key={t.value} value={t.value}>{t.label}</option>
                      ))}
                    </select>
                    {errors.tradeType && <p className="err-msg">{errors.tradeType}</p>}
                  </div>
                  <div>
                    <label className="reg-label">Service Area</label>
                    <input value={form.serviceArea} onChange={set("serviceArea")} placeholder="Los Angeles, CA"
                      className={`login-input ${errors.serviceArea ? "input-error" : ""}`} style={{ paddingLeft: 14 }} />
                    {errors.serviceArea && <p className="err-msg">{errors.serviceArea}</p>}
                  </div>
                </div>
              </div>
            )}

            <Divider label="Security" />

            {/* Password */}
            <div>
              <label className="reg-label">Password</label>
              <div className="relative">
                <svg style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", color: "#94a3b8" }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 1 1 8 0v4" />
                </svg>
                <input type={showPassword ? "text" : "password"} value={form.password} onChange={set("password")}
                  placeholder="Min. 8 characters"
                  className={`login-input login-input-pr ${errors.password ? "input-error" : ""}`} />
                <EyeBtn show={showPassword} toggle={() => setShowPassword(!showPassword)} />
              </div>
              {errors.password && <p className="err-msg">{errors.password}</p>}
              {form.password && (
                <div style={{ display: "flex", gap: 4, marginTop: 6 }}>
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} style={{ height: 3, flex: 1, borderRadius: 4, transition: "background .3s",
                      background: form.password.length >= i * 2
                        ? i <= 1 ? "#ef4444" : i <= 2 ? "#f59e0b" : i <= 3 ? "#4a90d9" : "#10b981"
                        : "#e2e8f0" }} />
                  ))}
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="reg-label">Confirm Password</label>
              <div className="relative">
                <svg style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", color: "#94a3b8" }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 1 1 8 0v4" />
                </svg>
                <input type={showConfirm ? "text" : "password"} value={form.confirmPassword} onChange={set("confirmPassword")}
                  placeholder="Re-enter password"
                  className={`login-input login-input-pr ${errors.confirmPassword ? "input-error" : ""}`} />
                <EyeBtn show={showConfirm} toggle={() => setShowConfirm(!showConfirm)} />
              </div>
              {errors.confirmPassword && <p className="err-msg">{errors.confirmPassword}</p>}
            </div>

            {/* Submit */}
            <button type="submit" disabled={loading} className="login-btn" style={{ marginTop: 4 }}>
              {loading ? (
                <>
                  <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                  </svg>
                  Creating account...
                </>
              ) : (
                <>
                  Create Account
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
                    <line x1="19" y1="8" x2="19" y2="14" /><line x1="22" y1="11" x2="16" y2="11" />
                  </svg>
                </>
              )}
            </button>

            <p className="text-center text-sm" style={{ color: "#64748b" }}>
              Already have an account?{" "}
              <a href="/" style={{ color: BLUE }} className="font-medium hover:underline">Sign in</a>
            </p>
          </form>
        </div>

        <p className="mt-5 text-center text-xs animate-fade-up-4" style={{ color: "#94a3b8" }}>
          © {new Date().getFullYear()} Total Property Management · Partner Portal
        </p>
      </div>
    </div>
  );
}

// ─── Shared helpers ────────────────────────────────────────────────────────────
function Logo() {
  return (
    <div className="flex flex-col items-center mb-8 animate-fade-up">
      <div className="relative w-16 h-16 mb-4">
        <div className="absolute inset-0 rounded-2xl pulse-ring" style={{ background: "rgba(26,58,107,0.15)" }} />
        <div className="relative w-16 h-16 rounded-2xl flex items-center justify-center"
          style={{ background: "linear-gradient(135deg, #1a3a6b, #2d5a9e)", boxShadow: "0 8px 24px rgba(26,58,107,0.28)" }}>
          <svg width="30" height="30" viewBox="0 0 64 64" fill="none">
            <circle cx="32" cy="32" r="28" stroke="#fff" strokeWidth="2" />
            <path d="M26 30v-3a6 6 0 1 1 12 0v3" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
            <rect x="23" y="30" width="18" height="14" rx="2" stroke="#fff" strokeWidth="2.2" />
            <circle cx="32" cy="37" r="1.8" fill="#fff" />
          </svg>
        </div>
      </div>
      <h1 className="font-display text-2xl font-bold" style={{ color: "#1a2236", letterSpacing: "-0.01em" }}>
        Total Property Management
      </h1>
      <p className="text-xs tracking-[0.25em] uppercase mt-1" style={{ color: "#4a90d9" }}>
        Partner Portal
      </p>
    </div>
  );
}

function BgDecor() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden -z-0">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[480px] h-[320px] rounded-full"
        style={{ background: "radial-gradient(ellipse, rgba(74,144,217,0.07), transparent 70%)", filter: "blur(40px)" }} />
    </div>
  );
}

function Divider({ label }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <div style={{ height: 1, flex: 1, background: "#e2e8f0" }} />
      <span style={{ fontSize: 11, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.1em", padding: "0 4px" }}>{label}</span>
      <div style={{ height: 1, flex: 1, background: "#e2e8f0" }} />
    </div>
  );
}

function EyeBtn({ show, toggle }) {
  return (
    <button type="button" onClick={toggle}
      style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#94a3b8", padding: 0, display: "flex", alignItems: "center" }}>
      {show ? (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a19.7 19.7 0 0 1 5.16-6.06" />
          <path d="M22.54 12.88A19.5 19.5 0 0 0 23 12s-4-8-11-8a10.9 10.9 0 0 0-3.06.44" />
          <line x1="1" y1="1" x2="23" y2="23" />
        </svg>
      ) : (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
        </svg>
      )}
    </button>
  );
}

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Playfair+Display:wght@600;700&display=swap');
  *, *::before, *::after { font-family: 'Outfit', sans-serif; }
  .font-display { font-family: 'Playfair Display', serif; }

  @keyframes fadeUp   { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes pulse-ring { 0% { transform: scale(0.95); opacity: .5; } 50% { transform: scale(1.05); opacity: .15; } 100% { transform: scale(0.95); opacity: .5; } }
  @keyframes spin     { to { transform: rotate(360deg); } }
  @keyframes toastEnter { from { opacity: 0; transform: translateX(40px); } to { opacity: 1; transform: translateX(0); } }
  @keyframes shrinkBar  { from { width: 100%; } to { width: 0%; } }

  .animate-fade-up   { animation: fadeUp .5s ease forwards; }
  .animate-fade-up-1 { animation: fadeUp .5s .08s ease both; }
  .animate-fade-up-4 { animation: fadeUp .5s .32s ease both; }
  .animate-spin      { animation: spin .8s linear infinite; }
  .pulse-ring        { animation: pulse-ring 2.5s ease-in-out infinite; }
  .toast-enter       { animation: toastEnter .35s cubic-bezier(.2,.8,.4,1) forwards; }
  .toast-bar         { animation: shrinkBar 4.5s linear forwards; }

  .login-input {
    width: 100%;
    padding: 11px 14px 11px 40px;
    border-radius: 8px;
    font-size: 14px;
    color: #1a2236;
    background: #f8f9fb;
    border: 1.5px solid #e2e8f0;
    outline: none;
    transition: border-color .2s, box-shadow .2s;
    box-sizing: border-box;
  }
  .login-input::placeholder { color: #94a3b8; }
  .login-input:focus {
    border-color: #4a90d9;
    box-shadow: 0 0 0 3px rgba(74,144,217,0.12);
    background: #fff;
  }
  .login-input-pr { padding-right: 44px; }
  .input-error { border-color: rgba(220,38,38,0.5) !important; background: rgba(220,38,38,0.03) !important; }
  .input-error:focus { box-shadow: 0 0 0 3px rgba(220,38,38,0.08) !important; }

  .login-btn {
    width: 100%;
    padding: 12px;
    border-radius: 8px;
    font-size: 15px;
    font-weight: 600;
    color: #fff;
    background: #1a3a6b;
    border: none;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    transition: background .2s, box-shadow .2s;
  }
  .login-btn:hover:not(:disabled) { background: #22497f; box-shadow: 0 4px 16px rgba(26,58,107,0.22); }
  .login-btn:disabled { opacity: .65; cursor: not-allowed; }

  .reg-label {
    display: block;
    font-size: 11px;
    font-weight: 500;
    color: #475569;
    text-transform: uppercase;
    letter-spacing: 0.07em;
    margin-bottom: 6px;
  }
  .err-msg { font-size: 12px; color: #dc2626; margin-top: 4px; }

  input:-webkit-autofill, input:-webkit-autofill:hover, input:-webkit-autofill:focus {
    -webkit-text-fill-color: #1a2236;
    -webkit-box-shadow: 0 0 0px 1000px #f8f9fb inset;
    transition: background-color 5000s ease-in-out 0s;
  }
  select option { background: #fff; color: #1a2236; }
`;