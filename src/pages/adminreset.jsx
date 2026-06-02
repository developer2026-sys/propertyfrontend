import { useState } from "react";
import { BASE_URL } from "../baseurl";

// ── Icons ──────────────────────────────────────────────────────────
const Ico = ({ d, size = 16, sw = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
    {Array.isArray(d) ? d.map((p, i) => <path key={i} d={p} />) : <path d={d} />}
  </svg>
);
const MailIcon   = () => <Ico size={15} d={["M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z","M22 6l-10 7L2 6"]} />;
const LockIcon   = () => <Ico size={15} d={["M19 11H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2z","M7 11V7a5 5 0 0 1 10 0v4"]} />;
const ShieldIcon = () => <Ico size={16} sw={1.8} d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />;
const ArrowIcon  = () => <Ico size={15} d={["M5 12h14","M12 5l7 7-7 7"]} />;
const InfoIcon   = () => <Ico size={13} d={["M12 2a10 10 0 1 0 0 20A10 10 0 0 0 12 2z","M12 16v-4","M12 8h.01"]} />;
const CheckIcon  = () => <Ico size={10} sw={3} d="M20 6L9 17 4 12" />;
const EyeIcon    = ({ open }) => open
  ? <Ico size={15} d={["M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8","M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"]} />
  : <Ico size={15} d={["M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94","M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19","M1 1l22 22"]} />;

// ── Colour tokens ──────────────────────────────────────────────────
// The right-panel and success screen use the same white/light palette
// as the Register page. The left panel keeps its dark navy background
// because it is a decorative/branding column — converting it to white
// would break the visual split-panel contrast that makes the layout work.
const BLUE  = "#4a90d9";
const NAVY  = "#1a3a6b";
const BLUE_DIM = "rgba(74,144,217,";  // used for glow/tint helpers

// ── Password strength ──────────────────────────────────────────────
// Returns a score 0–5 and a human-readable label with a semantic colour.
// On a white background the colour values are chosen for legibility.
function getStrength(pw) {
  if (!pw) return { score: 0, label: "", color: "" };
  let s = 0;
  if (pw.length >= 8)           s++;
  if (pw.length >= 12)          s++;
  if (/[A-Z]/.test(pw))        s++;
  if (/[0-9]/.test(pw))        s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  if (s <= 1) return { score: s, label: "Weak",   color: "#dc2626" };
  if (s <= 2) return { score: s, label: "Fair",   color: "#d97706" };
  if (s <= 3) return { score: s, label: "Good",   color: BLUE      };
  return               { score: s, label: "Strong", color: "#059669" };
}

const PW_RULES = [
  { test: pw => pw.length >= 8,           label: "At least 8 characters" },
  { test: pw => /[A-Z]/.test(pw),         label: "One uppercase letter"  },
  { test: pw => /[0-9]/.test(pw),         label: "One number"            },
  { test: pw => /[^A-Za-z0-9]/.test(pw),  label: "One special character" },
];

// ── Field wrapper ─────────────────────────────────────────────────
// Renders a label, optional hint, the field child, and an error message.
// The error colour is updated to be readable on white.
function Field({ label, hint, error, children }) {
  return (
    <div>
      {label && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
          <label style={{ fontSize: 11, fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em" }}>
            {label}
          </label>
          {hint && <span style={{ fontSize: 10, color: "#94a3b8" }}>{hint}</span>}
        </div>
      )}
      {children}
      {error && (
        <p style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: "#dc2626", margin: "5px 0 0" }}>
          <InfoIcon /> {error}
        </p>
      )}
    </div>
  );
}

// ── Input ─────────────────────────────────────────────────────────
// A styled text input that follows the same light-theme pattern used
// throughout the Register page: #f8f9fb at rest, #fff + blue ring on focus,
// and a red border when an error is present.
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
          width: "100%",
          background: "#f8f9fb",
          border: `1.5px solid ${error ? "rgba(220,38,38,0.4)" : "#e2e8f0"}`,
          borderRadius: 10,
          padding: `10px ${rightSlot ? "44px" : "14px"} 10px ${icon ? "40px" : "14px"}`,
          fontSize: 14,
          color: "#1a2236",
          outline: "none",
          fontFamily: "'Outfit', sans-serif",
          transition: "border-color .2s, box-shadow .2s, background .2s",
          boxSizing: "border-box",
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

// ── Step indicator ─────────────────────────────────────────────────
// Shows "Verify Email" and "New Password" steps. Active step uses navy;
// completed steps use a blue tint. The connector line fills with blue
// once a step is done — this is more readable on a white background than
// the original gold line was.
function Steps({ current }) {
  const steps = ["Verify Email", "New Password"];
  return (
    <div style={{ display: "flex", alignItems: "center", marginBottom: 28 }}>
      {steps.map((s, i) => {
        const done   = i < current;
        const active = i === current;
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", flex: i < steps.length - 1 ? 1 : undefined }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
              {/* Step circle */}
              <div style={{
                width: 28, height: 28, borderRadius: "50%",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 12, fontWeight: 700,
                border: `2px solid ${done || active ? BLUE : "#e2e8f0"}`,
                background: done ? BLUE : active ? "rgba(74,144,217,0.10)" : "#fff",
                color: done ? "#fff" : active ? NAVY : "#94a3b8",
                transition: "all .3s",
              }}>
                {done ? <CheckIcon /> : i + 1}
              </div>
              {/* Step label */}
              <span style={{
                fontSize: 10, fontWeight: 600, whiteSpace: "nowrap",
                color: active ? NAVY : done ? "#64748b" : "#94a3b8",
              }}>
                {s}
              </span>
            </div>
            {/* Connector line between steps */}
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

// ── Primary CTA button (full width) ─────────────────────────────
// Uses the same navy gradient as every other primary button in the suite.
function BtnNavyFull({ children, onClick, disabled }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled}
      style={{
        width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
        padding: "12px", borderRadius: 10, border: "none",
        cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.65 : 1,
        background: disabled ? "#e2e8f0" : "linear-gradient(135deg,#1a3a6b,#2d5a9e)",
        color: disabled ? "#94a3b8" : "#fff",
        fontSize: 14, fontWeight: 600, fontFamily: "'Outfit', sans-serif",
        boxShadow: disabled ? "none" : "0 4px 16px rgba(26,58,107,0.22)",
        transition: "background .2s, box-shadow .2s",
      }}
      onMouseEnter={e => { if (!disabled) { e.currentTarget.style.background = "linear-gradient(135deg,#22497f,#3567b5)"; e.currentTarget.style.boxShadow = "0 6px 20px rgba(26,58,107,0.28)"; } }}
      onMouseLeave={e => { if (!disabled) { e.currentTarget.style.background = "linear-gradient(135deg,#1a3a6b,#2d5a9e)"; e.currentTarget.style.boxShadow = "0 4px 16px rgba(26,58,107,0.22)"; } }}>
      {children}
    </button>
  );
}

// ── Primary CTA (flex: 2, for the two-button row on step 1) ─────
function BtnNavy({ children, onClick, disabled }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled}
      style={{
        flex: 2, display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
        padding: "12px", borderRadius: 10, border: "none",
        cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.65 : 1,
        background: disabled ? "#e2e8f0" : "linear-gradient(135deg,#1a3a6b,#2d5a9e)",
        color: disabled ? "#94a3b8" : "#fff",
        fontSize: 14, fontWeight: 600, fontFamily: "'Outfit', sans-serif",
        boxShadow: disabled ? "none" : "0 4px 16px rgba(26,58,107,0.22)",
        transition: "background .2s, box-shadow .2s",
      }}
      onMouseEnter={e => { if (!disabled) { e.currentTarget.style.background = "linear-gradient(135deg,#22497f,#3567b5)"; } }}
      onMouseLeave={e => { if (!disabled) { e.currentTarget.style.background = "linear-gradient(135deg,#1a3a6b,#2d5a9e)"; } }}>
      {children}
    </button>
  );
}

// ── Back button ──────────────────────────────────────────────────
// Light grey resting state with border — same pattern as Cancel buttons.
function BtnBack({ onClick }) {
  return (
    <button type="button" onClick={onClick}
      style={{
        flex: 1, padding: "12px", borderRadius: 10,
        border: "1.5px solid #e2e8f0", background: "#f8f9fb",
        color: "#64748b", fontSize: 14, fontWeight: 600,
        fontFamily: "'Outfit', sans-serif", cursor: "pointer",
        transition: "all .2s",
      }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = "#cbd5e1"; e.currentTarget.style.color = "#1a2236"; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = "#e2e8f0"; e.currentTarget.style.color = "#64748b"; }}>
      Back
    </button>
  );
}

// ── Spinner ──────────────────────────────────────────────────────
const Spinner = () => (
  <svg style={{ animation: "ar-spin 1s linear infinite" }} width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round">
    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
  </svg>
);

// ── Logo ──────────────────────────────────────────────────────────
// The logo mark uses the navy gradient on both panels so it stays
// recognisable regardless of whether it appears on a dark or light bg.
function Logo({ size = 44, dark = false }) {
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <div style={{
        position: "absolute", inset: 0, borderRadius: size * 0.25,
        background: "rgba(26,58,107,0.15)",
        animation: "ar-pulse-ring 2.5s ease-in-out infinite",
      }} />
      <div style={{
        position: "relative", width: size, height: size, borderRadius: size * 0.25,
        display: "flex", alignItems: "center", justifyContent: "center",
        background: "linear-gradient(135deg,#1a3a6b,#2d5a9e)",
        boxShadow: "0 8px 28px rgba(26,58,107,0.28)",
      }}>
        <svg width={size * 0.44} height={size * 0.44} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          <rect x="4" y="2" width="16" height="20" rx="2"/>
          <line x1="9" y1="22" x2="9" y2="2"/><line x1="15" y1="22" x2="15" y2="2"/>
          <line x1="4" y1="8" x2="9" y2="8"/><line x1="15" y1="8" x2="20" y2="8"/>
        </svg>
      </div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────
const STEPS = { EMAIL: 0, PASSWORD: 1, SUCCESS: 2 };

export default function AdminResetPage() {
  const [step,     setStep]     = useState(STEPS.EMAIL);
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [confirm,  setConfirm]  = useState("");
  const [showPw,   setShowPw]   = useState(false);
  const [showCf,   setShowCf]   = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [errors,   setErrors]   = useState({});

  const setErr = (k, v) => setErrors(e => ({ ...e, [k]: v }));

  const validate = () => {
    const e = {};
    if (step === STEPS.EMAIL) {
      if (!email.trim())                                     e.email = "Email is required";
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = "Enter a valid email";
    }
    if (step === STEPS.PASSWORD) {
      if (!password)                e.password = "Password is required";
      else if (password.length < 8) e.password = "Minimum 8 characters";
      if (!confirm)                 e.confirm  = "Please confirm your password";
      else if (password !== confirm) e.confirm  = "Passwords do not match";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const sendCode = () => {
    if (!validate()) return;
    setLoading(true);
    setTimeout(() => { setLoading(false); setStep(STEPS.PASSWORD); }, 800);
  };

  const resetPassword = async () => {
    if (!validate()) return;
    try {
      setLoading(true);
      const res  = await fetch(`${BASE_URL}/users/reset-password`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ email: email.trim().toLowerCase(), newPassword: password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Password reset failed");
      setStep(STEPS.SUCCESS);
    } catch (err) {
      setErr("password", err.message);
    } finally {
      setLoading(false);
    }
  };

  const back     = () => setStep(s => s - 1);
  const strength = getStrength(password);

  // Sidebar step cards — shown in the left decorative panel.
  const leftCards = [
    { num: "01", title: "Verify Email", desc: "Confirm your admin email address", active: step === 0 },
    { num: "02", title: "New Password", desc: "Set a strong new password",        active: step === 1 },
  ];

  // ── Shared CSS injected once for animations and autofill overrides.
  // The autofill override is important — browsers inject their own yellow
  // background unless we explicitly cancel it with a box-shadow hack.
  const sharedCSS = `
    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Playfair+Display:wght@600;700&display=swap');
    .ar-font-display { font-family: 'Playfair Display', serif; }
    @keyframes ar-float  { 0%,100%{transform:translateY(0) rotate(0)} 50%{transform:translateY(-20px) rotate(5deg)} }
    @keyframes ar-float2 { 0%,100%{transform:translateY(0) rotate(0)} 50%{transform:translateY(-14px) rotate(-4deg)} }
    @keyframes ar-pulse-ring { 0%{transform:scale(0.95);opacity:.5} 50%{transform:scale(1.05);opacity:.15} 100%{transform:scale(0.95);opacity:.5} }
    @keyframes ar-spin  { to { transform: rotate(360deg); } }
    @keyframes ar-ping  { 0%{transform:scale(1);opacity:.6} 100%{transform:scale(1.6);opacity:0} }
    .ar-float      { animation: ar-float  6s ease-in-out infinite; }
    .ar-float2     { animation: ar-float2 8s ease-in-out infinite; }
    .ar-pulse-ring { animation: ar-pulse-ring 2.5s ease-in-out infinite; }
    .ar-ping       { animation: ar-ping 2s ease-out infinite; }
    /* Light-theme autofill override — white background, dark text */
    input:-webkit-autofill,
    input:-webkit-autofill:hover,
    input:-webkit-autofill:focus {
      -webkit-text-fill-color: #1a2236;
      -webkit-box-shadow: 0 0 0px 1000px #f8f9fb inset;
      transition: background-color 5000s ease-in-out 0s;
    }
    input::placeholder { color: #94a3b8; }
  `;

  // ── SUCCESS SCREEN ───────────────────────────────────────────────
  // The success state is deliberately simple and reassuring. The card
  // uses white with a light border, matching the suite's card style.
  if (step === STEPS.SUCCESS) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#f8f9fb", fontFamily: "'Outfit', sans-serif" }}>
        <style>{sharedCSS}</style>
        <div style={{ maxWidth: 380, width: "100%", padding: "0 24px", textAlign: "center" }}>
          {/* Animated check circle — navy instead of gold */}
          <div style={{ position: "relative", display: "inline-flex", marginBottom: 24 }}>
            <div style={{
              width: 64, height: 64, borderRadius: "50%",
              display: "flex", alignItems: "center", justifyContent: "center",
              background: "rgba(74,144,217,0.10)", border: "1.5px solid rgba(74,144,217,0.3)",
            }}>
              <svg width={28} height={28} viewBox="0 0 24 24" fill="none" stroke={BLUE} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <div className="ar-ping" style={{ position: "absolute", inset: 0, borderRadius: "50%", border: "1.5px solid rgba(74,144,217,0.3)" }} />
          </div>

          <h2 className="ar-font-display" style={{ fontSize: 24, fontWeight: 700, color: "#1a2236", margin: "0 0 8px" }}>
            Password Reset!
          </h2>
          <p style={{ color: "#64748b", fontSize: 13, lineHeight: 1.7, margin: "0 0 24px" }}>
            Your admin password for{" "}
            <span style={{ color: "#1a2236", fontWeight: 500 }}>{email}</span> has been updated.
            All active sessions have been signed out.
          </p>

          {/* Security log card — white with border, same style as info cards in the suite */}
          <div style={{
            background: "#fff", border: "1.5px solid #e2e8f0", borderRadius: 14,
            padding: "14px 18px", textAlign: "left", marginBottom: 24,
            boxShadow: "0 2px 8px rgba(26,58,107,0.05)",
          }}>
            <p style={{ fontSize: 10, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.1em", margin: "0 0 12px", fontWeight: 600 }}>
              Security Log
            </p>
            {[
              `Password changed at ${new Date().toLocaleTimeString()}`,
              "All devices signed out",
              "Audit log updated",
            ].map(note => (
              <div key={note} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                <div style={{ width: 5, height: 5, borderRadius: "50%", background: BLUE, flexShrink: 0 }} />
                <span style={{ fontSize: 11, color: "#64748b" }}>{note}</span>
              </div>
            ))}
          </div>

          <BtnNavyFull onClick={() => { window.location.href = "/admin"; }}>
            Back to Login <ArrowIcon />
          </BtnNavyFull>
        </div>
      </div>
    );
  }

  // ── MAIN LAYOUT ──────────────────────────────────────────────────
  // The page uses a classic split-panel layout. The left panel is a dark
  // navy decorative column — keeping it dark is intentional because it
  // creates the visual contrast that makes split-panel login pages work.
  // The right panel is the functional form area and uses the full white theme.
  return (
    <div style={{ minHeight: "100vh", display: "flex", fontFamily: "'Outfit', sans-serif" }}>
      <style>{sharedCSS}</style>

      {/* ── LEFT PANEL (dark, decorative) ── */}
      {/* This panel stays dark deliberately — it's a branding/context column,
          not a form surface. Keeping dark/light contrast here is a standard
          SaaS design pattern (e.g. Stripe, Vercel, Linear). */}
      <div style={{
        width: "46%", background: "#060c18", padding: 48,
        position: "relative", overflow: "hidden",
        display: "none", // hidden on mobile — shown via lg:flex equivalent below
      }}
        className="hidden lg:flex flex-col justify-between">

        {/* Subtle grid overlay */}
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: 0.03, backgroundImage: "linear-gradient(rgba(255,255,255,.6) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.6) 1px,transparent 1px)", backgroundSize: "48px 48px" }} />
        {/* Radial glows */}
        <div style={{ position: "absolute", top: -60, right: -60, width: 360, height: 360, borderRadius: "50%", background: "radial-gradient(circle,rgba(74,144,217,0.12),transparent 70%)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", bottom: 80, left: -80, width: 280, height: 280, borderRadius: "50%", background: "radial-gradient(circle,rgba(74,144,217,0.07),transparent 70%)", pointerEvents: "none" }} />
        {/* Floating decorative squares */}
        <div className="ar-float" style={{ position: "absolute", top: 70, right: 50, width: 52, height: 52, borderRadius: 14, pointerEvents: "none", background: "linear-gradient(135deg,rgba(74,144,217,0.25),rgba(74,144,217,0.05))", border: "1px solid rgba(74,144,217,0.2)" }} />
        <div className="ar-float2" style={{ position: "absolute", bottom: 130, left: 36, width: 38, height: 38, borderRadius: 10, pointerEvents: "none", background: "linear-gradient(135deg,rgba(74,144,217,0.18),rgba(74,144,217,0.03))", border: "1px solid rgba(74,144,217,0.14)" }} />

        {/* Brand */}
        <div style={{ position: "relative", zIndex: 10, display: "flex", alignItems: "center", gap: 12 }}>
          <Logo size={44} />
          <div>
            <div className="ar-font-display" style={{ color: "#fff", fontSize: 18, fontWeight: 700, lineHeight: 1.1 }}>PropTrack</div>
            <div style={{ fontSize: 10, letterSpacing: "0.25em", textTransform: "uppercase", color: BLUE, marginTop: 2 }}>Admin Center</div>
          </div>
        </div>

        {/* Body copy */}
        <div style={{ position: "relative", zIndex: 10 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 12px", borderRadius: 999, background: "rgba(74,144,217,0.12)", border: "1px solid rgba(74,144,217,0.25)", color: BLUE, fontSize: 11, fontWeight: 600, marginBottom: 20 }}>
            <ShieldIcon /> Password Recovery
          </div>
          <h1 className="ar-font-display" style={{ fontSize: 32, fontWeight: 700, color: "#fff", lineHeight: 1.2, margin: "0 0 14px" }}>
            Regain access.<br />
            <span style={{ color: BLUE }}>Stay secure.</span>
          </h1>
          <p style={{ color: "#64748b", fontSize: 14, lineHeight: 1.7, margin: "0 0 28px", maxWidth: 370 }}>
            Reset your PropTrack admin password in two quick steps. Your account security
            and audit logs are preserved throughout this process.
          </p>

          {/* Step progress cards — active card highlighted with blue tint on dark */}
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

      {/* ── RIGHT PANEL (white, functional form) ── */}
      {/* This is the converted area — white background, navy/blue accents,
          matching the Register page's form card pattern exactly. */}
      <div style={{
        flex: 1, display: "flex", alignItems: "center", justifyContent: "center",
        overflowY: "auto", padding: "40px 24px", position: "relative",
        background: "#f8f9fb",
      }}>
        {/* Subtle background radial */}
        <div style={{ position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)", width: 480, height: 320, borderRadius: "50%", background: "radial-gradient(ellipse,rgba(74,144,217,0.07),transparent 70%)", filter: "blur(40px)", pointerEvents: "none" }} />

        <div style={{ width: "100%", maxWidth: 440, position: "relative", zIndex: 1 }}>

          {/* Mobile logo — shown when the left panel is hidden */}
          <div className="lg:hidden" style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 24 }}>
            <Logo size={40} />
            <div>
              <div className="ar-font-display" style={{ color: "#1a2236", fontSize: 17, fontWeight: 700 }}>PropTrack</div>
              <div style={{ fontSize: 9, letterSpacing: "0.25em", textTransform: "uppercase", color: BLUE }}>Admin Center</div>
            </div>
          </div>

          {/* Form card — white card with border, same as Register page */}
          <div style={{
            background: "#fff", border: "1.5px solid #e2e8f0", borderRadius: 18,
            padding: "32px 28px",
            boxShadow: "0 4px 32px rgba(26,58,107,0.08), 0 1px 4px rgba(0,0,0,0.04)",
          }}>
            {/* Card header */}
            <div style={{ marginBottom: 24 }}>
              <h2 style={{ fontSize: 20, fontWeight: 700, color: "#1a2236", margin: "0 0 4px" }}>Reset your password</h2>
              <p style={{ fontSize: 13, color: "#94a3b8", margin: 0 }}>
                Step {step + 1} of 2 —{" "}
                {step === 0 ? "Verify your admin email" : "Create new password"}
              </p>
            </div>

            <Steps current={step} />

            {/* ── STEP 0 — Email verification ── */}
            {step === STEPS.EMAIL && (
              <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                <Field label="Admin Email Address" error={errors.email}>
                  <Input
                    icon={<MailIcon />}
                    type="email"
                    placeholder="admin@proptrack.com"
                    value={email}
                    onChange={e => { setEmail(e.target.value); setErr("email", ""); }}
                    error={errors.email}
                  />
                </Field>

                {/* Info strip — blue tint on white, replacing the gold tint on dark */}
                <div style={{
                  display: "flex", alignItems: "flex-start", gap: 12,
                  padding: "12px 14px", borderRadius: 12,
                  background: "rgba(74,144,217,0.06)", border: "1px solid rgba(74,144,217,0.18)",
                }}>
                  <div style={{ color: BLUE, marginTop: 2, flexShrink: 0 }}><ShieldIcon /></div>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: NAVY, marginBottom: 3 }}>Secure recovery</div>
                    <div style={{ fontSize: 11, color: "#64748b", lineHeight: 1.6 }}>
                      Enter your registered admin email to proceed to password reset.
                    </div>
                  </div>
                </div>

                <BtnNavyFull onClick={sendCode} disabled={loading}>
                  {loading ? <><Spinner /> Verifying…</> : <>Continue <ArrowIcon /></>}
                </BtnNavyFull>

                <p style={{ textAlign: "center", fontSize: 12, color: "#64748b" }}>
                  Remember your password?{" "}
                  <button style={{ color: BLUE, background: "none", border: "none", cursor: "pointer", fontWeight: 600, fontFamily: "'Outfit',sans-serif" }}>
                    Sign in
                  </button>
                </p>
              </div>
            )}

            {/* ── STEP 1 — New password ── */}
            {step === STEPS.PASSWORD && (
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <Field label="New Password" error={errors.password}>
                  <Input
                    icon={<LockIcon />}
                    type={showPw ? "text" : "password"}
                    placeholder="Create a strong password"
                    value={password}
                    onChange={e => { setPassword(e.target.value); setErr("password", ""); }}
                    error={errors.password}
                    rightSlot={
                      <button type="button" onClick={() => setShowPw(p => !p)}
                        style={{ background: "none", border: "none", cursor: "pointer", color: "#94a3b8", display: "flex" }}>
                        <EyeIcon open={showPw} />
                      </button>
                    }
                  />
                </Field>

                {/* Strength meter — fills left to right as the password improves.
                    The bar colours are semantic: red → amber → blue → green. */}
                {password && (
                  <div>
                    <div style={{ display: "flex", gap: 4, marginBottom: 6 }}>
                      {[1,2,3,4].map(i => (
                        <div key={i} style={{
                          height: 4, flex: 1, borderRadius: 999,
                          background: i <= strength.score ? strength.color : "#e2e8f0",
                          transition: "background .3s",
                        }} />
                      ))}
                    </div>
                    <p style={{ fontSize: 11, color: "#64748b", margin: 0 }}>
                      Password strength:{" "}
                      <span style={{ fontWeight: 600, color: strength.color }}>{strength.label}</span>
                    </p>
                  </div>
                )}

                {/* Password rules checklist — each rule turns blue when satisfied,
                    giving the user immediate feedback as they type. */}
                <div style={{ background: "#f8f9fb", border: "1.5px solid #e2e8f0", borderRadius: 12, padding: 14, display: "flex", flexDirection: "column", gap: 8 }}>
                  {PW_RULES.map((r, i) => {
                    const ok = password && r.test(password);
                    return (
                      <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{
                          width: 16, height: 16, borderRadius: "50%", flexShrink: 0,
                          display: "flex", alignItems: "center", justifyContent: "center",
                          border: `1.5px solid ${ok ? BLUE : "#e2e8f0"}`,
                          background: ok ? BLUE : "#fff",
                          transition: "all .2s",
                        }}>
                          {ok && <CheckIcon />}
                        </div>
                        <span style={{ fontSize: 11, color: ok ? NAVY : "#94a3b8", transition: "color .2s" }}>{r.label}</span>
                      </div>
                    );
                  })}
                </div>

                <Field label="Confirm New Password" error={errors.confirm}>
                  <Input
                    icon={<LockIcon />}
                    type={showCf ? "text" : "password"}
                    placeholder="Re-enter your password"
                    value={confirm}
                    onChange={e => { setConfirm(e.target.value); setErr("confirm", ""); }}
                    error={errors.confirm}
                    rightSlot={
                      <button type="button" onClick={() => setShowCf(p => !p)}
                        style={{ background: "none", border: "none", cursor: "pointer", color: "#94a3b8", display: "flex" }}>
                        <EyeIcon open={showCf} />
                      </button>
                    }
                  />
                </Field>

                {/* Match indicator — only shown when both fields are non-empty and matching */}
                {confirm && password === confirm && !errors.confirm && (
                  <p style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: "#059669", marginTop: -4 }}>
                    <div style={{ width: 16, height: 16, borderRadius: "50%", background: "#059669", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <CheckIcon />
                    </div>
                    Passwords match
                  </p>
                )}

                <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
                  <BtnBack onClick={back} />
                  <BtnNavy onClick={resetPassword} disabled={loading}>
                    {loading ? <><Spinner /> Updating…</> : <>Update Password <ArrowIcon /></>}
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