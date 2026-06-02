import { useState } from "react";
import axios from "axios";
import { BASE_URL } from "../baseurl";
import { useNavigate } from "react-router-dom";
import { useToast, ToastContainer } from "../components/Toast";

const api = axios.create({ baseURL: BASE_URL });

// ── Icons ──────────────────────────────────────────────────────────
const Ico = ({ d, size = 16, sw = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
    {Array.isArray(d) ? d.map((p, i) => <path key={i} d={p} />) : <path d={d} />}
  </svg>
);
const MailIcon     = () => <Ico size={15} d={["M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z","M22 6l-10 7L2 6"]} />;
const LockIcon     = () => <Ico size={15} d={["M19 11H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2z","M7 11V7a5 5 0 0 1 10 0v4"]} />;
const UserIcon     = () => <Ico size={15} d={["M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2","M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"]} />;
const PhoneIcon    = () => <Ico size={15} d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.62 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 9.91a16 16 0 0 0 6.16 6.16l.97-.97a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />;
const BuildingIcon = () => <Ico size={15} d={["M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"]} />;
const ShieldIcon   = () => <Ico size={16} sw={1.8} d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />;
const EyeIcon      = ({ open }) => open
  ? <Ico size={15} d={["M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8","M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"]} />
  : <Ico size={15} d={["M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94","M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19","M1 1l22 22"]} />;
const CheckIcon    = () => <Ico size={10} sw={3} d="M20 6L9 17 4 12" />;
const ArrowIcon    = () => <Ico size={15} d={["M5 12h14","M12 5l7 7-7 7"]} />;
const InfoIcon     = () => <Ico size={13} d={["M12 2a10 10 0 1 0 0 20A10 10 0 0 0 12 2z","M12 16v-4","M12 8h.01"]} />;

// ── Colour tokens ─────────────────────────────────────────────────
// Same design decision as AdminResetPage: the left decorative panel
// stays dark for the split-panel contrast effect; everything on the
// right (the functional form) is converted to white/light.
const BLUE  = "#4a90d9";
const NAVY  = "#1a3a6b";

// ── Password strength ─────────────────────────────────────────────
// Colours adjusted to remain readable on the white right panel.
function getStrength(pw) {
  if (!pw) return { score: 0, label: "", color: "" };
  let score = 0;
  if (pw.length >= 8)            score++;
  if (pw.length >= 12)           score++;
  if (/[A-Z]/.test(pw))         score++;
  if (/[0-9]/.test(pw))         score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (score <= 1) return { score, label: "Weak",   color: "#dc2626" };
  if (score <= 2) return { score, label: "Fair",   color: "#d97706" };
  if (score <= 3) return { score, label: "Good",   color: BLUE      };
  return               { score, label: "Strong", color: "#059669" };
}

const PW_RULES = [
  { test: pw => pw.length >= 8,          label: "At least 8 characters" },
  { test: pw => /[A-Z]/.test(pw),        label: "One uppercase letter"  },
  { test: pw => /[0-9]/.test(pw),        label: "One number"            },
  { test: pw => /[^A-Za-z0-9]/.test(pw), label: "One special character" },
];

const ROLES = [
  { value: "property_manager", label: "Property Manager",    desc: "Full access — tickets, contractors, reports" },
  { value: "admin",            label: "System Administrator", desc: "All permissions including user management"   },
  { value: "supervisor",       label: "Supervisor",           desc: "View all properties, limited editing"        },
  { value: "support",          label: "Support Staff",        desc: "View tickets, add notes, no admin actions"   },
];

const PROPERTIES = ["Maple Heights", "Cedar Point", "Elm Grove", "Oak Terrace", "Riverside"];

// ── Shared input/focus helpers ─────────────────────────────────────
// The exact same pattern used in the Register page: #f8f9fb at rest,
// white on focus with a blue ring. Error state shows a red border.
const inputBaseStyle = {
  width: "100%",
  background: "#f8f9fb",
  border: "1.5px solid #e2e8f0",
  borderRadius: 10,
  fontSize: 14,
  color: "#1a2236",
  outline: "none",
  fontFamily: "'Outfit', sans-serif",
  transition: "border-color .2s, box-shadow .2s, background .2s",
  boxSizing: "border-box",
};

// ── Field wrapper ─────────────────────────────────────────────────
function Field({ label, hint, error, children }) {
  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
        <label style={{ fontSize: 11, fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em" }}>
          {label}
        </label>
        {hint && <span style={{ fontSize: 10, color: "#94a3b8" }}>{hint}</span>}
      </div>
      {children}
      {error && (
        <p style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: "#dc2626", margin: "5px 0 0" }}>
          <InfoIcon /> {error}
        </p>
      )}
    </div>
  );
}

// ── Input component ───────────────────────────────────────────────
function Input({ icon, rightSlot, error, ...props }) {
  return (
    <div style={{ position: "relative" }}>
      {icon && (
        <span style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", color: "#94a3b8", pointerEvents: "none" }}>
          {icon}
        </span>
      )}
      <input
        {...props}
        style={{
          ...inputBaseStyle,
          border: `1.5px solid ${error ? "rgba(220,38,38,0.4)" : "#e2e8f0"}`,
          padding: `10px ${rightSlot ? "44px" : "14px"} 10px ${icon ? "40px" : "14px"}`,
          ...props.style,
        }}
        onFocus={e => {
          e.target.style.borderColor = BLUE;
          e.target.style.boxShadow   = "0 0 0 3px rgba(74,144,217,0.12)";
          e.target.style.background  = "#fff";
        }}
        onBlur={e => {
          e.target.style.borderColor = error ? "rgba(220,38,38,0.4)" : "#e2e8f0";
          e.target.style.boxShadow   = "none";
          e.target.style.background  = "#f8f9fb";
        }}
      />
      {rightSlot && (
        <span style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)" }}>
          {rightSlot}
        </span>
      )}
    </div>
  );
}

// ── Steps indicator ───────────────────────────────────────────────
// Active step: navy text + blue border/ring. Done step: solid blue fill.
// Connector line fills with blue as steps are completed.
function Steps({ current }) {
  const steps = ["Account Info", "Security", "Permissions"];
  return (
    <div style={{ display: "flex", alignItems: "center", marginBottom: 28 }}>
      {steps.map((s, i) => {
        const done   = i < current;
        const active = i === current;
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", flex: i < steps.length - 1 ? 1 : undefined }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
              <div style={{
                width: 28, height: 28, borderRadius: "50%",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 12, fontWeight: 700, transition: "all .3s",
                border: `2px solid ${done || active ? BLUE : "#e2e8f0"}`,
                background: done ? BLUE : active ? "rgba(74,144,217,0.10)" : "#fff",
                color: done ? "#fff" : active ? NAVY : "#94a3b8",
              }}>
                {done ? <CheckIcon /> : i + 1}
              </div>
              <span style={{
                fontSize: 10, fontWeight: 600, whiteSpace: "nowrap",
                color: active ? NAVY : done ? "#64748b" : "#94a3b8",
              }}>{s}</span>
            </div>
            {i < steps.length - 1 && (
              <div style={{
                flex: 1, height: 1, margin: "0 8px 16px",
                background: i < current ? "rgba(74,144,217,0.45)" : "#e2e8f0",
                transition: "background .3s",
              }} />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ── Button: navy primary (full-width for step 0) ──────────────────
function BtnNavyFull({ children, onClick, disabled }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled}
      style={{
        width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
        padding: "12px", borderRadius: 10, border: "none",
        cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.65 : 1,
        background: disabled ? "#e2e8f0" : "linear-gradient(135deg,#1a3a6b,#2d5a9e)",
        color: disabled ? "#94a3b8" : "#fff",
        fontSize: 14, fontWeight: 600, fontFamily: "'Outfit',sans-serif",
        boxShadow: disabled ? "none" : "0 4px 16px rgba(26,58,107,0.22)",
        transition: "background .2s, box-shadow .2s",
      }}
      onMouseEnter={e => { if (!disabled) { e.currentTarget.style.background = "linear-gradient(135deg,#22497f,#3567b5)"; e.currentTarget.style.boxShadow = "0 6px 20px rgba(26,58,107,0.28)"; } }}
      onMouseLeave={e => { if (!disabled) { e.currentTarget.style.background = "linear-gradient(135deg,#1a3a6b,#2d5a9e)"; e.currentTarget.style.boxShadow = "0 4px 16px rgba(26,58,107,0.22)"; } }}>
      {children}
    </button>
  );
}

// ── Button: navy primary (flex:2, used in two-button rows) ────────
function BtnNavy({ children, onClick, disabled }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled}
      style={{
        flex: 2, display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
        padding: "12px", borderRadius: 10, border: "none",
        cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.65 : 1,
        background: disabled ? "#e2e8f0" : "linear-gradient(135deg,#1a3a6b,#2d5a9e)",
        color: disabled ? "#94a3b8" : "#fff",
        fontSize: 14, fontWeight: 600, fontFamily: "'Outfit',sans-serif",
        boxShadow: disabled ? "none" : "0 4px 16px rgba(26,58,107,0.22)",
        transition: "background .2s",
      }}
      onMouseEnter={e => { if (!disabled) e.currentTarget.style.background = "linear-gradient(135deg,#22497f,#3567b5)"; }}
      onMouseLeave={e => { if (!disabled) e.currentTarget.style.background = "linear-gradient(135deg,#1a3a6b,#2d5a9e)"; }}>
      {children}
    </button>
  );
}

// ── Button: light grey "Back" ─────────────────────────────────────
// Consistent with every Cancel/Back button across the converted suite.
function BtnBack({ onClick }) {
  return (
    <button type="button" onClick={onClick}
      style={{
        flex: 1, padding: "12px", borderRadius: 10,
        border: "1.5px solid #e2e8f0", background: "#f8f9fb",
        color: "#64748b", fontSize: 14, fontWeight: 600,
        fontFamily: "'Outfit',sans-serif", cursor: "pointer", transition: "all .2s",
      }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = "#cbd5e1"; e.currentTarget.style.color = "#1a2236"; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = "#e2e8f0"; e.currentTarget.style.color = "#64748b"; }}>
      Back
    </button>
  );
}

// ── Spinner ───────────────────────────────────────────────────────
const Spinner = () => (
  <svg style={{ animation: "al-spin 1s linear infinite" }} width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round">
    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
  </svg>
);

// ── Logo mark ─────────────────────────────────────────────────────
// Navy gradient works on both the dark left panel and the white right
// panel, so we use the same mark throughout rather than two variants.
function LogoMark({ size = 44 }) {
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: size * 0.25, background: "rgba(26,58,107,0.15)", animation: "al-pulse-ring 2.5s ease-in-out infinite" }} />
      <div style={{ position: "relative", width: size, height: size, borderRadius: size * 0.25, display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg,#1a3a6b,#2d5a9e)", boxShadow: "0 8px 28px rgba(26,58,107,0.28)" }}>
        <svg width={size * 0.44} height={size * 0.44} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          <rect x="4" y="2" width="16" height="20" rx="2"/>
          <line x1="9" y1="22" x2="9" y2="2"/><line x1="15" y1="22" x2="15" y2="2"/>
          <line x1="4" y1="8" x2="9" y2="8"/><line x1="15" y1="8" x2="20" y2="8"/>
        </svg>
      </div>
    </div>
  );
}

// ── Shared CSS injected once ──────────────────────────────────────
// Handles animations, placeholder colour, and the autofill override.
// The autofill box-shadow background is #f8f9fb to match the light input
// resting state so browsers don't flash their own yellow background.
const sharedCSS = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Playfair+Display:wght@600;700&display=swap');
  .al-font-display { font-family: 'Playfair Display', serif; }
  @keyframes al-float  { 0%,100%{transform:translateY(0) rotate(0)} 50%{transform:translateY(-20px) rotate(5deg)} }
  @keyframes al-float2 { 0%,100%{transform:translateY(0) rotate(0)} 50%{transform:translateY(-14px) rotate(-4deg)} }
  @keyframes al-pulse-ring { 0%{transform:scale(0.95);opacity:.5} 50%{transform:scale(1.05);opacity:.15} 100%{transform:scale(0.95);opacity:.5} }
  @keyframes al-spin  { to { transform: rotate(360deg); } }
  .al-float  { animation: al-float  6s ease-in-out infinite; }
  .al-float2 { animation: al-float2 8s ease-in-out infinite; }
  input::placeholder { color: #94a3b8; }
  input:-webkit-autofill,
  input:-webkit-autofill:hover,
  input:-webkit-autofill:focus {
    -webkit-text-fill-color: #1a2236;
    -webkit-box-shadow: 0 0 0px 1000px #f8f9fb inset;
    transition: background-color 5000s ease-in-out 0s;
  }
`;

// ── Main component ────────────────────────────────────────────────
export default function AdminRegister() {
  const [step,       setStep]       = useState(0);
  const [showPass,   setShowPass]   = useState(false);
  const [showConf,   setShowConf]   = useState(false);
  const [agreed,     setAgreed]     = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [done,       setDone]       = useState(false);
  const [form,       setForm]       = useState({ firstName: "", lastName: "", email: "", phone: "", company: "", jobTitle: "", password: "", confirm: "", role: "", properties: [] });
  const [errors,     setErrors]     = useState({});

  const { toasts, toast, removeToast } = useToast();
  const navigate = useNavigate();

  const set = (k, v) => {
    setForm(f => ({ ...f, [k]: v }));
    setErrors(e => ({ ...e, [k]: "" }));
  };

  const toggleProp = (p) =>
    setForm(f => ({ ...f, properties: f.properties.includes(p) ? f.properties.filter(x => x !== p) : [...f.properties, p] }));

  const validate = () => {
    const e = {};
    if (step === 0) {
      if (!form.firstName.trim()) e.firstName = "First name is required";
      if (!form.lastName.trim())  e.lastName  = "Last name is required";
      if (!form.email.trim())     e.email     = "Email is required";
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Enter a valid email";
      if (!form.company.trim())   e.company   = "Company name is required";
    }
    if (step === 1) {
      if (!form.password)               e.password = "Password is required";
      else if (form.password.length < 8) e.password = "Minimum 8 characters";
      if (!form.confirm)                e.confirm  = "Please confirm your password";
      else if (form.password !== form.confirm) e.confirm = "Passwords do not match";
    }
    if (step === 2) {
      if (!agreed) e.agreed = "You must accept the terms";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next   = () => { if (validate()) setStep(s => s + 1); };
  const back   = () => setStep(s => s - 1);

  const submit = async () => {
    if (!validate()) return;
    setSubmitting(true);
    try {
      await api.post("/auth/register/admin", {
        firstName: form.firstName, lastName: form.lastName,
        email: form.email, phone: form.phone, password: form.password,
        company: form.company, jobTitle: form.jobTitle,
      });
      toast("Admin account created successfully!", "success");
      setDone(true);
    } catch (err) {
      const msg = err.response?.data?.message || "Registration failed. Please try again.";
      toast(msg, "error");
      setErrors(e => ({ ...e, general: msg }));
    } finally {
      setSubmitting(false);
    }
  };

  const strength = getStrength(form.password);

  // Left-panel step cards — shown in the dark branding column.
  const leftCards = [
    { num: "01", title: "Account Info",  desc: "Name, email, phone & company details",   active: step === 0 },
    { num: "02", title: "Security",      desc: "Set a strong password for your account", active: step === 1 },
    { num: "03", title: "Permissions",   desc: "Choose role & assign property access",   active: step === 2 },
  ];

  // ── SUCCESS SCREEN ──────────────────────────────────────────────
  // White card on a light grey background, consistent with the suite.
  if (done) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#f8f9fb", fontFamily: "'Outfit', sans-serif" }}>
        <style>{sharedCSS}</style>
        <div style={{ maxWidth: 380, width: "100%", padding: "0 24px", textAlign: "center" }}>
          {/* Green success circle — same semantic colour as "Completed" badges */}
          <div style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 64, height: 64, borderRadius: "50%", background: "rgba(16,185,129,0.08)", border: "1.5px solid rgba(16,185,129,0.25)", marginBottom: 20 }}>
            <svg width={28} height={28} viewBox="0 0 24 24" fill="none" stroke="#059669" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h2 className="al-font-display" style={{ fontSize: 24, fontWeight: 700, color: "#1a2236", margin: "0 0 8px" }}>
            Account Created!
          </h2>
          <p style={{ color: "#64748b", fontSize: 13, lineHeight: 1.7, margin: "0 0 24px" }}>
            Your admin account for <span style={{ color: "#1a2236", fontWeight: 500 }}>{form.email}</span> has been created. Check your inbox to verify your email before signing in.
          </p>
          <BtnNavyFull onClick={() => navigate("/admin")}>
            Go to Login <ArrowIcon />
          </BtnNavyFull>
          <p style={{ fontSize: 11, color: "#94a3b8", marginTop: 16 }}>
            Didn't receive the email?{" "}
            <button style={{ color: BLUE, background: "none", border: "none", cursor: "pointer", fontFamily: "'Outfit',sans-serif" }}>Resend</button>
          </p>
        </div>
      </div>
    );
  }

  // ── MAIN LAYOUT ─────────────────────────────────────────────────
  return (
    <div style={{ minHeight: "100vh", display: "flex", fontFamily: "'Outfit', sans-serif" }}>
      <style>{sharedCSS}</style>
      <ToastContainer toasts={toasts} removeToast={removeToast} />

      {/* ── LEFT PANEL (dark, decorative) ─────────────────────────
          Intentionally kept dark — the split-panel contrast is a core
          design choice. Only gold accents are swapped to blue to match
          the navy branding used in the navbar and buttons. */}
      <div className="hidden lg:flex flex-col justify-between overflow-hidden"
        style={{ width: "46%", background: "#060c18", padding: 48, position: "relative" }}>

        {/* Grid overlay */}
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: 0.03, backgroundImage: "linear-gradient(rgba(255,255,255,.6) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.6) 1px,transparent 1px)", backgroundSize: "48px 48px" }} />
        {/* Radial glows — blue instead of gold */}
        <div style={{ position: "absolute", top: -60, right: -60, width: 360, height: 360, borderRadius: "50%", background: "radial-gradient(circle,rgba(74,144,217,0.12),transparent 70%)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", bottom: 80, left: -80, width: 280, height: 280, borderRadius: "50%", background: "radial-gradient(circle,rgba(74,144,217,0.07),transparent 70%)", pointerEvents: "none" }} />
        {/* Floating shapes */}
        <div className="al-float" style={{ position: "absolute", top: 70, right: 50, width: 52, height: 52, borderRadius: 14, pointerEvents: "none", background: "linear-gradient(135deg,rgba(74,144,217,0.25),rgba(74,144,217,0.05))", border: "1px solid rgba(74,144,217,0.2)" }} />
        <div className="al-float2" style={{ position: "absolute", bottom: 130, left: 36, width: 38, height: 38, borderRadius: 10, pointerEvents: "none", background: "linear-gradient(135deg,rgba(74,144,217,0.18),rgba(74,144,217,0.03))", border: "1px solid rgba(74,144,217,0.14)" }} />

        {/* Brand */}
        <div style={{ position: "relative", zIndex: 10, display: "flex", alignItems: "center", gap: 12 }}>
          <LogoMark size={44} />
          <div>
            <div className="al-font-display" style={{ color: "#fff", fontSize: 18, fontWeight: 700, lineHeight: 1.1 }}>PropTrack</div>
            <div style={{ fontSize: 10, letterSpacing: "0.25em", textTransform: "uppercase", color: BLUE, marginTop: 2 }}>Admin Center</div>
          </div>
        </div>

        {/* Body copy + step cards */}
        <div style={{ position: "relative", zIndex: 10 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 12px", borderRadius: 999, background: "rgba(74,144,217,0.12)", border: "1px solid rgba(74,144,217,0.25)", color: BLUE, fontSize: 11, fontWeight: 600, marginBottom: 20 }}>
            <ShieldIcon /> Admin Registration
          </div>
          <h1 className="al-font-display" style={{ fontSize: 32, fontWeight: 700, color: "#fff", lineHeight: 1.2, margin: "0 0 14px" }}>
            Join the team.<br />
            <span style={{ color: BLUE }}>Take full control.</span>
          </h1>
          <p style={{ color: "#64748b", fontSize: 14, lineHeight: 1.7, margin: "0 0 28px", maxWidth: 370 }}>
            Create your admin account and start managing properties, tenants, contractors,
            and maintenance tickets from one unified dashboard.
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {leftCards.map(s => (
              <div key={s.num} style={{
                display: "flex", alignItems: "center", gap: 16,
                padding: "12px 16px", borderRadius: 14, transition: "all .3s",
                border: `1px solid ${s.active ? "rgba(74,144,217,0.3)" : "rgba(255,255,255,0.05)"}`,
                background: s.active ? "rgba(74,144,217,0.08)" : "rgba(255,255,255,0.02)",
              }}>
                <div style={{ fontSize: 18, fontWeight: 700, flexShrink: 0, transition: "color .3s", color: s.active ? BLUE : "#334155" }}>{s.num}</div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, transition: "color .3s", color: s.active ? "#e2e8f0" : "#475569" }}>{s.title}</div>
                  <div style={{ fontSize: 11, color: "#334155" }}>{s.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ position: "relative", zIndex: 10, fontSize: 11, color: "#1e293b" }}>
          © 2026 PropTrack · All rights reserved
        </div>
      </div>

      {/* ── RIGHT PANEL (white, functional form) ──────────────────
          This is the converted area. A white form card sits on a light
          grey (#f8f9fb) background, matching the Register page exactly. */}
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", overflowY: "auto", padding: "40px 24px", position: "relative", background: "#f8f9fb" }}>
        {/* Subtle blue radial glow — same as Register page's BgDecor */}
        <div style={{ position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)", width: 480, height: 320, borderRadius: "50%", background: "radial-gradient(ellipse,rgba(74,144,217,0.07),transparent 70%)", filter: "blur(40px)", pointerEvents: "none" }} />

        <div style={{ width: "100%", maxWidth: 440, position: "relative", zIndex: 1 }}>

          {/* Mobile logo */}
          <div className="lg:hidden" style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 24 }}>
            <LogoMark size={40} />
            <div>
              <div className="al-font-display" style={{ color: "#1a2236", fontSize: 17, fontWeight: 700 }}>PropTrack</div>
              <div style={{ fontSize: 9, letterSpacing: "0.25em", textTransform: "uppercase", color: BLUE }}>Admin Center</div>
            </div>
          </div>

          {/* Form card — white card with light border, same as Register */}
          <div style={{ background: "#fff", border: "1.5px solid #e2e8f0", borderRadius: 18, padding: "32px 28px", boxShadow: "0 4px 32px rgba(26,58,107,0.08), 0 1px 4px rgba(0,0,0,0.04)" }}>

            {/* Card header */}
            <div style={{ marginBottom: 24 }}>
              <h2 style={{ fontSize: 20, fontWeight: 700, color: "#1a2236", margin: "0 0 4px" }}>Create admin account</h2>
              <p style={{ fontSize: 13, color: "#94a3b8", margin: 0 }}>
                Step {step + 1} of 3 —{" "}
                {step === 0 ? "Account information" : step === 1 ? "Password & security" : "Role & permissions"}
              </p>
            </div>

            <Steps current={step} />

            {/* ── STEP 0 — Account Info ── */}
            {step === 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <Field label="First Name" error={errors.firstName}>
                    <Input icon={<UserIcon />} placeholder="James" value={form.firstName}
                      onChange={e => set("firstName", e.target.value)} error={errors.firstName} />
                  </Field>
                  <Field label="Last Name" error={errors.lastName}>
                    <Input placeholder="Daniels" value={form.lastName}
                      onChange={e => set("lastName", e.target.value)} error={errors.lastName} />
                  </Field>
                </div>

                <Field label="Email Address" error={errors.email}>
                  <Input icon={<MailIcon />} type="email" placeholder="admin@proptrack.com"
                    value={form.email} onChange={e => set("email", e.target.value)} error={errors.email} />
                </Field>

                <Field label="Phone Number" hint="Optional">
                  <Input icon={<PhoneIcon />} type="tel" placeholder="+1 (555) 000-0000"
                    value={form.phone} onChange={e => set("phone", e.target.value)} />
                </Field>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <Field label="Company" error={errors.company}>
                    <Input icon={<BuildingIcon />} placeholder="PropTrack Inc."
                      value={form.company} onChange={e => set("company", e.target.value)} error={errors.company} />
                  </Field>
                  <Field label="Job Title" hint="Optional">
                    <Input placeholder="Property Manager"
                      value={form.jobTitle} onChange={e => set("jobTitle", e.target.value)} />
                  </Field>
                </div>

                <BtnNavyFull onClick={next}>Continue <ArrowIcon /></BtnNavyFull>

                <p style={{ textAlign: "center", fontSize: 12, color: "#64748b" }}>
                  Already have an account?{" "}
                  <button style={{ color: BLUE, background: "none", border: "none", cursor: "pointer", fontWeight: 600, fontFamily: "'Outfit',sans-serif" }}>Sign in</button>
                </p>
              </div>
            )}

            {/* ── STEP 1 — Password & Security ── */}
            {step === 1 && (
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <Field label="Password" error={errors.password}>
                  <Input icon={<LockIcon />} type={showPass ? "text" : "password"}
                    placeholder="Create a strong password" value={form.password}
                    onChange={e => set("password", e.target.value)} error={errors.password}
                    rightSlot={
                      <button type="button" onClick={() => setShowPass(p => !p)}
                        style={{ background: "none", border: "none", cursor: "pointer", color: "#94a3b8", display: "flex" }}>
                        <EyeIcon open={showPass} />
                      </button>
                    } />
                </Field>

                {/* Strength meter */}
                {form.password && (
                  <div>
                    <div style={{ display: "flex", gap: 4, marginBottom: 6 }}>
                      {[1,2,3,4].map(i => (
                        <div key={i} style={{ height: 4, flex: 1, borderRadius: 999, transition: "background .3s", background: i <= strength.score ? strength.color : "#e2e8f0" }} />
                      ))}
                    </div>
                    <p style={{ fontSize: 11, color: "#64748b", margin: 0 }}>
                      Password strength:{" "}
                      <span style={{ fontWeight: 600, color: strength.color }}>{strength.label}</span>
                    </p>
                  </div>
                )}

                {/* Password rules checklist */}
                <div style={{ background: "#f8f9fb", border: "1.5px solid #e2e8f0", borderRadius: 12, padding: 14, display: "flex", flexDirection: "column", gap: 8 }}>
                  {PW_RULES.map((r, i) => {
                    const ok = form.password && r.test(form.password);
                    return (
                      <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{
                          width: 16, height: 16, borderRadius: "50%", flexShrink: 0,
                          display: "flex", alignItems: "center", justifyContent: "center",
                          border: `1.5px solid ${ok ? BLUE : "#e2e8f0"}`,
                          background: ok ? BLUE : "#fff", transition: "all .2s",
                        }}>
                          {ok && <CheckIcon />}
                        </div>
                        <span style={{ fontSize: 11, color: ok ? NAVY : "#94a3b8", transition: "color .2s" }}>{r.label}</span>
                      </div>
                    );
                  })}
                </div>

                <Field label="Confirm Password" error={errors.confirm}>
                  <Input icon={<LockIcon />} type={showConf ? "text" : "password"}
                    placeholder="Re-enter your password" value={form.confirm}
                    onChange={e => set("confirm", e.target.value)} error={errors.confirm}
                    rightSlot={
                      <button type="button" onClick={() => setShowConf(p => !p)}
                        style={{ background: "none", border: "none", cursor: "pointer", color: "#94a3b8", display: "flex" }}>
                        <EyeIcon open={showConf} />
                      </button>
                    } />
                </Field>

                <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
                  <BtnBack onClick={back} />
                  <BtnNavy onClick={next}>Continue <ArrowIcon /></BtnNavy>
                </div>
              </div>
            )}

            {/* ── STEP 2 — Permissions ── */}
            {step === 2 && (
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

                {/* Property access checkboxes */}
                <div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                    <label style={{ fontSize: 11, fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em" }}>Property Access</label>
                    <button type="button"
                      onClick={() => setForm(f => ({ ...f, properties: f.properties.length === PROPERTIES.length ? [] : [...PROPERTIES] }))}
                      style={{ fontSize: 11, color: BLUE, background: "none", border: "none", cursor: "pointer", fontFamily: "'Outfit',sans-serif" }}>
                      {form.properties.length === PROPERTIES.length ? "Deselect all" : "Select all"}
                    </button>
                  </div>
                  {/* Each property is a toggle button with a custom checkbox.
                      Selected state uses a blue tint that reads on white. */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                    {PROPERTIES.map(p => {
                      const sel = form.properties.includes(p);
                      return (
                        <button key={p} type="button" onClick={() => toggleProp(p)}
                          style={{
                            display: "flex", alignItems: "center", gap: 10,
                            padding: "10px 12px", borderRadius: 10, cursor: "pointer", textAlign: "left",
                            border: `1.5px solid ${sel ? "rgba(74,144,217,0.3)" : "#e2e8f0"}`,
                            background: sel ? "rgba(74,144,217,0.07)" : "#f8f9fb",
                            color: sel ? NAVY : "#64748b",
                            fontFamily: "'Outfit',sans-serif", transition: "all .2s",
                          }}>
                          <div style={{
                            width: 16, height: 16, borderRadius: 4, flexShrink: 0,
                            display: "flex", alignItems: "center", justifyContent: "center",
                            border: `1.5px solid ${sel ? BLUE : "#e2e8f0"}`,
                            background: sel ? BLUE : "#fff", transition: "all .2s",
                          }}>
                            {sel && <CheckIcon />}
                          </div>
                          <span style={{ fontSize: 12, fontWeight: 500 }}>{p}</span>
                        </button>
                      );
                    })}
                  </div>
                  <p style={{ fontSize: 11, color: "#94a3b8", marginTop: 6 }}>
                    {form.properties.length === 0
                      ? "No properties selected — admin will have no property access by default"
                      : `Access to ${form.properties.length} propert${form.properties.length === 1 ? "y" : "ies"}`}
                  </p>
                </div>

                {/* Terms checkbox */}
                <div style={{
                  display: "flex", alignItems: "flex-start", gap: 12,
                  padding: "12px 14px", borderRadius: 12, transition: "all .2s",
                  border: `1.5px solid ${errors.agreed ? "rgba(220,38,38,0.3)" : "#e2e8f0"}`,
                  background: errors.agreed ? "rgba(220,38,38,0.04)" : "#f8f9fb",
                }}>
                  <button type="button" onClick={() => { setAgreed(a => !a); setErrors(e => ({ ...e, agreed: "" })); }}
                    style={{
                      width: 18, height: 18, borderRadius: 4, marginTop: 1, flexShrink: 0,
                      border: `2px solid ${agreed ? BLUE : "#e2e8f0"}`,
                      background: agreed ? BLUE : "#fff",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      cursor: "pointer", transition: "all .2s",
                    }}>
                    {agreed && <CheckIcon />}
                  </button>
                  <p style={{ fontSize: 12, color: "#64748b", lineHeight: 1.6, margin: 0 }}>
                    I agree to PropTrack's{" "}
                    <button type="button" style={{ color: BLUE, background: "none", border: "none", cursor: "pointer", fontFamily: "'Outfit',sans-serif" }}>Terms of Service</button>{" "}
                    and{" "}
                    <button type="button" style={{ color: BLUE, background: "none", border: "none", cursor: "pointer", fontFamily: "'Outfit',sans-serif" }}>Privacy Policy</button>.
                    I understand that my account will be subject to admin usage guidelines.
                  </p>
                </div>
                {errors.agreed && (
                  <p style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: "#dc2626", marginTop: -8 }}>
                    <InfoIcon /> {errors.agreed}
                  </p>
                )}

                {/* Account summary card — gives a final preview before submission.
                    White card with border, consistent with info cards in the suite. */}
                {form.firstName && form.email && (
                  <div style={{ background: "#f8f9fb", border: "1.5px solid #e2e8f0", borderRadius: 12, padding: "14px 16px" }}>
                    <div style={{ fontSize: 10, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 12, fontWeight: 600 }}>Account Summary</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
                      {/* Avatar uses navy gradient rather than the original gold */}
                      <div style={{
                        width: 36, height: 36, borderRadius: "50%", flexShrink: 0,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        background: "linear-gradient(135deg,#1a3a6b,#2d5a9e)",
                        fontSize: 12, fontWeight: 700, color: "#fff",
                        boxShadow: "0 4px 14px rgba(26,58,107,0.2)",
                      }}>
                        {(form.firstName[0] || "") + (form.lastName[0] || "")}
                      </div>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: "#1a2236" }}>{form.firstName} {form.lastName}</div>
                        <div style={{ fontSize: 11, color: "#64748b" }}>{form.email}</div>
                      </div>
                    </div>
                    <div style={{ fontSize: 11, color: "#94a3b8" }}>
                      {form.properties.length} propert{form.properties.length === 1 ? "y" : "ies"} selected
                    </div>
                  </div>
                )}

                {/* General API error */}
                {errors.general && (
                  <p style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, color: "#dc2626" }}>
                    <InfoIcon /> {errors.general}
                  </p>
                )}

                <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
                  <BtnBack onClick={back} />
                  <BtnNavy onClick={submit} disabled={submitting}>
                    {submitting ? (
                      <><Spinner /> Creating account…</>
                    ) : (
                      <>Create Account <ArrowIcon /></>
                    )}
                  </BtnNavy>
                </div>
              </div>
            )}
          </div>

          <p style={{ textAlign: "center", fontSize: 10, color: "#94a3b8", marginTop: 16 }}>
            © 2026 PropTrack · All rights reserved
          </p>
        </div>
      </div>
    </div>
  );
}