import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { BASE_URL } from "../baseurl";

// ─── Axios instance ──────────────────────────────────────────────────────────
const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// ─── Toast system ────────────────────────────────────────────────────────────
function useToast() {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = "info") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return { toasts, toast: addToast, removeToast };
}

function ToastContainer({ toasts, removeToast }) {
  const icons = {
    success: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 6 9 17 4 12" />
      </svg>
    ),
    error: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" />
      </svg>
    ),
    info: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
      </svg>
    ),
    warning: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
        <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
    ),
  };

  const colors = {
    success: { bg: "rgba(16,185,129,0.12)", border: "rgba(16,185,129,0.35)", icon: "#10b981", bar: "#10b981" },
    error:   { bg: "rgba(239,68,68,0.12)",  border: "rgba(239,68,68,0.35)",  icon: "#ef4444", bar: "#ef4444" },
    info:    { bg: "rgba(201,168,92,0.12)", border: "rgba(201,168,92,0.35)", icon: "#C9A85C", bar: "#C9A85C" },
    warning: { bg: "rgba(245,158,11,0.12)", border: "rgba(245,158,11,0.35)", icon: "#f59e0b", bar: "#f59e0b" },
  };

  return (
    <div style={{ position: "fixed", top: 20, right: 20, zIndex: 9999, display: "flex", flexDirection: "column", gap: 10, maxWidth: 360, width: "calc(100vw - 40px)" }}>
      {toasts.map((t) => {
        const c = colors[t.type] || colors.info;
        return (
          <div key={t.id} className="toast-enter"
            style={{ background: "rgba(13,21,38,0.97)", border: `1px solid ${c.border}`, borderRadius: 14, padding: "14px 16px", backdropFilter: "blur(20px)", boxShadow: `0 8px 32px rgba(0,0,0,0.5), 0 0 0 1px ${c.border}`, display: "flex", alignItems: "flex-start", gap: 12, overflow: "hidden", position: "relative" }}>
            {/* progress bar */}
            <div className="toast-bar" style={{ position: "absolute", bottom: 0, left: 0, height: 3, background: c.bar, borderRadius: "0 0 14px 14px" }} />
            <div style={{ color: c.icon, flexShrink: 0, marginTop: 1 }}>{icons[t.type]}</div>
            <p style={{ color: "#e2e8f0", fontSize: 13.5, lineHeight: 1.5, flex: 1, margin: 0 }}>{t.message}</p>
            <button onClick={() => removeToast(t.id)}
              style={{ color: "#64748b", background: "none", border: "none", cursor: "pointer", padding: 2, flexShrink: 0, lineHeight: 0 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        );
      })}
    </div>
  );
}

// ─── Role config ─────────────────────────────────────────────────────────────
const ROLES = [
  {
    value: "tenant",
    label: "Tenant",
    desc: "Submit & track maintenance requests",
    color: "#10b981",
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
    color: "#f59e0b",
    endpoint: "/auth/register/contractor",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
      </svg>
    ),
  },
];

const GOLD = "#C9A85C";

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
    // tenant
    propertyAddress: "", unitNumber: "",
    // contractor
    companyName: "", tradeType: "", serviceArea: "",
  });

  const set = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    setErrors((er) => ({ ...er, [field]: "" }));
  };

  useEffect(() => {
    if (role !== "tenant") return;
    setLoadingProps(true);
    api.get(`${BASE_URL}/properties`)                          // GET /api/properties
      .then(res => setProperties(res.data))
      .catch(() => toast("Could not load properties.", "error"))
      .finally(() => setLoadingProps(false));
  }, [role]);
  
  // Fetch units when a property is chosen
  useEffect(() => {
    if (!form.propertyAddress) { setUnits([]); return; }
    setLoadingUnits(true);
    api.get(`${BASE_URL}/units/property/${form.propertyAddress}`)  // GET /api/units/property/:propertyId
      .then(res => setUnits(res.data))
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

    // Build payload per the API docs
    const payload =
      role === "tenant"
        ? {
            firstName: form.firstName,
            lastName: form.lastName,
            email: form.email,
            phone: form.phone,
            password: form.password,
            // NOTE: property_id and unit_id are MongoDB ObjectIds that must
            // exist in the DB. Replace with real IDs or a lookup in production.
            property_id: form.propertyAddress,
            unit_id: form.unitNumber,
          }
        : {
            firstName: form.firstName,
            lastName: form.lastName,
            email: form.email,
            phone: form.phone,
            password: form.password,
            company_name: form.companyName,
            trade_type: form.tradeType.toLowerCase(),
            service_area: form.serviceArea,
          };

    try {
      await api.post(selectedRole.endpoint, payload);
      toast("Account created successfully! You can now sign in.", "success");
      setSuccess(true);
    } catch (err) {
      if (err.response) {
        const status = err.response.status;
        const msg =
          err.response.data?.message ||
          err.response.data?.error ||
          "Registration failed. Please try again.";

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

  const inputBase = (field) => ({
    style: {
      background: errors[field] ? "rgba(239,68,68,0.05)" : "rgba(255,255,255,0.06)",
      border: errors[field] ? "1px solid rgba(239,68,68,0.5)" : "1px solid rgba(255,255,255,0.1)",
    },
    onFocus: (e) => { if (!errors[field]) e.target.style.borderColor = "rgba(201,168,92,0.6)"; },
    onBlur:  (e) => { if (!errors[field]) e.target.style.borderColor = "rgba(255,255,255,0.1)"; },
    className: "w-full px-4 py-3 rounded-xl text-sm text-slate-100 placeholder-slate-500 outline-none transition-all duration-200",
  });

  const inputWithIcon = (field) => ({
    ...inputBase(field),
    className: "w-full pl-10 pr-4 py-3 rounded-xl text-sm text-slate-100 placeholder-slate-500 outline-none transition-all duration-200",
  });

  // ─── Success screen ─────────────────────────────────────────────────────────
  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden" style={{ background: "#0a1224", color: "#f1f5f9" }}>
        <style>{CSS}</style>
        <ToastContainer toasts={toasts} removeToast={removeToast} />
        <BgDecor />
        <div className="relative z-10 text-center max-w-sm animate-fade-up">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl mb-6 relative">
            <div className="absolute inset-0 rounded-2xl pulse-ring" style={{ background: "rgba(201,168,92,0.35)" }} />
            <div className="relative w-20 h-20 rounded-2xl flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, #C9A85C, #8a7740)", boxShadow: "0 10px 40px rgba(201,168,92,0.45)" }}>
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
          </div>
          <h1 className="font-display text-3xl font-bold text-white mb-1">Total Property Management</h1>
          <p className="text-sm tracking-[0.3em] uppercase mb-6" style={{ color: GOLD }}>Cleaners</p>
          <h2 className="text-xl font-semibold text-white mb-3">Account Created!</h2>
          <p className="text-slate-400 text-sm mb-8 leading-relaxed">
            Your <span style={{ color: selectedRole?.color }}>{selectedRole?.label}</span> account has been submitted. You can now sign in and get started.
          </p>
          <a href="/"
            className="inline-flex items-center gap-2 px-8 py-3 rounded-xl text-white font-semibold text-sm transition-all"
            style={{ background: "linear-gradient(135deg, #C9A85C, #b8964a)", boxShadow: "0 0 30px rgba(201,168,92,0.35)" }}>
            Go to Sign In
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
            </svg>
          </a>
        </div>
      </div>
    );
  }

  // ─── Step 1: Role selection ──────────────────────────────────────────────────
  if (step === 1) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-10 relative overflow-hidden" style={{ background: "#0a1224", color: "#f1f5f9" }}>
        <style>{CSS}</style>
        <ToastContainer toasts={toasts} removeToast={removeToast} />
        <BgDecor />

        <div className="relative z-10 w-full max-w-md">
          <FloatingShapes />
          <Logo />

          <div className="rounded-3xl p-7 sm:p-9 animate-fade-up-1"
            style={{ background: "rgba(19,29,46,0.85)", border: "1px solid rgba(255,255,255,0.08)", backdropFilter: "blur(20px)", boxShadow: "0 25px 60px -15px rgba(0,0,0,0.6)" }}>

            <h2 className="text-xl font-semibold text-white">Create your account</h2>
            <p className="text-sm text-slate-400 mt-1 mb-7">Select your role to get started</p>

            <div className="space-y-3 mb-7">
              {ROLES.map((r) => (
                <button key={r.value} onClick={() => setRole(r.value)}
                  className="w-full flex items-center gap-4 p-4 rounded-xl text-left transition-all duration-200 hover:scale-[1.01]"
                  style={{
                    background: role === r.value ? `${r.color}15` : "rgba(255,255,255,0.04)",
                    border: role === r.value ? `1px solid ${r.color}50` : "1px solid rgba(255,255,255,0.08)",
                  }}>
                  <div className="flex-shrink-0 w-11 h-11 rounded-xl flex items-center justify-center"
                    style={{ background: role === r.value ? `${r.color}25` : "rgba(255,255,255,0.06)", color: r.color }}>
                    {r.icon}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-white text-sm">{r.label}</p>
                    <p className="text-slate-400 text-xs mt-0.5">{r.desc}</p>
                  </div>
                  <div className="w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all"
                    style={{ borderColor: role === r.value ? r.color : "rgba(255,255,255,0.2)", color: r.color }}>
                    {role === r.value && <div className="w-2.5 h-2.5 rounded-full" style={{ background: r.color }} />}
                  </div>
                </button>
              ))}
            </div>

            <button disabled={!role} onClick={() => setStep(2)}
              className="w-full py-3 rounded-xl font-semibold text-white flex items-center justify-center gap-2 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ background: "linear-gradient(135deg, #C9A85C, #b8964a)", boxShadow: role ? "0 0 30px rgba(201,168,92,0.35)" : "none" }}
              onMouseEnter={(e) => role && (e.currentTarget.style.boxShadow = "0 0 40px rgba(201,168,92,0.55)")}
              onMouseLeave={(e) => (e.currentTarget.style.boxShadow = role ? "0 0 30px rgba(201,168,92,0.35)" : "none")}>
              Continue
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
              </svg>
            </button>

            <p className="text-center text-sm text-slate-500 mt-5">
              Already have an account?{" "}
              <a href="/" style={{ color: GOLD }} className="font-medium hover:underline transition-colors">Sign in</a>
            </p>
          </div>

          <p className="mt-6 text-center text-xs text-slate-500 animate-fade-up-4">
            © {new Date().getFullYear()} Total Property Management · Partner Portal
          </p>
        </div>
      </div>
    );
  }

  // ─── Step 2: Registration form ───────────────────────────────────────────────
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 relative overflow-hidden" style={{ background: "#0a1224", color: "#f1f5f9" }}>
      <style>{CSS}</style>
      <ToastContainer toasts={toasts} removeToast={removeToast} />
      <BgDecor />

      <div className="relative z-10 w-full max-w-md">
        <FloatingShapes />
        <Logo />

        {/* Role badge + back */}
        <div className="flex items-center justify-center gap-3 mb-6 animate-fade-up">
          <button onClick={() => setStep(1)} className="flex items-center gap-1.5 text-slate-400 hover:text-slate-200 text-xs transition-colors">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" />
            </svg>
            Change role
          </button>
          <span className="text-slate-700">·</span>
          <span className="flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full"
            style={{ color: selectedRole?.color, background: `${selectedRole?.color}15`, border: `1px solid ${selectedRole?.color}30` }}>
            {selectedRole?.icon}
            Registering as {selectedRole?.label}
          </span>
        </div>

        <div className="rounded-3xl p-7 sm:p-9 animate-fade-up-1"
          style={{ background: "rgba(19,29,46,0.85)", border: "1px solid rgba(255,255,255,0.08)", backdropFilter: "blur(20px)", boxShadow: "0 25px 60px -15px rgba(0,0,0,0.6)" }}>

          <h2 className="text-xl font-semibold text-white">Personal Information</h2>
          <p className="text-sm text-slate-400 mt-1 mb-7">Fill in your details to create your account</p>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Name row */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2 uppercase tracking-wider">First Name</label>
                <input value={form.firstName} onChange={set("firstName")} placeholder="John" {...inputBase("firstName")} />
                {errors.firstName && <p className="text-xs text-red-400 mt-1">{errors.firstName}</p>}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2 uppercase tracking-wider">Last Name</label>
                <input value={form.lastName} onChange={set("lastName")} placeholder="Doe" {...inputBase("lastName")} />
                {errors.lastName && <p className="text-xs text-red-400 mt-1">{errors.lastName}</p>}
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-2 uppercase tracking-wider">Email Address</label>
              <div className="relative">
                <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" />
                </svg>
                <input type="email" value={form.email} onChange={set("email")} placeholder="you@example.com" {...inputWithIcon("email")} />
              </div>
              {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email}</p>}
            </div>

            {/* Phone */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-2 uppercase tracking-wider">Phone Number</label>
              <div className="relative">
                <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.63 3.37 2 2 0 0 1 3.6 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.6a16 16 0 0 0 6.08 6.08l.98-.98a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
                <input type="tel" value={form.phone} onChange={set("phone")} placeholder="(555) 000-0000" {...inputWithIcon("phone")} />
              </div>
              {errors.phone && <p className="text-xs text-red-400 mt-1">{errors.phone}</p>}
            </div>

            {role === "tenant" && (
  <div className="space-y-4 pt-1">
    <Divider label="Property Details" />

    {/* Property dropdown */}
    <div>
      <label className="block text-xs font-medium text-slate-300 mb-2 uppercase tracking-wider">
        Property
      </label>
      <select
        value={form.propertyAddress}
        onChange={(e) => {
          set("propertyAddress")(e);
          setForm(f => ({ ...f, unitNumber: "" })); // reset unit on property change
        }}
        disabled={loadingProps}
        className="w-full px-4 py-3 rounded-xl text-sm text-slate-100 outline-none transition-all"
        style={{
          background: "#131d2e",
          border: errors.propertyAddress
            ? "1px solid rgba(239,68,68,0.5)"
            : "1px solid rgba(255,255,255,0.1)"
        }}
        onFocus={e => (e.target.style.borderColor = "rgba(201,168,92,0.6)")}
        onBlur={e => (e.target.style.borderColor = errors.propertyAddress
          ? "rgba(239,68,68,0.5)"
          : "rgba(255,255,255,0.1)")}
      >
        <option value="">
          {loadingProps ? "Loading properties..." : "Select your property"}
        </option>
        {properties.map(p => (
          <option key={p._id} value={p._id}>
            {p.property_name} — {p.address}, {p.city}
          </option>
        ))}
      </select>
      {errors.propertyAddress && (
        <p className="text-xs text-red-400 mt-1">{errors.propertyAddress}</p>
      )}
    </div>

    {/* Unit dropdown — only appears after property is selected */}
    {form.propertyAddress && (
      <div>
        <label className="block text-xs font-medium text-slate-300 mb-2 uppercase tracking-wider">
          Unit
        </label>
        <select
          value={form.unitNumber}
          onChange={set("unitNumber")}
          disabled={loadingUnits}
          className="w-full px-4 py-3 rounded-xl text-sm text-slate-100 outline-none transition-all"
          style={{
            background: "#131d2e",
            border: errors.unitNumber
              ? "1px solid rgba(239,68,68,0.5)"
              : "1px solid rgba(255,255,255,0.1)"
          }}
          onFocus={e => (e.target.style.borderColor = "rgba(201,168,92,0.6)")}
          onBlur={e => (e.target.style.borderColor = errors.unitNumber
            ? "rgba(239,68,68,0.5)"
            : "rgba(255,255,255,0.1)")}
        >
          <option value="">
            {loadingUnits ? "Loading units..." : "Select your unit"}
          </option>
          {units.length === 0 && !loadingUnits && (
            <option disabled>No units found for this property</option>
          )}
          {units.map(u => (
            <option key={u._id} value={u._id}>
              Unit {u.unit_number}
            </option>
          ))}
        </select>
        {errors.unitNumber && (
          <p className="text-xs text-red-400 mt-1">{errors.unitNumber}</p>
        )}
      </div>
    )}
  </div>
)}

            {/* Contractor fields */}
            {role === "contractor" && (
              <div className="space-y-4 pt-1">
                <Divider label="Company Details" />
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-2 uppercase tracking-wider">Company Name</label>
                  <input value={form.companyName} onChange={set("companyName")} placeholder="AquaFix Plumbing LLC" {...inputBase("companyName")} />
                  {errors.companyName && <p className="text-xs text-red-400 mt-1">{errors.companyName}</p>}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-2 uppercase tracking-wider">Trade Type</label>
                    <select value={form.tradeType} onChange={set("tradeType")}
                      className="w-full px-4 py-3 rounded-xl text-sm text-slate-100 outline-none transition-all duration-200"
                      style={{ background: "#131d2e", border: errors.tradeType ? "1px solid rgba(239,68,68,0.5)" : "1px solid rgba(255,255,255,0.1)" }}
                      onFocus={(e) => (e.target.style.borderColor = "rgba(201,168,92,0.6)")}
                      onBlur={(e) => (e.target.style.borderColor = errors.tradeType ? "rgba(239,68,68,0.5)" : "rgba(255,255,255,0.1)")}>
                      <option value="">Select trade</option>
                      {[
                        { label: "Plumbing",     value: "plumbing" },
                        { label: "Roofing",      value: "roofing" },
                        { label: "Electrician",  value: "electrical" },
                        { label: "HVAC",         value: "hvac" },
                        { label: "Locksmith",    value: "locksmith" },
                        { label: "Pest Control", value: "pest_control" },
                        { label: "Handyman",     value: "handyman" },
                      ].map((t) => (
                        <option key={t.value} value={t.value}>{t.label}</option>
                      ))}
                    </select>
                    {errors.tradeType && <p className="text-xs text-red-400 mt-1">{errors.tradeType}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-2 uppercase tracking-wider">Service Area</label>
                    <input value={form.serviceArea} onChange={set("serviceArea")} placeholder="Los Angeles, CA" {...inputBase("serviceArea")} />
                    {errors.serviceArea && <p className="text-xs text-red-400 mt-1">{errors.serviceArea}</p>}
                  </div>
                </div>
              </div>
            )}

            <Divider label="Security" />

            {/* Password */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-2 uppercase tracking-wider">Password</label>
              <div className="relative">
                <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 1 1 8 0v4" />
                </svg>
                <input type={showPassword ? "text" : "password"} value={form.password} onChange={set("password")}
                  placeholder="Min. 8 characters"
                  className="w-full pl-10 pr-12 py-3 rounded-xl text-sm text-slate-100 placeholder-slate-500 outline-none transition-all duration-200"
                  style={inputBase("password").style}
                  onFocus={(e) => { if (!errors.password) e.target.style.borderColor = "rgba(201,168,92,0.6)"; }}
                  onBlur={(e)  => { if (!errors.password) e.target.style.borderColor = "rgba(255,255,255,0.1)"; }} />
                <EyeBtn show={showPassword} toggle={() => setShowPassword(!showPassword)} />
              </div>
              {errors.password && <p className="text-xs text-red-400 mt-1">{errors.password}</p>}
              {form.password && (
                <div className="flex gap-1 mt-2">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-1 flex-1 rounded-full transition-all duration-300"
                      style={{ background: form.password.length >= i * 2
                        ? i <= 1 ? "#ef4444" : i <= 2 ? "#f59e0b" : i <= 3 ? "#C9A85C" : "#10b981"
                        : "rgba(255,255,255,0.08)" }} />
                  ))}
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-2 uppercase tracking-wider">Confirm Password</label>
              <div className="relative">
                <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 1 1 8 0v4" />
                </svg>
                <input type={showConfirm ? "text" : "password"} value={form.confirmPassword} onChange={set("confirmPassword")}
                  placeholder="Re-enter password"
                  className="w-full pl-10 pr-12 py-3 rounded-xl text-sm text-slate-100 placeholder-slate-500 outline-none transition-all duration-200"
                  style={inputBase("confirmPassword").style}
                  onFocus={(e) => { if (!errors.confirmPassword) e.target.style.borderColor = "rgba(201,168,92,0.6)"; }}
                  onBlur={(e)  => { if (!errors.confirmPassword) e.target.style.borderColor = "rgba(255,255,255,0.1)"; }} />
                <EyeBtn show={showConfirm} toggle={() => setShowConfirm(!showConfirm)} />
              </div>
              {errors.confirmPassword && <p className="text-xs text-red-400 mt-1">{errors.confirmPassword}</p>}
            </div>

            {/* Submit */}
            <button type="submit" disabled={loading}
              className="w-full py-3 rounded-xl font-semibold text-white flex items-center justify-center gap-2 transition-all duration-200 disabled:opacity-70 mt-2"
              style={{ background: "linear-gradient(135deg, #C9A85C, #b8964a)", boxShadow: "0 0 30px rgba(201,168,92,0.35)" }}
              onMouseEnter={(e) => !loading && (e.currentTarget.style.boxShadow = "0 0 40px rgba(201,168,92,0.55)")}
              onMouseLeave={(e) => (e.currentTarget.style.boxShadow = "0 0 30px rgba(201,168,92,0.35)")}>
              {loading ? (
                <>
                  <svg className="animate-spin" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                  </svg>
                  Creating account...
                </>
              ) : (
                <>
                  Create Account
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
                    <line x1="19" y1="8" x2="19" y2="14" /><line x1="22" y1="11" x2="16" y2="11" />
                  </svg>
                </>
              )}
            </button>

            <p className="text-center text-sm text-slate-500">
              Already have an account?{" "}
              <a href="/" style={{ color: GOLD }} className="font-medium hover:underline transition-colors">Sign in</a>
            </p>
          </form>
        </div>

        <p className="mt-6 text-center text-xs text-slate-500 animate-fade-up-4">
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
      <div className="relative w-20 h-20 mb-4">
        <div className="absolute inset-0 rounded-2xl pulse-ring" style={{ background: "rgba(201,168,92,0.35)" }} />
        <div className="relative w-20 h-20 rounded-2xl flex items-center justify-center"
          style={{ background: "linear-gradient(135deg, #C9A85C, #8a7740)", boxShadow: "0 10px 40px rgba(201,168,92,0.45)" }}>
          <svg width="36" height="36" viewBox="0 0 64 64" fill="none">
            <circle cx="32" cy="32" r="28" stroke="#fff" strokeWidth="2" />
            <path d="M26 30v-3a6 6 0 1 1 12 0v3" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
            <rect x="23" y="30" width="18" height="14" rx="2" stroke="#fff" strokeWidth="2.2" />
            <circle cx="32" cy="37" r="1.8" fill="#fff" />
          </svg>
        </div>
      </div>
      <h1 className="font-display text-3xl font-bold text-white">Total Property Management</h1>
      <p className="text-sm tracking-[0.3em] uppercase mt-1" style={{ color: GOLD }}>Cleaners</p>
    </div>
  );
}

function FloatingShapes() {
  return (
    <>
      <div className="pointer-events-none absolute -top-10 -left-10 w-16 h-16 rounded-2xl animate-float"
        style={{ background: "linear-gradient(135deg, rgba(201,168,92,0.3), rgba(201,168,92,0.05))", border: "1px solid rgba(201,168,92,0.2)" }} />
      <div className="pointer-events-none absolute -bottom-10 -right-6 w-12 h-12 rounded-xl animate-float2"
        style={{ background: "linear-gradient(135deg, rgba(201,168,92,0.2), rgba(201,168,92,0.04))", border: "1px solid rgba(201,168,92,0.15)" }} />
    </>
  );
}

function BgDecor() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden -z-0">
      <div className="absolute inset-0 opacity-[0.07]"
        style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full blur-3xl"
        style={{ background: "radial-gradient(circle, rgba(201,168,92,0.25), transparent 70%)" }} />
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] rounded-full blur-3xl"
        style={{ background: "radial-gradient(circle, rgba(201,168,92,0.12), transparent 70%)" }} />
    </div>
  );
}

function Divider({ label }) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-px flex-1" style={{ background: "rgba(255,255,255,0.08)" }} />
      <span className="text-xs text-slate-500 uppercase tracking-widest px-2">{label}</span>
      <div className="h-px flex-1" style={{ background: "rgba(255,255,255,0.08)" }} />
    </div>
  );
}

function EyeBtn({ show, toggle }) {
  return (
    <button type="button" onClick={toggle}
      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors">
      {show ? (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a19.7 19.7 0 0 1 5.16-6.06" />
          <path d="M22.54 12.88A19.5 19.5 0 0 0 23 12s-4-8-11-8a10.9 10.9 0 0 0-3.06.44" />
          <line x1="1" y1="1" x2="23" y2="23" />
        </svg>
      ) : (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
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
  @keyframes float  { 0%,100%{transform:translateY(0) rotate(0)} 50%{transform:translateY(-20px) rotate(5deg)} }
  @keyframes float2 { 0%,100%{transform:translateY(0) rotate(0)} 50%{transform:translateY(-14px) rotate(-4deg)} }
  @keyframes fadeUp { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
  @keyframes pulse-ring { 0%{transform:scale(0.95);opacity:.6} 50%{transform:scale(1.05);opacity:.2} 100%{transform:scale(0.95);opacity:.6} }
  @keyframes spin { to{transform:rotate(360deg)} }
  @keyframes toastEnter { from{opacity:0;transform:translateX(40px)} to{opacity:1;transform:translateX(0)} }
  @keyframes shrinkBar { from{width:100%} to{width:0%} }
  .animate-float   { animation: float 6s ease-in-out infinite; }
  .animate-float2  { animation: float2 8s ease-in-out infinite; }
  .animate-fade-up { animation: fadeUp .6s ease forwards; }
  .animate-fade-up-1 { animation: fadeUp .6s .1s ease both; }
  .animate-fade-up-4 { animation: fadeUp .6s .4s ease both; }
  .animate-spin    { animation: spin .8s linear infinite; }
  .pulse-ring      { animation: pulse-ring 2.5s ease-in-out infinite; }
  .toast-enter     { animation: toastEnter .35s cubic-bezier(.2,.8,.4,1) forwards; }
  .toast-bar       { animation: shrinkBar 4.5s linear forwards; }
  input:-webkit-autofill, input:-webkit-autofill:hover, input:-webkit-autofill:focus {
    -webkit-text-fill-color: #f1f5f9;
    -webkit-box-shadow: 0 0 0px 1000px #131d2e inset;
    transition: background-color 5000s ease-in-out 0s;
  }
  select option { background: #131d2e; color: #f1f5f9; }
`;