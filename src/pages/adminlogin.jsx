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

// ── Colour tokens ─────────────────────────────────────────────────
// Same design decision as AdminResetPage and AdminRegister: the left
// decorative panel keeps its dark navy background because the dark/light
// split is what gives the layout its visual structure. The right panel —
// the functional form — is fully converted to the white/light theme.
const BLUE = "#4a90d9";
const NAVY = "#1a3a6b";

// ── Icons ─────────────────────────────────────────────────────────
// The EyeIcon and CheckIcon are simple enough that we keep them as
// named components rather than the Ico helper — they have non-standard
// child elements (circle, line vs path) that the helper doesn't support.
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

// CheckIcon renders white on coloured backgrounds (the checkbox and feature list dots).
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

// ── Main component ────────────────────────────────────────────────
export default function AdminLogin() {
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState("");
  const { toasts, toast, removeToast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!email || !password) { toast("Please enter your email and password.", "warning"); return; }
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
        else if (user.role === "contractor") window.location.href = "/contractor";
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

  // ── Shared CSS ─────────────────────────────────────────────────
  // The input class is now called "al-input" and uses the light-theme
  // pattern: #f8f9fb at rest, white with a blue ring on focus.
  // The autofill override uses #f8f9fb as the box-shadow background so
  // browsers don't flash their own yellow fill on the white input.
  const sharedCSS = `
    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Playfair+Display:wght@600;700&display=swap');
    .al-font-display { font-family: 'Playfair Display', serif; }
    @keyframes al-float  { 0%,100%{transform:translateY(0) rotate(0)} 50%{transform:translateY(-20px) rotate(5deg)} }
    @keyframes al-float2 { 0%,100%{transform:translateY(0) rotate(0)} 50%{transform:translateY(-14px) rotate(-4deg)} }
    @keyframes al-fadeUp { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
    @keyframes al-pulse-ring { 0%{transform:scale(0.95);opacity:.5} 50%{transform:scale(1.05);opacity:.15} 100%{transform:scale(0.95);opacity:.5} }
    @keyframes spin { to { transform: rotate(360deg); } }
    .al-float      { animation: al-float 6s ease-in-out infinite; }
    .al-float2     { animation: al-float2 8s ease-in-out infinite; }
    .al-fade-up    { animation: al-fadeUp .6s ease forwards; }
    .al-fade-up-1  { animation: al-fadeUp .6s .1s ease both; }
    .al-fade-up-2  { animation: al-fadeUp .6s .2s ease both; }
    .al-fade-up-4  { animation: al-fadeUp .6s .4s ease both; }
    .al-pulse-ring { animation: al-pulse-ring 2.5s ease-in-out infinite; }

    /* Light-theme input — #f8f9fb at rest, white on focus with a blue ring */
    .al-input {
      width: 100%;
      padding: 11px 12px 11px 40px;
      background: #f8f9fb;
      border: 1.5px solid #e2e8f0;
      border-radius: 10px;
      color: #1a2236;
      font-size: 14px;
      outline: none;
      font-family: 'Outfit', sans-serif;
      transition: border-color .2s, box-shadow .2s, background .2s;
      box-sizing: border-box;
    }
    .al-input::placeholder { color: #94a3b8; }
    .al-input:focus {
      border-color: #4a90d9 !important;
      box-shadow: 0 0 0 3px rgba(74,144,217,0.12) !important;
      background: #fff !important;
    }
    /* Cancel the browser's yellow autofill background */
    .al-input:-webkit-autofill,
    .al-input:-webkit-autofill:hover,
    .al-input:-webkit-autofill:focus {
      -webkit-text-fill-color: #1a2236;
      -webkit-box-shadow: 0 0 0px 1000px #f8f9fb inset;
      transition: background-color 5000s ease-in-out 0s;
    }

    /* Portal buttons — light grey resting state matching the suite's
       secondary action pattern */
    .al-portal-btn {
      width: 100%;
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 9px 10px;
      border-radius: 10px;
      border: none;
      background: transparent;
      cursor: pointer;
      text-align: left;
      transition: background .2s;
    }
    .al-portal-btn:hover { background: rgba(74,144,217,0.05); }
  `;

  return (
    <div style={{ minHeight: "100vh", display: "flex", fontFamily: "'Outfit', sans-serif" }}>
      <ToastContainer toasts={toasts} removeToast={removeToast} />
      <style>{sharedCSS}</style>

      {/* ── LEFT PANEL (dark, decorative) ────────────────────────
          Kept dark intentionally — see AdminResetPage and AdminRegister
          for the design rationale. Gold accents swap to blue for
          consistency with the navbar and button branding in the suite. */}
      <div className="hidden lg:flex flex-col justify-between p-10 overflow-hidden"
        style={{ width: "52%", background: "#060c18", position: "relative" }}>

        {/* Subtle dot grid */}
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: 0.03, backgroundImage: "linear-gradient(rgba(255,255,255,.6) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.6) 1px,transparent 1px)", backgroundSize: "48px 48px" }} />
        {/* Radial glows — blue instead of gold */}
        <div style={{ position: "absolute", top: -80, left: -80, width: 380, height: 380, borderRadius: "50%", background: "radial-gradient(circle,rgba(74,144,217,0.12),transparent 70%)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", bottom: -60, right: -60, width: 280, height: 280, borderRadius: "50%", background: "radial-gradient(circle,rgba(74,144,217,0.07),transparent 70%)", pointerEvents: "none" }} />
        {/* Floating shapes */}
        <div className="al-float" style={{ position: "absolute", top: 60, right: 40, width: 56, height: 56, borderRadius: 14, pointerEvents: "none", background: "linear-gradient(135deg,rgba(74,144,217,0.25),rgba(74,144,217,0.05))", border: "1px solid rgba(74,144,217,0.2)" }} />
        <div className="al-float2" style={{ position: "absolute", bottom: 120, left: 32, width: 40, height: 40, borderRadius: 10, pointerEvents: "none", background: "linear-gradient(135deg,rgba(74,144,217,0.18),rgba(74,144,217,0.03))", border: "1px solid rgba(74,144,217,0.14)" }} />

        {/* Brand mark — navy gradient works on the dark background and
            matches the logo in the right panel */}
        <div style={{ position: "relative", zIndex: 10, display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ position: "relative", width: 44, height: 44 }}>
            <div className="al-pulse-ring" style={{ position: "absolute", inset: 0, borderRadius: 11, background: "rgba(26,58,107,0.35)" }} />
            <div style={{ position: "relative", width: 44, height: 44, borderRadius: 11, display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg,#1a3a6b,#2d5a9e)", boxShadow: "0 8px 28px rgba(26,58,107,0.4)" }}>
              <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                <rect x="4" y="2" width="16" height="20" rx="2"/>
                <line x1="9" y1="22" x2="9" y2="2"/><line x1="15" y1="22" x2="15" y2="2"/>
                <line x1="4" y1="8" x2="9" y2="8"/><line x1="15" y1="8" x2="20" y2="8"/>
              </svg>
            </div>
          </div>
          <div>
            <div className="al-font-display" style={{ color: "#fff", fontSize: 18, fontWeight: 700, lineHeight: 1.1 }}>PropTrack</div>
            <div style={{ fontSize: 10, letterSpacing: "0.25em", textTransform: "uppercase", color: BLUE, marginTop: 2 }}>Admin Center</div>
          </div>
        </div>

        {/* Hero copy */}
        <div style={{ position: "relative", zIndex: 10 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 12px", borderRadius: 999, background: "rgba(74,144,217,0.12)", border: "1px solid rgba(74,144,217,0.25)", color: BLUE, fontSize: 11, fontWeight: 600, marginBottom: 20 }}>
            <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            Admin Control Center
          </div>
          <h1 className="al-font-display" style={{ fontSize: 32, fontWeight: 700, color: "#fff", lineHeight: 1.2, margin: "0 0 14px" }}>
            Property management,<br />
            <span style={{ color: BLUE }}>intelligently routed.</span>
          </h1>
          <p style={{ color: "#64748b", fontSize: 14, lineHeight: 1.7, margin: "0 0 24px", maxWidth: 360 }}>
            One platform to submit, route, dispatch, and resolve every maintenance issue across your entire property portfolio.
          </p>
          {/* Feature checklist */}
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {FEATURES.map((f, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 20, height: 20, borderRadius: "50%", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(74,144,217,0.15)", border: "1px solid rgba(74,144,217,0.3)" }}>
                  <CheckIcon />
                </div>
                <span style={{ color: "#64748b", fontSize: 12 }}>{f}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Stats strip at the bottom */}
        <div style={{ position: "relative", zIndex: 10, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
          {[
            { val: "5",   label: "Properties"          },
            { val: "147", label: "Tickets This Month"  },
            { val: "94%", label: "Accept Rate"         },
          ].map((s, i) => (
            <div key={i} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: "12px 14px" }}>
              <div style={{ fontSize: 20, fontWeight: 700, color: "#fff" }}>{s.val}</div>
              <div style={{ fontSize: 10, color: "#475569", marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── RIGHT PANEL (white, functional form) ──────────────────
          This is the converted area. The background is now #f8f9fb and
          the form card is white with a light border — matching the
          Register page exactly. Every interactive element follows the
          same blue focus / navy CTA pattern used throughout the suite. */}
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 24px", position: "relative", overflow: "hidden", background: "#f8f9fb" }}>
        {/* Subtle radial glow — same as the Register page's BgDecor */}
        <div style={{ position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)", width: 480, height: 320, borderRadius: "50%", background: "radial-gradient(ellipse,rgba(74,144,217,0.07),transparent 70%)", filter: "blur(40px)", pointerEvents: "none" }} />

        <div style={{ width: "100%", maxWidth: 360, position: "relative", zIndex: 1 }}>

          {/* Mobile logo — visible when the left panel is hidden */}
          <div className="lg:hidden" style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 32 }}>
            <div style={{ position: "relative", width: 40, height: 40 }}>
              <div className="al-pulse-ring" style={{ position: "absolute", inset: 0, borderRadius: 10, background: "rgba(26,58,107,0.15)" }} />
              <div style={{ position: "relative", width: 40, height: 40, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg,#1a3a6b,#2d5a9e)" }}>
                <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                  <rect x="4" y="2" width="16" height="20" rx="2"/>
                  <line x1="9" y1="22" x2="9" y2="2"/><line x1="15" y1="22" x2="15" y2="2"/>
                  <line x1="4" y1="8" x2="9" y2="8"/><line x1="15" y1="8" x2="20" y2="8"/>
                </svg>
              </div>
            </div>
            <div>
              <div className="al-font-display" style={{ color: "#1a2236", fontSize: 17, fontWeight: 700 }}>PropTrack</div>
              <div style={{ fontSize: 9, letterSpacing: "0.25em", textTransform: "uppercase", color: BLUE }}>Admin Center</div>
            </div>
          </div>

          {/* Form card — white card with border, same as Register page */}
          <div style={{ background: "#fff", border: "1.5px solid #e2e8f0", borderRadius: 18, padding: "32px 28px", boxShadow: "0 4px 32px rgba(26,58,107,0.08), 0 1px 4px rgba(0,0,0,0.04)" }}>

            {/* Card header */}
            <div className="al-fade-up" style={{ marginBottom: 24 }}>
              <h2 style={{ fontSize: 22, fontWeight: 700, color: "#1a2236", margin: "0 0 4px" }}>Welcome back</h2>
              <p style={{ fontSize: 13, color: "#94a3b8", margin: 0 }}>Sign in to your admin account</p>
            </div>

            {/* Inline error banner — red tint on white background.
                The colour is lightened to #dc2626 for readability vs
                the original #fca5a5 which is too pale on white. */}
            {error && (
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16, padding: "10px 14px", borderRadius: 10, background: "rgba(220,38,38,0.06)", border: "1px solid rgba(220,38,38,0.18)", color: "#dc2626", fontSize: 13 }}>
                <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} style={{ flexShrink: 0 }}>
                  <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="al-fade-up-1" style={{ display: "flex", flexDirection: "column", gap: 16 }}>

              {/* Email field */}
              <div>
                <label style={{ display: "block", fontSize: 11, fontWeight: 600, color: "#475569", marginBottom: 7, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                  Email Address
                </label>
                <div style={{ position: "relative" }}>
                  {/* The icon colour uses #94a3b8 on white rather than #475569
                      because #475569 is too dark against the light input bg */}
                  <svg style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", color: "#94a3b8" }} width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                    <polyline points="22,6 12,13 2,6"/>
                  </svg>
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="admin@proptrack.com" className="al-input" />
                </div>
              </div>

              {/* Password field */}
              <div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 7 }}>
                  <label style={{ fontSize: 11, fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em" }}>Password</label>
                  {/* Forgot password link — blue instead of gold */}
                  <button type="button" onClick={() => { window.location.href = "/admin/reset"; }}
                    style={{ fontSize: 11, color: BLUE, background: "none", border: "none", cursor: "pointer", fontFamily: "'Outfit',sans-serif" }}>
                    Forgot password?
                  </button>
                </div>
                <div style={{ position: "relative" }}>
                  <svg style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", color: "#94a3b8" }} width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                    <rect x="3" y="11" width="18" height="11" rx="2"/>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </svg>
                  {/* Password input with reveal toggle. paddingRight leaves room
                      for the eye button so the typed text never overlaps it. */}
                  <input type={showPass ? "text" : "password"} value={password}
                    onChange={e => setPassword(e.target.value)} placeholder="Enter your password"
                    className="al-input" style={{ paddingRight: 44 }} />
                  <button type="button" onClick={() => setShowPass(p => !p)}
                    style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#94a3b8" }}>
                    <EyeIcon open={showPass} />
                  </button>
                </div>
              </div>

              {/* Remember me — checkbox uses a blue fill when checked,
                  matching the checkbox pattern in AdminRegister */}
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <button type="button" onClick={() => setRemember(r => !r)}
                  style={{
                    width: 16, height: 16, borderRadius: 4, flexShrink: 0,
                    border: `1.5px solid ${remember ? BLUE : "#e2e8f0"}`,
                    background: remember ? BLUE : "#fff",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    cursor: "pointer", transition: "all .2s",
                  }}>
                  {remember && <CheckIcon />}
                </button>
                <span style={{ fontSize: 12, color: "#64748b" }}>Remember me for 30 days</span>
              </div>

              {/* Sign In CTA — navy gradient, matching every other primary button */}
              <button type="submit" disabled={loading}
                style={{
                  width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                  padding: "12px", borderRadius: 10, border: "none",
                  cursor: loading ? "not-allowed" : "pointer",
                  background: loading ? "#e2e8f0" : "linear-gradient(135deg,#1a3a6b,#2d5a9e)",
                  color: loading ? "#94a3b8" : "#fff",
                  fontSize: 14, fontWeight: 600, fontFamily: "'Outfit',sans-serif",
                  boxShadow: loading ? "none" : "0 4px 16px rgba(26,58,107,0.22)",
                  opacity: loading ? 0.65 : 1, transition: "background .2s, box-shadow .2s",
                }}
                onMouseEnter={e => { if (!loading) { e.currentTarget.style.background = "linear-gradient(135deg,#22497f,#3567b5)"; e.currentTarget.style.boxShadow = "0 6px 20px rgba(26,58,107,0.28)"; } }}
                onMouseLeave={e => { if (!loading) { e.currentTarget.style.background = "linear-gradient(135deg,#1a3a6b,#2d5a9e)"; e.currentTarget.style.boxShadow = "0 4px 16px rgba(26,58,107,0.22)"; } }}>
                {loading ? (
                  <>
                    <svg style={{ animation: "spin 1s linear infinite" }} width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round">
                      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                    </svg>
                    Signing in…
                  </>
                ) : (
                  <>Sign In to Dashboard <ArrowIcon /></>
                )}
              </button>
            </form>

            {/* Divider — a thin line with centred text, like the Register page uses */}
            <div className="al-fade-up-2" style={{ display: "flex", alignItems: "center", gap: 12, margin: "20px 0" }}>
              <div style={{ flex: 1, height: 1, background: "#f1f5f9" }} />
              <span style={{ fontSize: 11, color: "#94a3b8" }}>or access other portals</span>
              <div style={{ flex: 1, height: 1, background: "#f1f5f9" }} />
            </div>

            {/* Other portals panel — each portal is a button row with a coloured
                icon, a label, and an arrow. On a white background we swap the
                panel's dark glass background for a #f8f9fb light panel. */}
            <div className="al-fade-up-4" style={{ padding: 14, background: "#f8f9fb", border: "1.5px solid #e2e8f0", borderRadius: 14 }}>
              <p style={{ fontSize: 10, color: "#94a3b8", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.1em", margin: "0 0 10px" }}>Other portals</p>
              {[
                { label: "Tenant Portal",     desc: "Submit & track maintenance requests", color: "#059669", bg: "rgba(16,185,129,0.10)" },
                { label: "Contractor Portal", desc: "View & manage assigned jobs",          color: BLUE,      bg: "rgba(74,144,217,0.10)" },
              ].map(p => (
                <button key={p.label} type="button" className="al-portal-btn">
                  <div style={{ width: 28, height: 28, borderRadius: 8, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", background: p.bg }}>
                    <BuildingIcon color={p.color} />
                  </div>
                  <div style={{ flex: 1 }}>
                    {/* Portal name in the portal's accent colour */}
                    <div style={{ fontSize: 12, fontWeight: 600, color: p.color }}>{p.label}</div>
                    {/* Description in the standard muted text colour */}
                    <div style={{ fontSize: 10, color: "#94a3b8" }}>{p.desc}</div>
                  </div>
                  <span style={{ color: "#94a3b8" }}><ArrowIcon /></span>
                </button>
              ))}
            </div>
          </div>

          <p style={{ textAlign: "center", fontSize: 11, color: "#94a3b8", marginTop: 16 }}>
            © 2026 PropTrack · All rights reserved
          </p>
        </div>
      </div>
    </div>
  );
}