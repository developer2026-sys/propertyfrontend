import { useState } from "react";
import axios from "axios";
import { BASE_URL } from "../baseurl";
import { useToast, ToastContainer } from "../components/Toast";

const api = axios.create({ baseURL: BASE_URL });
const FEATURES = [
  "Intelligent ticket routing by issue type",
  "Real-time contractor dispatch & tracking",
  "Emergency escalation with instant SMS alerts",
  "Full audit trail from submission to completion",
];

const EyeIcon = ({ open }) => (
  <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    {open ? (
      <>
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8" />
        <circle cx="12" cy="12" r="3" />
      </>
    ) : (
      <>
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
        <line x1="1" y1="1" x2="23" y2="23" />
      </>
    )}
  </svg>
);

const CheckIcon = () => (
  <svg width={9} height={9} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const ArrowIcon = () => (
  <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
);

const BuildingIcon = ({ color }) => (
  <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
  </svg>
);

export default function AdminLogin() {
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState("");
  const { toasts, toast, removeToast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
  
    if (!email || !password) {
      toast("Please enter your email and password.", "warning");
      return;
    }
  
    setLoading(true);
    try {
      const res = await api.post("/auth/login", { email, password });
      const { token, user } = res.data;
  
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
  
      toast(`Welcome back, ${user.name}!`, "success");
  
      setTimeout(() => {
        if (user.role === "admin")           window.location.href = "/admin/dashboard";
        else if (user.role === "tenant")     window.location.href = "/tenant/dashboard";
        else if (user.role === "contractor") window.location.href = "/contractor/dashboard";
        else                                 window.location.href = "/dashboard";
      }, 1000);
  
    } catch (err) {
      const status = err.response?.status;
      const msg    = err.response?.data?.message || "Login failed. Please try again.";
  
      if (status === 401 || status === 400) {
        setError("Invalid email or password.");
        toast("Invalid email or password.", "error");
      } else if (status === 500) {
        toast("Server error. Please try again later.", "error");
      } else if (!err.response) {
        toast("Cannot reach the server. Check your connection.", "error");
      } else {
        toast(msg, "error");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex"
      style={{ background: "#0a1224", fontFamily: "'Outfit', sans-serif" }}
    >
      <ToastContainer toasts={toasts} removeToast={removeToast} />
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Playfair+Display:wght@600;700&display=swap');
        .al-font-display { font-family: 'Playfair Display', serif; }
        @keyframes al-float  { 0%,100%{transform:translateY(0) rotate(0)} 50%{transform:translateY(-20px) rotate(5deg)} }
        @keyframes al-float2 { 0%,100%{transform:translateY(0) rotate(0)} 50%{transform:translateY(-14px) rotate(-4deg)} }
        @keyframes al-fadeUp { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
        @keyframes al-pulse-ring { 0%{transform:scale(0.95);opacity:.6} 50%{transform:scale(1.05);opacity:.2} 100%{transform:scale(0.95);opacity:.6} }
        .al-float        { animation: al-float 6s ease-in-out infinite; }
        .al-float2       { animation: al-float2 8s ease-in-out infinite; }
        .al-fade-up      { animation: al-fadeUp .6s ease forwards; }
        .al-fade-up-1    { animation: al-fadeUp .6s .1s ease both; }
        .al-fade-up-2    { animation: al-fadeUp .6s .2s ease both; }
        .al-fade-up-3    { animation: al-fadeUp .6s .3s ease both; }
        .al-fade-up-4    { animation: al-fadeUp .6s .4s ease both; }
        .al-pulse-ring   { animation: al-pulse-ring 2.5s ease-in-out infinite; }
        .al-input {
          width: 100%; padding: 11px 12px 11px 40px;
          background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.10);
          border-radius: 12px; color: #f1f5f9; font-size: 14px; outline: none;
          font-family: 'Outfit', sans-serif; transition: border-color .2s;
        }
        .al-input::placeholder { color: #475569; }
        .al-input:focus { border-color: rgba(201,168,92,0.6); }
        .al-input:-webkit-autofill,
        .al-input:-webkit-autofill:hover,
        .al-input:-webkit-autofill:focus {
          -webkit-text-fill-color: #f1f5f9;
          -webkit-box-shadow: 0 0 0px 1000px #131d2e inset;
          transition: background-color 5000s ease-in-out 0s;
        }
        .al-sso-btn {
          display: flex; align-items: center; justify-content: center; gap: 10px;
          padding: 10px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.08);
          background: rgba(255,255,255,0.04); color: #94a3b8; font-size: 13px;
          font-weight: 500; font-family: 'Outfit', sans-serif; cursor: pointer;
          transition: background .2s, border-color .2s;
        }
        .al-sso-btn:hover { background: rgba(255,255,255,0.07); border-color: rgba(255,255,255,0.14); }
        .al-portal-btn {
          width: 100%; display: flex; align-items: center; gap: 12px; padding: 9px 10px;
          border-radius: 10px; border: none; background: transparent; cursor: pointer;
          text-align: left; transition: background .2s;
        }
        .al-portal-btn:hover { background: rgba(255,255,255,0.04); }
      `}</style>

      {/* ── Left panel ── */}
      <div
        className="hidden lg:flex w-[52%] relative flex-col justify-between p-10 overflow-hidden"
        style={{ background: "#060c18" }}
      >
        {/* Grid */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            opacity: 0.03,
            backgroundImage: `linear-gradient(rgba(255,255,255,.6) 1px,transparent 1px),
              linear-gradient(90deg,rgba(255,255,255,.6) 1px,transparent 1px)`,
            backgroundSize: "48px 48px",
          }}
        />
        {/* Glows */}
        <div className="absolute pointer-events-none" style={{ top: -80, left: -80, width: 380, height: 380, borderRadius: "50%", background: "radial-gradient(circle,rgba(201,168,92,0.18),transparent 70%)" }} />
        <div className="absolute pointer-events-none" style={{ bottom: -60, right: -60, width: 280, height: 280, borderRadius: "50%", background: "radial-gradient(circle,rgba(201,168,92,0.09),transparent 70%)" }} />
        {/* Floating shapes */}
        <div className="al-float absolute pointer-events-none" style={{ top: 60, right: 40, width: 56, height: 56, borderRadius: 14, background: "linear-gradient(135deg,rgba(201,168,92,0.28),rgba(201,168,92,0.05))", border: "1px solid rgba(201,168,92,0.22)" }} />
        <div className="al-float2 absolute pointer-events-none" style={{ bottom: 120, left: 32, width: 40, height: 40, borderRadius: 10, background: "linear-gradient(135deg,rgba(201,168,92,0.18),rgba(201,168,92,0.03))", border: "1px solid rgba(201,168,92,0.15)" }} />

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="relative" style={{ width: 44, height: 44 }}>
            <div className="al-pulse-ring absolute inset-0" style={{ borderRadius: 11, background: "rgba(201,168,92,0.35)" }} />
            <div className="relative flex items-center justify-center" style={{ width: 44, height: 44, borderRadius: 11, background: "linear-gradient(135deg,#C9A85C,#8a7740)", boxShadow: "0 8px 28px rgba(201,168,92,0.4)" }}>
              <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                <rect x="4" y="2" width="16" height="20" rx="2" />
                <line x1="9" y1="22" x2="9" y2="2" /><line x1="15" y1="22" x2="15" y2="2" />
                <line x1="4" y1="8" x2="9" y2="8" /><line x1="15" y1="8" x2="20" y2="8" />
              </svg>
            </div>
          </div>
          <div>
            <div className="al-font-display" style={{ color: "#fff", fontSize: 18, fontWeight: 700, lineHeight: 1.1 }}>PropTrack</div>
            <div style={{ fontSize: 10, letterSpacing: "0.25em", textTransform: "uppercase", color: "#C9A85C", marginTop: 2 }}>Admin Center</div>
          </div>
        </div>

        {/* Hero */}
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 mb-5" style={{ padding: "6px 12px", borderRadius: 999, background: "rgba(201,168,92,0.12)", border: "1px solid rgba(201,168,92,0.25)", color: "#C9A85C", fontSize: 11, fontWeight: 600 }}>
            <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
            Admin Control Center
          </div>
          <h1 className="al-font-display" style={{ fontSize: 32, fontWeight: 700, color: "#fff", lineHeight: 1.2, margin: "0 0 14px" }}>
            Property management,<br />
            <span style={{ color: "#C9A85C" }}>intelligently routed.</span>
          </h1>
          <p style={{ color: "#64748b", fontSize: 14, lineHeight: 1.7, margin: "0 0 24px", maxWidth: 360 }}>
            One platform to submit, route, dispatch, and resolve every maintenance issue across your entire property portfolio.
          </p>
          <div className="flex flex-col gap-2.5">
            {FEATURES.map((f, i) => (
              <div key={i} className="flex items-center gap-2.5">
                <div className="flex items-center justify-center flex-shrink-0" style={{ width: 20, height: 20, borderRadius: "50%", background: "rgba(201,168,92,0.15)", border: "1px solid rgba(201,168,92,0.3)" }}>
                  <CheckIcon />
                </div>
                <span style={{ color: "#64748b", fontSize: 12 }}>{f}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="relative z-10 grid grid-cols-3 gap-2.5">
          {[
            { val: "5",   label: "Properties" },
            { val: "147", label: "Tickets This Month" },
            { val: "94%", label: "Accept Rate" },
          ].map((s, i) => (
            <div key={i} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: "12px 14px" }}>
              <div style={{ fontSize: 20, fontWeight: 700, color: "#fff" }}>{s.val}</div>
              <div style={{ fontSize: 10, color: "#475569", marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Right panel ── */}
      <div className="flex-1 flex items-center justify-center px-6 py-10" style={{ position: "relative", overflow: "hidden" }}>
        {/* Bg glow */}
        <div className="absolute pointer-events-none" style={{ top: 0, left: "50%", transform: "translateX(-50%)", width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(circle,rgba(201,168,92,0.08),transparent 70%)" }} />

        <div className="w-full relative z-10" style={{ maxWidth: 360 }}>

          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2.5 mb-8">
            <div className="relative" style={{ width: 40, height: 40 }}>
              <div className="al-pulse-ring absolute inset-0" style={{ borderRadius: 10, background: "rgba(201,168,92,0.35)" }} />
              <div className="relative flex items-center justify-center" style={{ width: 40, height: 40, borderRadius: 10, background: "linear-gradient(135deg,#C9A85C,#8a7740)" }}>
                <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                  <rect x="4" y="2" width="16" height="20" rx="2" />
                  <line x1="9" y1="22" x2="9" y2="2" /><line x1="15" y1="22" x2="15" y2="2" />
                  <line x1="4" y1="8" x2="9" y2="8" /><line x1="15" y1="8" x2="20" y2="8" />
                </svg>
              </div>
            </div>
            <div>
              <div className="al-font-display" style={{ color: "#fff", fontSize: 17, fontWeight: 700 }}>PropTrack</div>
              <div style={{ fontSize: 9, letterSpacing: "0.25em", textTransform: "uppercase", color: "#C9A85C" }}>Admin Center</div>
            </div>
          </div>

          {/* Header */}
          <div className="al-fade-up" style={{ marginBottom: 28 }}>
            <h2 style={{ fontSize: 22, fontWeight: 700, color: "#f1f5f9", margin: "0 0 4px" }}>Welcome back</h2>
            <p style={{ fontSize: 13, color: "#475569", margin: 0 }}>Sign in to your admin account</p>
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-center gap-2 mb-4" style={{ padding: "10px 14px", borderRadius: 10, background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#fca5a5", fontSize: 13 }}>
              <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} style={{ flexShrink: 0 }}><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="al-fade-up-1 flex flex-col gap-4">

            {/* Email */}
            <div>
              <label style={{ display: "block", fontSize: 11, fontWeight: 600, color: "#94a3b8", marginBottom: 7, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                Email Address
              </label>
              <div className="relative">
                <svg className="absolute" style={{ left: 13, top: "50%", transform: "translateY(-50%)", color: "#475569" }} width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" /></svg>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="admin@proptrack.com" className="al-input" />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between" style={{ marginBottom: 7 }}>
                <label style={{ fontSize: 11, fontWeight: 600, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.08em" }}>Password</label>
                <button onClick={()=>{
                  window.location.href='/admin/reset'
                }} type="button" style={{ fontSize: 11, color: "#C9A85C", background: "none", border: "none", cursor: "pointer", fontFamily: "'Outfit',sans-serif" }}>
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <svg className="absolute" style={{ left: 13, top: "50%", transform: "translateY(-50%)", color: "#475569" }} width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
                <input type={showPass ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter your password" className="al-input" style={{ paddingRight: 44 }} />
                <button type="button" onClick={() => setShowPass(p => !p)} className="absolute" style={{ right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#475569" }}>
                  <EyeIcon open={showPass} />
                </button>
              </div>
            </div>

            {/* Remember me */}
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setRemember(r => !r)}
                className="flex items-center justify-center flex-shrink-0"
                style={{
                  width: 16, height: 16, borderRadius: 4, border: remember ? "1px solid #C9A85C" : "1px solid rgba(255,255,255,0.12)",
                  background: remember ? "#C9A85C" : "rgba(255,255,255,0.04)", cursor: "pointer", transition: "all .2s",
                }}
              >
                {remember && <CheckIcon />}
              </button>
              <span style={{ fontSize: 12, color: "#475569" }}>Remember me for 30 days</span>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2"
              style={{
                width: "100%", padding: "12px", borderRadius: 12, border: "none", cursor: loading ? "not-allowed" : "pointer",
                background: "linear-gradient(135deg,#C9A85C,#b8964a)", color: "#fff", fontSize: 14, fontWeight: 600,
                fontFamily: "'Outfit',sans-serif", boxShadow: "0 0 30px rgba(201,168,92,0.35)",
                opacity: loading ? 0.65 : 1, transition: "box-shadow .2s, opacity .2s",
              }}
              onMouseEnter={e => !loading && (e.currentTarget.style.boxShadow = "0 0 44px rgba(201,168,92,0.55)")}
              onMouseLeave={e => (e.currentTarget.style.boxShadow = "0 0 30px rgba(201,168,92,0.35)")}
            >
              {loading ? (
                <>
                  <svg style={{ animation: "spin 1s linear infinite" }} width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round">
                    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                  </svg>
                  Signing in…
                </>
              ) : (
                <>
                  Sign In to Dashboard
                  <ArrowIcon />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="al-fade-up-2 flex items-center gap-3" style={{ margin: "20px 0" }}>
            <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.06)" }} />
            <span style={{ fontSize: 11, color: "#334155" }}>or continue with</span>
            <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.06)" }} />
          </div>

         

          {/* Other portals */}
          <div className="al-fade-up-4" style={{ marginTop: 20, padding: 14, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 14 }}>
            <p style={{ fontSize: 10, color: "#334155", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.1em", margin: "0 0 10px" }}>Other portals</p>
            {[
              { label: "Tenant Portal",     desc: "Submit & track maintenance requests", color: "#10b981", bg: "rgba(16,185,129,0.12)" },
              { label: "Contractor Portal", desc: "View & manage assigned jobs",          color: "#C9A85C", bg: "rgba(201,168,92,0.12)" },
            ].map(p => (
              <button key={p.label} type="button" className="al-portal-btn">
                <div className="flex items-center justify-center flex-shrink-0" style={{ width: 28, height: 28, borderRadius: 8, background: p.bg }}>
                  <BuildingIcon color={p.color} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: p.color }}>{p.label}</div>
                  <div style={{ fontSize: 10, color: "#334155" }}>{p.desc}</div>
                </div>
                <ArrowIcon />
              </button>
            ))}
          </div>

          <p style={{ textAlign: "center", fontSize: 11, color: "#1e293b", marginTop: 20 }}>
            © 2026 PropTrack · All rights reserved
          </p>
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}