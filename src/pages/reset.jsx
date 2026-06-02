import { useState } from "react";
import { BASE_URL } from "../baseurl";

const BLUE = "#4a90d9";

export default function ResetPasswordPage() {
  const [step, setStep]               = useState(1);
  const [email, setEmail]             = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNew, setShowNew]         = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading]         = useState(false);
  const [success, setSuccess]         = useState(false);
  const [errors, setErrors]           = useState({});

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!email.trim()) errs.email = "Required";
    else if (!/\S+@\S+\.\S+/.test(email)) errs.email = "Invalid email";
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setStep(2);
  };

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

  // ── Success screen ─────────────────────────────────────────────
  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
        style={{ background: "#ffffff", color: "#1a2236" }}>
        <style>{CSS}</style>
        <BgDecor />
        <div className="relative z-10 text-center max-w-sm animate-fade-up">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl mb-6 relative">
            <div className="absolute inset-0 rounded-2xl pulse-ring" style={{ background: "rgba(26,58,107,0.15)" }} />
            <div className="relative w-20 h-20 rounded-2xl flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, #1a3a6b, #2d5a9e)", boxShadow: "0 10px 32px rgba(26,58,107,0.28)" }}>
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"
                strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
          </div>
          <h1 className="font-display text-3xl font-bold mb-1" style={{ color: "#1a2236" }}>Total Property Management</h1>
          <p className="text-xs tracking-[0.25em] uppercase mb-6" style={{ color: BLUE }}>Partner Portal</p>
          <h2 className="text-xl font-semibold mb-3" style={{ color: "#1a2236" }}>Password Updated!</h2>
          <p className="text-sm mb-8 leading-relaxed" style={{ color: "#64748b" }}>
            Your password has been reset successfully. You can now sign in with your new password.
          </p>
          <a href="/"
            className="inline-flex items-center gap-2 px-8 py-3 rounded-lg text-white font-semibold text-sm transition-all"
            style={{ background: "linear-gradient(135deg, #1a3a6b, #2d5a9e)", boxShadow: "0 4px 16px rgba(26,58,107,0.22)" }}>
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
      style={{ background: "#ffffff", color: "#1a2236" }}>
      <style>{CSS}</style>
      <BgDecor />

      <div className="relative z-10 w-full max-w-sm">
        <Logo />

        {/* Progress indicator */}
        <div className="flex items-center justify-center gap-2 mb-6 animate-fade-up">
          {[1, 2].map(n => (
            <div key={n} className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all"
                style={{
                  background: step >= n ? "linear-gradient(135deg, #1a3a6b, #2d5a9e)" : "#f1f5f9",
                  color:      step >= n ? "white" : "#94a3b8",
                  border:     step >= n ? "none" : "1.5px solid #e2e8f0",
                }}>
                {step > n ? (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"
                    strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                ) : n}
              </div>
              {n < 2 && (
                <div className="w-10 h-px transition-all"
                  style={{ background: step > n ? "rgba(74,144,217,0.5)" : "#e2e8f0" }} />
              )}
            </div>
          ))}
        </div>

        <div className="rounded-2xl animate-fade-up-1"
          style={{ background: "#ffffff", border: "1.5px solid #e2e8f0", boxShadow: "0 4px 32px rgba(26,58,107,0.08), 0 1px 4px rgba(0,0,0,0.04)", padding: "32px 28px" }}>

          {/* ── Step 1: Email ── */}
          {step === 1 && (
            <>
              <div className="mb-6">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center mb-4"
                  style={{ background: "rgba(74,144,217,0.1)", color: BLUE }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
                    strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" />
                  </svg>
                </div>
                <h2 className="text-lg font-semibold mb-1" style={{ color: "#1a2236" }}>Reset your password</h2>
                <p className="text-sm" style={{ color: "#64748b" }}>Enter your email address and we'll look up your account.</p>
              </div>

              <form onSubmit={handleEmailSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div>
                  <label className="reg-label">Email Address</label>
                  <div className="relative">
                    <svg style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", color: "#94a3b8" }}
                      width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" />
                    </svg>
                    <input
                      type="email"
                      value={email}
                      onChange={e => { setEmail(e.target.value); clearError("email"); }}
                      placeholder="you@example.com"
                      className={`login-input ${errors.email ? "input-error" : ""}`}
                    />
                  </div>
                  {errors.email && <p className="err-msg">{errors.email}</p>}
                </div>

                <button type="submit" disabled={loading} className="login-btn">
                  {loading ? (
                    <>
                      <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none"
                        stroke="currentColor" strokeWidth="2.5"><path d="M21 12a9 9 0 1 1-6.219-8.56" /></svg>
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

                <p className="text-center text-sm" style={{ color: "#64748b" }}>
                  Remembered your password?{" "}
                  <a href="/" style={{ color: BLUE }} className="font-medium hover:underline">Sign in</a>
                </p>
              </form>
            </>
          )}

          {/* ── Step 2: New Password ── */}
          {step === 2 && (
            <>
              <div className="mb-6">
                <button onClick={() => { setStep(1); setErrors({}); }}
                  style={{ display: "flex", alignItems: "center", gap: 5, color: "#64748b", background: "none", border: "none", cursor: "pointer", fontSize: 12, marginBottom: 16, padding: 0 }}
                  onMouseEnter={e => (e.currentTarget.style.color = "#1a2236")}
                  onMouseLeave={e => (e.currentTarget.style.color = "#64748b")}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                    strokeLinecap="round" strokeLinejoin="round">
                    <line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" />
                  </svg>
                  Back
                </button>
                <div className="w-10 h-10 rounded-lg flex items-center justify-center mb-4"
                  style={{ background: "rgba(74,144,217,0.1)", color: BLUE }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
                    strokeLinecap="round" strokeLinejoin="round">
                    <rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 1 1 8 0v4" />
                  </svg>
                </div>
                <h2 className="text-lg font-semibold mb-1" style={{ color: "#1a2236" }}>Set new password</h2>
                <p className="text-sm" style={{ color: "#64748b" }}>
                  Account found for <span style={{ color: BLUE, fontWeight: 600 }}>{email}</span>. Choose a strong password.
                </p>
              </div>

              <form onSubmit={handlePasswordSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {/* New Password */}
                <div>
                  <label className="reg-label">New Password</label>
                  <div className="relative">
                    <svg style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", color: "#94a3b8" }}
                      width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 1 1 8 0v4" />
                    </svg>
                    <input
                      type={showNew ? "text" : "password"}
                      value={newPassword}
                      onChange={e => { setNewPassword(e.target.value); clearError("newPassword"); }}
                      placeholder="Min. 8 characters"
                      className={`login-input login-input-pr ${errors.newPassword ? "input-error" : ""}`}
                    />
                    <EyeBtn show={showNew} toggle={() => setShowNew(v => !v)} />
                  </div>
                  {errors.newPassword && <p className="err-msg">{errors.newPassword}</p>}
                  {newPassword && (
                    <div style={{ display: "flex", gap: 4, marginTop: 6 }}>
                      {[1, 2, 3, 4].map(i => (
                        <div key={i} style={{ height: 3, flex: 1, borderRadius: 4, transition: "background .3s",
                          background: newPassword.length >= i * 2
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
                    <svg style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", color: "#94a3b8" }}
                      width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 1 1 8 0v4" />
                    </svg>
                    <input
                      type={showConfirm ? "text" : "password"}
                      value={confirmPassword}
                      onChange={e => { setConfirmPassword(e.target.value); clearError("confirmPassword"); }}
                      placeholder="Re-enter password"
                      className={`login-input login-input-pr ${errors.confirmPassword ? "input-error" : ""}`}
                    />
                    <EyeBtn show={showConfirm} toggle={() => setShowConfirm(v => !v)} />
                  </div>
                  {errors.confirmPassword && <p className="err-msg">{errors.confirmPassword}</p>}
                </div>

                <button type="submit" disabled={loading} className="login-btn" style={{ marginTop: 4 }}>
                  {loading ? (
                    <>
                      <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none"
                        stroke="currentColor" strokeWidth="2.5"><path d="M21 12a9 9 0 1 1-6.219-8.56" /></svg>
                      Updating password...
                    </>
                  ) : (
                    <>
                      Reset Password
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
                        strokeLinecap="round" strokeLinejoin="round">
                        <rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 1 1 8 0v4" />
                      </svg>
                    </>
                  )}
                </button>

                <p className="text-center text-sm" style={{ color: "#64748b" }}>
                  Remembered your password?{" "}
                  <a href="/" style={{ color: BLUE }} className="font-medium hover:underline">Sign in</a>
                </p>
              </form>
            </>
          )}
        </div>

        <p className="mt-5 text-center text-xs animate-fade-up-4" style={{ color: "#94a3b8" }}>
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

  .animate-fade-up   { animation: fadeUp .5s ease forwards; }
  .animate-fade-up-1 { animation: fadeUp .5s .08s ease both; }
  .animate-fade-up-4 { animation: fadeUp .5s .32s ease both; }
  .animate-spin      { animation: spin .8s linear infinite; }
  .pulse-ring        { animation: pulse-ring 2.5s ease-in-out infinite; }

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
`;