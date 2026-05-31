import { useState } from "react";
import { BASE_URL } from "../baseurl";

// ── Icons ──────────────────────────────────────────────────────────
const Ico = ({ d, size = 16, sw = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
    {Array.isArray(d) ? d.map((p, i) => <path key={i} d={p} />) : <path d={d} />}
  </svg>
);
const MailIcon  = () => <Ico size={15} d={["M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z","M22 6l-10 7L2 6"]} />;
const LockIcon  = () => <Ico size={15} d={["M19 11H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2z","M7 11V7a5 5 0 0 1 10 0v4"]} />;
const ShieldIcon= () => <Ico size={16} sw={1.8} d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />;
const ArrowIcon = () => <Ico size={15} d={["M5 12h14","M12 5l7 7-7 7"]} />;
const InfoIcon  = () => <Ico size={13} d={["M12 2a10 10 0 1 0 0 20A10 10 0 0 0 12 2z","M12 16v-4","M12 8h.01"]} />;
const CheckIcon = () => <Ico size={10} sw={3} d="M20 6L9 17 4 12" />;
const EyeIcon   = ({ open }) => open
  ? <Ico size={15} d={["M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8","M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"]} />
  : <Ico size={15} d={["M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94","M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19","M1 1l22 22"]} />;

const GOLD  = "#C9A85C";
const GOLDB = "rgba(201,168,92,";

// ── Password strength ──────────────────────────────────────────────
function getStrength(pw) {
  if (!pw) return { score: 0, label: "", color: "" };
  let s = 0;
  if (pw.length >= 8)           s++;
  if (pw.length >= 12)          s++;
  if (/[A-Z]/.test(pw))        s++;
  if (/[0-9]/.test(pw))        s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  if (s <= 1) return { score: s, label: "Weak",   color: "#ef4444" };
  if (s <= 2) return { score: s, label: "Fair",   color: "#f59e0b" };
  if (s <= 3) return { score: s, label: "Good",   color: GOLD      };
  return               { score: s, label: "Strong", color: "#10b981" };
}

const PW_RULES = [
  { test: pw => pw.length >= 8,           label: "At least 8 characters"  },
  { test: pw => /[A-Z]/.test(pw),         label: "One uppercase letter"    },
  { test: pw => /[0-9]/.test(pw),         label: "One number"              },
  { test: pw => /[^A-Za-z0-9]/.test(pw),  label: "One special character"  },
];

// ── Field ──────────────────────────────────────────────────────────
function Field({ label, hint, error, children }) {
  return (
    <div>
      {label && (
        <div className="flex items-center justify-between mb-1.5">
          <label style={{ fontSize: 11, fontWeight: 600, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.08em" }}>{label}</label>
          {hint && <span style={{ fontSize: 10, color: "#334155" }}>{hint}</span>}
        </div>
      )}
      {children}
      {error && (
        <p className="mt-1 flex items-center gap-1" style={{ fontSize: 11, color: "#f87171" }}>
          <InfoIcon /> {error}
        </p>
      )}
    </div>
  );
}

// ── Input ──────────────────────────────────────────────────────────
function Input({ icon, rightSlot, error, ...props }) {
  return (
    <div className="relative">
      {icon && (
        <span className="absolute pointer-events-none" style={{ left: 13, top: "50%", transform: "translateY(-50%)", color: "#475569" }}>
          {icon}
        </span>
      )}
      <input
        {...props}
        className="ar-input"
        style={{
          width: "100%",
          background: "rgba(255,255,255,0.04)",
          border: `1px solid ${error ? "rgba(239,68,68,0.4)" : "rgba(255,255,255,0.09)"}`,
          borderRadius: 12,
          padding: `10px ${rightSlot ? "44px" : "14px"} 10px ${icon ? "40px" : "14px"}`,
          fontSize: 14,
          color: "#cbd5e1",
          outline: "none",
          fontFamily: "'Outfit', sans-serif",
          transition: "border-color .2s, background .2s",
        }}
        onFocus={e => { e.target.style.borderColor = `${GOLDB}0.55)`; e.target.style.background = "rgba(255,255,255,0.06)"; }}
        onBlur={e  => { e.target.style.borderColor = error ? "rgba(239,68,68,0.4)" : "rgba(255,255,255,0.09)"; e.target.style.background = "rgba(255,255,255,0.04)"; }}
      />
      {rightSlot && (
        <span className="absolute" style={{ right: 12, top: "50%", transform: "translateY(-50%)" }}>{rightSlot}</span>
      )}
    </div>
  );
}

// ── Step indicator ─────────────────────────────────────────────────
function Steps({ current }) {
  const steps = ["Verify Email", "New Password"];
  return (
    <div className="flex items-center mb-8">
      {steps.map((s, i) => {
        const done   = i < current;
        const active = i === current;
        return (
          <div key={i} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center gap-1">
              <div className="flex items-center justify-center" style={{
                width: 28, height: 28, borderRadius: "50%", fontSize: 12, fontWeight: 700,
                border: `2px solid ${done || active ? GOLD : "rgba(255,255,255,0.12)"}`,
                background: done ? GOLD : active ? `${GOLDB}0.15)` : "transparent",
                color: done ? "#fff" : active ? GOLD : "#475569",
                transition: "all .3s",
              }}>
                {done ? <CheckIcon /> : i + 1}
              </div>
              <span style={{
                fontSize: 10, fontWeight: 600, whiteSpace: "nowrap",
                color: active ? GOLD : done ? "#94a3b8" : "#334155",
              }}>{s}</span>
            </div>
            {i < steps.length - 1 && (
              <div style={{
                flex: 1, height: 1, margin: "0 8px 16px",
                background: i < current ? `${GOLDB}0.45)` : "rgba(255,255,255,0.07)",
                transition: "background .3s",
              }} />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ── Button components ──────────────────────────────────────────────
function BtnGold({ children, onClick, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex items-center justify-center gap-2"
      style={{
        flex: 2, padding: "12px", borderRadius: 12, border: "none",
        cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.65 : 1,
        background: `linear-gradient(135deg, ${GOLD}, #b8964a)`,
        color: "#fff", fontSize: 14, fontWeight: 600, fontFamily: "'Outfit', sans-serif",
        boxShadow: `0 0 28px ${GOLDB}0.3)`, transition: "box-shadow .2s, opacity .2s",
      }}
      onMouseEnter={e => !disabled && (e.currentTarget.style.boxShadow = `0 0 40px ${GOLDB}0.5)`)}
      onMouseLeave={e => (e.currentTarget.style.boxShadow = `0 0 28px ${GOLDB}0.3)`)}
    >
      {children}
    </button>
  );
}

function BtnGoldFull({ children, onClick, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="w-full flex items-center justify-center gap-2"
      style={{
        padding: "12px", borderRadius: 12, border: "none",
        cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.65 : 1,
        background: `linear-gradient(135deg, ${GOLD}, #b8964a)`,
        color: "#fff", fontSize: 14, fontWeight: 600, fontFamily: "'Outfit', sans-serif",
        boxShadow: `0 0 28px ${GOLDB}0.3)`, transition: "box-shadow .2s, opacity .2s",
      }}
      onMouseEnter={e => !disabled && (e.currentTarget.style.boxShadow = `0 0 40px ${GOLDB}0.5)`)}
      onMouseLeave={e => (e.currentTarget.style.boxShadow = `0 0 28px ${GOLDB}0.3)`)}
    >
      {children}
    </button>
  );
}

function BtnBack({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        flex: 1, padding: "12px", borderRadius: 12,
        border: "1px solid rgba(255,255,255,0.09)",
        background: "rgba(255,255,255,0.04)", color: "#94a3b8",
        fontSize: 14, fontWeight: 600, fontFamily: "'Outfit', sans-serif",
        cursor: "pointer", transition: "background .2s",
      }}
      onMouseEnter={e => (e.currentTarget.style.background = "rgba(255,255,255,0.07)")}
      onMouseLeave={e => (e.currentTarget.style.background = "rgba(255,255,255,0.04)")}
    >
      Back
    </button>
  );
}

// ── Spinner ────────────────────────────────────────────────────────
const Spinner = () => (
  <svg className="ar-spin" width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round">
    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
  </svg>
);

// ── Logo ───────────────────────────────────────────────────────────
function Logo({ size = 44 }) {
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <div className="ar-pulse-ring absolute inset-0" style={{ borderRadius: size * 0.25, background: `${GOLDB}0.35)` }} />
      <div className="relative flex items-center justify-center" style={{
        width: size, height: size, borderRadius: size * 0.25,
        background: `linear-gradient(135deg, ${GOLD}, #8a7740)`,
        boxShadow: `0 8px 28px ${GOLDB}0.4)`,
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

// ── Main ───────────────────────────────────────────────────────────
const STEPS = { EMAIL: 0, PASSWORD: 1, SUCCESS: 2 };

export default function AdminResetPage() {
  const [step, setStep]         = useState(STEPS.EMAIL);
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm]   = useState("");
  const [showPw, setShowPw]     = useState(false);
  const [showCf, setShowCf]     = useState(false);
  const [loading, setLoading]   = useState(false);
  const [errors, setErrors]     = useState({});

  const setErr = (k, v) => setErrors(e => ({ ...e, [k]: v }));

  const validate = () => {
    const e = {};
    if (step === STEPS.EMAIL) {
      if (!email.trim()) e.email = "Email is required";
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = "Enter a valid email";
    }
    if (step === STEPS.PASSWORD) {
      if (!password)                 e.password = "Password is required";
      else if (password.length < 8)  e.password = "Minimum 8 characters";
      if (!confirm)                  e.confirm  = "Please confirm your password";
      else if (password !== confirm) e.confirm  = "Passwords do not match";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // Step 0 → 1: validate email then advance
  const sendCode = () => {
    if (!validate()) return;
    setLoading(true);
    setTimeout(() => { setLoading(false); setStep(STEPS.PASSWORD); }, 800);
  };

  // Step 1 → success: call real reset-password endpoint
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

  const leftCards = [
    { num: "01", title: "Verify Email",  desc: "Confirm your admin email address", active: step === 0 },
    { num: "02", title: "New Password",  desc: "Set a strong new password",        active: step === 1 },
  ];

  // ── Success ──────────────────────────────────────────────────────
  if (step === STEPS.SUCCESS) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#0a1224", fontFamily: "'Outfit', sans-serif" }}>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Playfair+Display:wght@600;700&display=swap');
          .ar-font-display { font-family: 'Playfair Display', serif; }
          @keyframes ar-pulse-ring { 0%{transform:scale(0.95);opacity:.6} 50%{transform:scale(1.05);opacity:.2} 100%{transform:scale(0.95);opacity:.6} }
          @keyframes ar-ping { 0%{transform:scale(1);opacity:.6} 100%{transform:scale(1.6);opacity:0} }
          .ar-ping { animation: ar-ping 2s ease-out infinite; }
        `}</style>
        <div className="text-center" style={{ maxWidth: 360, padding: "0 24px" }}>
          <div className="relative inline-flex mb-6">
            <div className="flex items-center justify-center" style={{
              width: 64, height: 64, borderRadius: "50%",
              background: `${GOLDB}0.12)`, border: `1px solid ${GOLDB}0.3)`,
            }}>
              <svg width={28} height={28} viewBox="0 0 24 24" fill="none" stroke={GOLD} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <div className="ar-ping absolute inset-0 rounded-full" style={{ border: `1px solid ${GOLDB}0.3)` }} />
          </div>
          <h2 className="ar-font-display" style={{ fontSize: 24, fontWeight: 700, color: "#f1f5f9", margin: "0 0 8px" }}>
            Password Reset!
          </h2>
          <p style={{ color: "#475569", fontSize: 13, lineHeight: 1.7, margin: "0 0 24px" }}>
            Your admin password for{" "}
            <span style={{ color: "#cbd5e1", fontWeight: 500 }}>{email}</span> has been updated.
            All active sessions have been signed out.
          </p>

          {/* Security log */}
          <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 12, padding: "12px 16px", textAlign: "left", marginBottom: 20 }}>
            <p style={{ fontSize: 10, color: "#334155", textTransform: "uppercase", letterSpacing: "0.1em", margin: "0 0 10px" }}>Security Log</p>
            {[
              `Password changed at ${new Date().toLocaleTimeString()}`,
              "All devices signed out",
              "Audit log updated",
            ].map(note => (
              <div key={note} className="flex items-center gap-2 mb-1.5 last:mb-0">
                <div style={{ width: 5, height: 5, borderRadius: "50%", background: GOLD, flexShrink: 0 }} />
                <span style={{ fontSize: 11, color: "#64748b" }}>{note}</span>
              </div>
            ))}
          </div>

          <BtnGoldFull onClick={()=>{
            window.location.href='/admin'
          }}>
            Back to Login <ArrowIcon />
          </BtnGoldFull>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex" style={{ background: "#0a1224", fontFamily: "'Outfit', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Playfair+Display:wght@600;700&display=swap');
        .ar-font-display { font-family: 'Playfair Display', serif; }
        @keyframes ar-float  { 0%,100%{transform:translateY(0) rotate(0)} 50%{transform:translateY(-20px) rotate(5deg)} }
        @keyframes ar-float2 { 0%,100%{transform:translateY(0) rotate(0)} 50%{transform:translateY(-14px) rotate(-4deg)} }
        @keyframes ar-pulse-ring { 0%{transform:scale(0.95);opacity:.6} 50%{transform:scale(1.05);opacity:.2} 100%{transform:scale(0.95);opacity:.6} }
        @keyframes spin { to { transform: rotate(360deg); } }
        .ar-float       { animation: ar-float 6s ease-in-out infinite; }
        .ar-float2      { animation: ar-float2 8s ease-in-out infinite; }
        .ar-pulse-ring  { animation: ar-pulse-ring 2.5s ease-in-out infinite; }
        .ar-spin        { animation: spin 1s linear infinite; }
        .ar-input::placeholder { color: #334155; }
        .ar-input:-webkit-autofill,
        .ar-input:-webkit-autofill:hover,
        .ar-input:-webkit-autofill:focus {
          -webkit-text-fill-color: #cbd5e1;
          -webkit-box-shadow: 0 0 0px 1000px #131d2e inset;
          transition: background-color 5000s ease-in-out 0s;
        }
      `}</style>

      {/* ── Left panel ── */}
      <div className="hidden lg:flex flex-col justify-between overflow-hidden"
        style={{ width: "46%", background: "#060c18", padding: 48, position: "relative" }}>

        <div className="absolute inset-0 pointer-events-none" style={{
          opacity: 0.03,
          backgroundImage: `linear-gradient(rgba(255,255,255,.6) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.6) 1px,transparent 1px)`,
          backgroundSize: "48px 48px",
        }} />
        <div className="absolute pointer-events-none" style={{ top: -60, right: -60, width: 360, height: 360, borderRadius: "50%", background: `radial-gradient(circle,${GOLDB}0.15),transparent 70%)` }} />
        <div className="absolute pointer-events-none" style={{ bottom: 80, left: -80, width: 280, height: 280, borderRadius: "50%", background: `radial-gradient(circle,${GOLDB}0.08),transparent 70%)` }} />
        <div className="ar-float absolute pointer-events-none" style={{ top: 70, right: 50, width: 52, height: 52, borderRadius: 14, background: `linear-gradient(135deg,${GOLDB}0.28),${GOLDB}0.05))`, border: `1px solid ${GOLDB}0.22)` }} />
        <div className="ar-float2 absolute pointer-events-none" style={{ bottom: 130, left: 36, width: 38, height: 38, borderRadius: 10, background: `linear-gradient(135deg,${GOLDB}0.18),${GOLDB}0.03))`, border: `1px solid ${GOLDB}0.15)` }} />

        <div className="relative z-10 flex items-center gap-3">
          <Logo size={44} />
          <div>
            <div className="ar-font-display" style={{ color: "#fff", fontSize: 18, fontWeight: 700, lineHeight: 1.1 }}>PropTrack</div>
            <div style={{ fontSize: 10, letterSpacing: "0.25em", textTransform: "uppercase", color: GOLD, marginTop: 2 }}>Admin Center</div>
          </div>
        </div>

        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 mb-5" style={{ padding: "6px 12px", borderRadius: 999, background: `${GOLDB}0.12)`, border: `1px solid ${GOLDB}0.25)`, color: GOLD, fontSize: 11, fontWeight: 600 }}>
            <ShieldIcon /> Password Recovery
          </div>
          <h1 className="ar-font-display" style={{ fontSize: 32, fontWeight: 700, color: "#fff", lineHeight: 1.2, margin: "0 0 14px" }}>
            Regain access.<br />
            <span style={{ color: GOLD }}>Stay secure.</span>
          </h1>
          <p style={{ color: "#64748b", fontSize: 14, lineHeight: 1.7, margin: "0 0 28px", maxWidth: 370 }}>
            Reset your PropTrack admin password in two quick steps. Your account security
            and audit logs are preserved throughout this process.
          </p>

          <div className="flex flex-col gap-3">
            {leftCards.map(s => (
              <div key={s.num} style={{
                display: "flex", alignItems: "center", gap: 16, padding: "12px 16px", borderRadius: 14,
                border: `1px solid ${s.active ? GOLDB + "0.3)" : "rgba(255,255,255,0.05)"}`,
                background: s.active ? `${GOLDB}0.08)` : "rgba(255,255,255,0.02)",
                transition: "all .3s",
              }}>
                <div style={{ fontSize: 18, fontWeight: 700, color: s.active ? GOLD : "#334155", flexShrink: 0, transition: "color .3s" }}>{s.num}</div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: s.active ? "#e2e8f0" : "#475569", transition: "color .3s" }}>{s.title}</div>
                  <div style={{ fontSize: 11, color: "#334155" }}>{s.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10" style={{ fontSize: 11, color: "#1e293b" }}>
          © 2026 PropTrack · All rights reserved
        </div>
      </div>

      {/* ── Right panel ── */}
      <div className="flex-1 flex items-center justify-center overflow-y-auto" style={{ padding: "40px 24px", position: "relative" }}>
        <div className="absolute pointer-events-none" style={{ top: 0, left: "50%", transform: "translateX(-50%)", width: 400, height: 400, borderRadius: "50%", background: `radial-gradient(circle,${GOLDB}0.07),transparent 70%)` }} />

        <div className="w-full relative z-10" style={{ maxWidth: 440 }}>

          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2.5 mb-6">
            <Logo size={40} />
            <div>
              <div className="ar-font-display" style={{ color: "#fff", fontSize: 17, fontWeight: 700 }}>PropTrack</div>
              <div style={{ fontSize: 9, letterSpacing: "0.25em", textTransform: "uppercase", color: GOLD }}>Admin Center</div>
            </div>
          </div>

          {/* Header */}
          <div style={{ marginBottom: 24 }}>
            <h2 style={{ fontSize: 22, fontWeight: 700, color: "#f1f5f9", margin: "0 0 4px" }}>Reset your password</h2>
            <p style={{ fontSize: 13, color: "#475569", margin: 0 }}>
              Step {step + 1} of 2 —{" "}
              {step === 0 ? "Verify your admin email" : "Create new password"}
            </p>
          </div>

          <Steps current={step} />

          {/* ── STEP 0 — Email ── */}
          {step === STEPS.EMAIL && (
            <div className="flex flex-col gap-4">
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

              <div className="flex items-start gap-3" style={{ padding: "12px 16px", borderRadius: 12, background: `${GOLDB}0.06)`, border: `1px solid ${GOLDB}0.18)` }}>
                <div style={{ color: GOLD, marginTop: 2, flexShrink: 0 }}><ShieldIcon /></div>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: GOLD, marginBottom: 3 }}>Secure recovery</div>
                  <div style={{ fontSize: 11, color: "#64748b", lineHeight: 1.6 }}>
                    Enter your registered admin email to proceed to password reset.
                  </div>
                </div>
              </div>

              <BtnGoldFull onClick={sendCode} disabled={loading}>
                {loading ? <><Spinner /> Verifying…</> : <>Continue <ArrowIcon /></>}
              </BtnGoldFull>

              <p style={{ textAlign: "center", fontSize: 12, color: "#475569" }}>
                Remember your password?{" "}
                <button style={{ color: GOLD, background: "none", border: "none", cursor: "pointer", fontWeight: 600, fontFamily: "'Outfit',sans-serif" }}>Sign in</button>
              </p>
            </div>
          )}

          {/* ── STEP 1 — New Password ── */}
          {step === STEPS.PASSWORD && (
            <div className="flex flex-col gap-4">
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
                      style={{ background: "none", border: "none", cursor: "pointer", color: "#475569", display: "flex" }}>
                      <EyeIcon open={showPw} />
                    </button>
                  }
                />
              </Field>

              {/* Strength meter */}
              {password && (
                <div>
                  <div className="flex gap-1 mb-1.5">
                    {[1,2,3,4].map(i => (
                      <div key={i} style={{
                        height: 4, flex: 1, borderRadius: 999,
                        background: i <= strength.score ? strength.color : "rgba(255,255,255,0.08)",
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

              {/* Rules */}
              <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 12, padding: 12 }}>
                <div className="flex flex-col gap-1.5">
                  {PW_RULES.map((r, i) => {
                    const ok = password && r.test(password);
                    return (
                      <div key={i} className="flex items-center gap-2">
                        <div className="flex items-center justify-center flex-shrink-0" style={{
                          width: 16, height: 16, borderRadius: "50%",
                          border: `1px solid ${ok ? GOLD : "rgba(255,255,255,0.12)"}`,
                          background: ok ? GOLD : "rgba(255,255,255,0.03)",
                          transition: "all .2s",
                        }}>
                          {ok && <CheckIcon />}
                        </div>
                        <span style={{ fontSize: 11, color: ok ? GOLD : "#334155", transition: "color .2s" }}>{r.label}</span>
                      </div>
                    );
                  })}
                </div>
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
                      style={{ background: "none", border: "none", cursor: "pointer", color: "#475569", display: "flex" }}>
                      <EyeIcon open={showCf} />
                    </button>
                  }
                />
              </Field>

              {/* Passwords match indicator */}
              {confirm && password === confirm && !errors.confirm && (
                <p className="flex items-center gap-1.5 -mt-1" style={{ fontSize: 11, color: "#10b981" }}>
                  <div className="flex items-center justify-center flex-shrink-0" style={{ width: 16, height: 16, borderRadius: "50%", background: "#10b981" }}>
                    <CheckIcon />
                  </div>
                  Passwords match
                </p>
              )}

              <div className="flex gap-3 mt-2">
                <BtnBack onClick={back} />
                <BtnGold onClick={resetPassword} disabled={loading}>
                  {loading ? <><Spinner /> Updating…</> : <>Update Password <ArrowIcon /></>}
                </BtnGold>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}