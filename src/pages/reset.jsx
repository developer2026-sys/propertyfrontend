import { useState } from "react";
import { BASE_URL } from "../baseurl";

const GOLD = "#C9A85C";

export default function ResetPasswordPage() {
  const [step, setStep]               = useState(1); // 1 = email lookup, 2 = set new password
  const [email, setEmail]             = useState("");
  const [userId, setUserId]           = useState(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNew, setShowNew]         = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading]         = useState(false);
  const [success, setSuccess]         = useState(false);
  const [errors, setErrors]           = useState({});

  // ── Step 1: look up user by email ──────────────────────────────
  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!email.trim()) errs.email = "Required";
    else if (!/\S+@\S+\.\S+/.test(email)) errs.email = "Invalid email";
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setStep(2);
  };
  
  // Step 2: send email + new password together
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!newPassword) errs.newPassword = "Required";
    else if (newPassword.length < 8) errs.newPassword = "Min 8 characters";
    if (newPassword !== confirmPassword) errs.confirmPassword = "Passwords do not match";
    if (Object.keys(errs).length) { setErrors(errs); return; }
  
    try {
      setLoading(true);
      const res = await fetch(`${BASE_URL}/users/reset-password`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ email: email.trim().toLowerCase(), newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Password reset failed");
      setSuccess(true);
    } catch (err) {
      setErrors({ newPassword: err.message });
    } finally {
      setLoading(false);
    }
  };

  const clearError = (field) => setErrors(er => ({ ...er, [field]: "" }));

  const inputStyle = (field) => ({
    background: errors[field] ? "rgba(239,68,68,0.05)" : "rgba(255,255,255,0.06)",
    border:     errors[field] ? "1px solid rgba(239,68,68,0.5)" : "1px solid rgba(255,255,255,0.1)",
  });

  const focusStyle = (field) => ({
    onFocus: (e) => { if (!errors[field]) e.target.style.borderColor = "rgba(201,168,92,0.6)"; },
    onBlur:  (e) => { if (!errors[field]) e.target.style.borderColor = "rgba(255,255,255,0.1)"; },
  });

  // ── Success screen ─────────────────────────────────────────────
  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
        style={{ background: "#0a1224", color: "#f1f5f9" }}>
        <style>{CSS}</style>
        <BgDecor />
        <div className="relative z-10 text-center max-w-sm animate-fade-up">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl mb-6 relative">
            <div className="absolute inset-0 rounded-2xl pulse-ring" style={{ background: "rgba(201,168,92,0.35)" }} />
            <div className="relative w-20 h-20 rounded-2xl flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, #C9A85C, #8a7740)", boxShadow: "0 10px 40px rgba(201,168,92,0.45)" }}>
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"
                strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
          </div>
          <h1 className="font-display text-3xl font-bold text-white mb-1">Total Property Management</h1>
          <p className="text-sm tracking-[0.3em] uppercase mb-6" style={{ color: GOLD }}>Partner Portal</p>
          <h2 className="text-xl font-semibold text-white mb-3">Password Updated!</h2>
          <p className="text-slate-400 text-sm mb-8 leading-relaxed">
            Your password has been reset successfully. You can now sign in with your new password.
          </p>
          <a href="/"
            className="inline-flex items-center gap-2 px-8 py-3 rounded-xl text-white font-semibold text-sm transition-all"
            style={{ background: "linear-gradient(135deg, #C9A85C, #b8964a)", boxShadow: "0 0 30px rgba(201,168,92,0.35)" }}>
            Go to Sign In
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
              strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
            </svg>
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 relative overflow-hidden"
      style={{ background: "#0a1224", color: "#f1f5f9" }}>
      <style>{CSS}</style>
      <BgDecor />

      <div className="relative z-10 w-full max-w-md">
        <FloatingShapes />
        <Logo />

        {/* Progress indicator */}
        <div className="flex items-center justify-center gap-2 mb-6 animate-fade-up">
          {[1, 2].map(n => (
            <div key={n} className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all"
                style={{
                  background: step >= n ? "linear-gradient(135deg, #C9A85C, #8a7740)" : "rgba(255,255,255,0.06)",
                  color:      step >= n ? "white" : "#64748b",
                  border:     step >= n ? "none" : "1px solid rgba(255,255,255,0.1)",
                }}>
                {step > n ? (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"
                    strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                ) : n}
              </div>
              {n < 2 && (
                <div className="w-10 h-px transition-all"
                  style={{ background: step > n ? "rgba(201,168,92,0.6)" : "rgba(255,255,255,0.1)" }} />
              )}
            </div>
          ))}
        </div>

        <div className="rounded-3xl p-7 sm:p-9 animate-fade-up-1"
          style={{ background: "rgba(19,29,46,0.85)", border: "1px solid rgba(255,255,255,0.08)", backdropFilter: "blur(20px)", boxShadow: "0 25px 60px -15px rgba(0,0,0,0.6)" }}>

          {/* ── Step 1: Email ── */}
          {step === 1 && (
            <>
              <div className="mb-7">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-4"
                  style={{ background: "rgba(201,168,92,0.12)", color: GOLD }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
                    strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" />
                  </svg>
                </div>
                <h2 className="text-xl font-semibold text-white">Reset your password</h2>
                <p className="text-sm text-slate-400 mt-1">Enter your email address and we'll look up your account.</p>
              </div>

              <form onSubmit={handleEmailSubmit} className="space-y-5">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-2 uppercase tracking-wider">
                    Email Address
                  </label>
                  <div className="relative">
                    <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none"
                      width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" />
                    </svg>
                    <input
                      type="email"
                      value={email}
                      onChange={e => { setEmail(e.target.value); clearError("email"); }}
                      placeholder="you@example.com"
                      className="w-full pl-10 pr-4 py-3 rounded-xl text-sm text-slate-100 placeholder-slate-500 outline-none transition-all duration-200"
                      style={inputStyle("email")}
                      {...focusStyle("email")}
                    />
                  </div>
                  {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email}</p>}
                </div>

                <button type="submit" disabled={loading}
                  className="w-full py-3 rounded-xl font-semibold text-white flex items-center justify-center gap-2 transition-all duration-200 disabled:opacity-70"
                  style={{ background: "linear-gradient(135deg, #C9A85C, #b8964a)", boxShadow: "0 0 30px rgba(201,168,92,0.35)" }}
                  onMouseEnter={e => !loading && (e.currentTarget.style.boxShadow = "0 0 40px rgba(201,168,92,0.55)")}
                  onMouseLeave={e => (e.currentTarget.style.boxShadow = "0 0 30px rgba(201,168,92,0.35)")}>
                  {loading ? (
                    <>
                      <svg className="animate-spin" width="18" height="18" viewBox="0 0 24 24" fill="none"
                        stroke="currentColor" strokeWidth="2"><path d="M21 12a9 9 0 1 1-6.219-8.56" /></svg>
                      Looking up account...
                    </>
                  ) : (
                    <>
                      Continue
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                        strokeLinecap="round" strokeLinejoin="round">
                        <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
                      </svg>
                    </>
                  )}
                </button>

                <p className="text-center text-sm text-slate-500">
                  Remembered your password?{" "}
                  <a href="/" style={{ color: GOLD }} className="font-medium hover:underline transition-colors">Sign in</a>
                </p>
              </form>
            </>
          )}

          {/* ── Step 2: New Password ── */}
          {step === 2 && (
            <>
              <div className="mb-7">
                <button onClick={() => { setStep(1); setErrors({}); }}
                  className="flex items-center gap-1.5 text-slate-400 hover:text-slate-200 text-xs transition-colors mb-4">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                    strokeLinecap="round" strokeLinejoin="round">
                    <line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" />
                  </svg>
                  Back
                </button>
                <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-4"
                  style={{ background: "rgba(201,168,92,0.12)", color: GOLD }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
                    strokeLinecap="round" strokeLinejoin="round">
                    <rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 1 1 8 0v4" />
                  </svg>
                </div>
                <h2 className="text-xl font-semibold text-white">Set new password</h2>
                <p className="text-sm text-slate-400 mt-1">
                  Account found for <span style={{ color: GOLD }}>{email}</span>. Choose a strong password.
                </p>
              </div>

              <form onSubmit={handlePasswordSubmit} className="space-y-5">
                {/* New Password */}
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-2 uppercase tracking-wider">
                    New Password
                  </label>
                  <div className="relative">
                    <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none"
                      width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 1 1 8 0v4" />
                    </svg>
                    <input
                      type={showNew ? "text" : "password"}
                      value={newPassword}
                      onChange={e => { setNewPassword(e.target.value); clearError("newPassword"); }}
                      placeholder="Min. 8 characters"
                      className="w-full pl-10 pr-12 py-3 rounded-xl text-sm text-slate-100 placeholder-slate-500 outline-none transition-all duration-200"
                      style={inputStyle("newPassword")}
                      {...focusStyle("newPassword")}
                    />
                    <EyeBtn show={showNew} toggle={() => setShowNew(v => !v)} />
                  </div>
                  {errors.newPassword && <p className="text-xs text-red-400 mt-1">{errors.newPassword}</p>}
                  {newPassword && (
                    <div className="flex gap-1 mt-2">
                      {[1, 2, 3, 4].map(i => (
                        <div key={i} className="h-1 flex-1 rounded-full transition-all duration-300"
                          style={{
                            background: newPassword.length >= i * 2
                              ? i <= 1 ? "#ef4444" : i <= 2 ? "#f59e0b" : i <= 3 ? "#C9A85C" : "#10b981"
                              : "rgba(255,255,255,0.08)"
                          }} />
                      ))}
                    </div>
                  )}
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-2 uppercase tracking-wider">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none"
                      width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 1 1 8 0v4" />
                    </svg>
                    <input
                      type={showConfirm ? "text" : "password"}
                      value={confirmPassword}
                      onChange={e => { setConfirmPassword(e.target.value); clearError("confirmPassword"); }}
                      placeholder="Re-enter password"
                      className="w-full pl-10 pr-12 py-3 rounded-xl text-sm text-slate-100 placeholder-slate-500 outline-none transition-all duration-200"
                      style={inputStyle("confirmPassword")}
                      {...focusStyle("confirmPassword")}
                    />
                    <EyeBtn show={showConfirm} toggle={() => setShowConfirm(v => !v)} />
                  </div>
                  {errors.confirmPassword && <p className="text-xs text-red-400 mt-1">{errors.confirmPassword}</p>}
                </div>

                <button type="submit" disabled={loading}
                  className="w-full py-3 rounded-xl font-semibold text-white flex items-center justify-center gap-2 transition-all duration-200 disabled:opacity-70 mt-2"
                  style={{ background: "linear-gradient(135deg, #C9A85C, #b8964a)", boxShadow: "0 0 30px rgba(201,168,92,0.35)" }}
                  onMouseEnter={e => !loading && (e.currentTarget.style.boxShadow = "0 0 40px rgba(201,168,92,0.55)")}
                  onMouseLeave={e => (e.currentTarget.style.boxShadow = "0 0 30px rgba(201,168,92,0.35)")}>
                  {loading ? (
                    <>
                      <svg className="animate-spin" width="18" height="18" viewBox="0 0 24 24" fill="none"
                        stroke="currentColor" strokeWidth="2"><path d="M21 12a9 9 0 1 1-6.219-8.56" /></svg>
                      Updating password...
                    </>
                  ) : (
                    <>
                      Reset Password
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                        strokeLinecap="round" strokeLinejoin="round">
                        <rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 1 1 8 0v4" />
                      </svg>
                    </>
                  )}
                </button>

                <p className="text-center text-sm text-slate-500">
                  Remembered your password?{" "}
                  <a href="/" style={{ color: GOLD }} className="font-medium hover:underline transition-colors">Sign in</a>
                </p>
              </form>
            </>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-slate-500 animate-fade-up-4">
          © {new Date().getFullYear()} Total Property Management · Partner Portal
        </p>
      </div>
    </div>
  );
}

// ─── Shared helpers ────────────────────────────────────────────────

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
      <p className="text-sm tracking-[0.3em] uppercase mt-1" style={{ color: GOLD }}>Partner Portal</p>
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
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
          <circle cx="12" cy="12" r="3" />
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
  .animate-float   { animation: float 6s ease-in-out infinite; }
  .animate-float2  { animation: float2 8s ease-in-out infinite; }
  .animate-fade-up { animation: fadeUp .6s ease forwards; }
  .animate-fade-up-1 { animation: fadeUp .6s .1s ease both; }
  .animate-fade-up-4 { animation: fadeUp .6s .4s ease both; }
  .animate-spin    { animation: spin .8s linear infinite; }
  .pulse-ring      { animation: pulse-ring 2.5s ease-in-out infinite; }
  input:-webkit-autofill, input:-webkit-autofill:hover, input:-webkit-autofill:focus {
    -webkit-text-fill-color: #f1f5f9;
    -webkit-box-shadow: 0 0 0px 1000px #131d2e inset;
    transition: background-color 5000s ease-in-out 0s;
  }
`;