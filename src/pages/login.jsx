
import { useState} from "react";
import { useNavigate } from "react-router-dom";
import { BASE_URL } from "../baseurl";



const DEMO_ACCOUNTS = [
  { role: "Admin", email: "admin@lastinglegacy.com", password: "demo123", color: "#C9A85C" },
  { role: "Partner", email: "partner@lastinglegacy.com", password: "demo123", color: "#10b981" },
  { role: "Staff", email: "staff@lastinglegacy.com", password: "demo123", color: "#3b82f6" },
];

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }
    setLoading(true);
    try {
      const res  = await fetch(`${BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Invalid email or password");
  
      localStorage.setItem("token", data.token);
  localStorage.setItem("user",  JSON.stringify(data.user));
 localStorage.setItem("profile", JSON.stringify(data.profile || {}));
      if (data.user.role === "admin")           navigate("/admin/dashboard");
      else if (data.user.role === "tenant")     navigate("/tenant");
      else if (data.user.role === "contractor") navigate("/contractor");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  const fillDemo = (account) => {
    setEmail(account.email);
    setPassword(account.password);
    setError("");
  };

  return (
    <div
      className="relative min-h-screen flex items-center justify-center px-4 py-10 overflow-hidden"
      style={{ background: "#0a1224", color: "#f1f5f9" }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Playfair+Display:wght@600;700&display=swap');
        .login-root, .login-root * { font-family: 'Outfit', sans-serif; }
        .font-display { font-family: 'Playfair Display', serif; }
        @keyframes float { 0%,100%{transform:translateY(0) rotate(0)} 50%{transform:translateY(-20px) rotate(5deg)} }
        @keyframes float2 { 0%,100%{transform:translateY(0) rotate(0)} 50%{transform:translateY(-14px) rotate(-4deg)} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
        @keyframes pulse-ring { 0%{transform:scale(0.95);opacity:.6} 50%{transform:scale(1.05);opacity:.2} 100%{transform:scale(0.95);opacity:.6} }
        .animate-float { animation: float 6s ease-in-out infinite; }
        .animate-float2 { animation: float2 8s ease-in-out infinite; }
        .animate-fade-up { animation: fadeUp .6s ease forwards; }
        .animate-fade-up-1 { animation: fadeUp .6s .1s ease both; }
        .animate-fade-up-2 { animation: fadeUp .6s .2s ease both; }
        .animate-fade-up-3 { animation: fadeUp .6s .3s ease both; }
        .animate-fade-up-4 { animation: fadeUp .6s .4s ease both; }
        .pulse-ring { animation: pulse-ring 2.5s ease-in-out infinite; }
        .login-root input:-webkit-autofill,
        .login-root input:-webkit-autofill:hover,
        .login-root input:-webkit-autofill:focus {
          -webkit-text-fill-color: #f1f5f9;
          -webkit-box-shadow: 0 0 0px 1000px #131d2e inset;
          transition: background-color 5000s ease-in-out 0s;
        }
      `}</style>

      <div className="login-root w-full max-w-md relative z-10">
        {/* Background */}
        <div className="pointer-events-none absolute -inset-40 -z-10">
          <div
            className="absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)",
              backgroundSize: "40px 40px",
            }}
          />
          <div
            className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full blur-3xl"
            style={{ background: "radial-gradient(circle, rgba(201,168,92,0.25), transparent 70%)" }}
          />
          <div
            className="absolute bottom-0 right-0 w-[400px] h-[400px] rounded-full blur-3xl"
            style={{ background: "radial-gradient(circle, rgba(59,130,246,0.18), transparent 70%)" }}
          />
        </div>

        {/* Floating shapes */}
        <div className="pointer-events-none absolute -top-10 -left-10 w-16 h-16 rounded-2xl animate-float"
          style={{ background: "linear-gradient(135deg, rgba(201,168,92,0.3), rgba(201,168,92,0.05))", border: "1px solid rgba(201,168,92,0.2)" }} />
        <div className="pointer-events-none absolute -bottom-10 -right-6 w-12 h-12 rounded-xl animate-float2"
          style={{ background: "linear-gradient(135deg, rgba(59,130,246,0.25), rgba(59,130,246,0.05))", border: "1px solid rgba(59,130,246,0.2)" }} />

        {/* Logo */}
        <div className="flex flex-col items-center mb-8 animate-fade-up">
          <div className="relative w-20 h-20 mb-4">
            <div className="absolute inset-0 rounded-2xl pulse-ring" style={{ background: "rgba(201,168,92,0.35)" }} />
            <div
              className="relative w-20 h-20 rounded-2xl flex items-center justify-center"
              style={{
                background: "linear-gradient(135deg, #C9A85C, #8a7740)",
                boxShadow: "0 10px 40px rgba(201,168,92,0.45)",
              }}
            >
              <svg width="36" height="36" viewBox="0 0 64 64" fill="none">
                <circle cx="32" cy="32" r="28" stroke="#fff" strokeWidth="2" />
                <path d="M26 30v-3a6 6 0 1 1 12 0v3" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
                <rect x="23" y="30" width="18" height="14" rx="2" stroke="#fff" strokeWidth="2.2" />
                <circle cx="32" cy="37" r="1.8" fill="#fff" />
              </svg>
            </div>
          </div>
          <h1 className="font-display text-3xl font-bold text-white">Total Property Management</h1>
          <p className="text-sm tracking-[0.3em] uppercase mt-1" style={{ color: "#C9A85C" }}>
            Cleaners
          </p>
        </div>

        {/* Card */}
        <div
          className="rounded-3xl p-7 sm:p-9 animate-fade-up-1"
          style={{
            background: "rgba(19,29,46,0.85)",
            border: "1px solid rgba(255,255,255,0.08)",
            backdropFilter: "blur(20px)",
            boxShadow: "0 25px 60px -15px rgba(0,0,0,0.6)",
          }}
        >
          <h2 className="text-xl font-semibold text-white">Welcome back</h2>
          <p className="text-sm text-slate-400 mt-1 mb-6">Sign in to your partner account to continue</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div className="animate-fade-up-2">
              <label className="block text-xs font-medium text-slate-300 mb-2 uppercase tracking-wider">
                Email Address
              </label>
              <div className="relative">
                <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="M3 7l9 6 9-6" />
                </svg>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl text-sm text-slate-100 placeholder-slate-500 outline-none transition-all duration-200"
                  style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)" }}
                  onFocus={(e) => (e.target.style.borderColor = "rgba(201,168,92,0.6)")}
                  onBlur={(e) => (e.target.style.borderColor = "rgba(255,255,255,0.1)")}
                />
              </div>
            </div>

            {/* Password */}
            <div className="animate-fade-up-3">
              <div className="flex items-center justify-between mb-2">
               
                <a href="/reset"  className="text-xs hover:underline" style={{ color: "#C9A85C" }}>
                  Forgot password?
                </a>
                <a href="/register"  className="text-xs hover:underline" style={{ color: "#C9A85C" }}>
                  Don't have an account?
                </a>
              </div>
              <div className="relative">
                <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="4" y="11" width="16" height="10" rx="2" />
                  <path d="M8 11V7a4 4 0 1 1 8 0v4" />
                </svg>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="w-full pl-10 pr-12 py-3 rounded-xl text-sm text-slate-100 placeholder-slate-500 outline-none transition-all duration-200"
                  style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)" }}
                  onFocus={(e) => (e.target.style.borderColor = "rgba(201,168,92,0.6)")}
                  onBlur={(e) => (e.target.style.borderColor = "rgba(255,255,255,0.1)")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                >
                  {showPassword ? (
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
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 px-3 py-2 rounded-lg text-sm" style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#fca5a5" }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mt-0.5 shrink-0">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <circle cx="12" cy="16" r="0.5" fill="currentColor" />
                </svg>
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl font-semibold text-white flex items-center justify-center gap-2 transition-all duration-200 animate-fade-up-4 disabled:opacity-70"
              style={{
                background: "linear-gradient(135deg, #C9A85C, #b8964a)",
                boxShadow: "0 0 30px rgba(201,168,92,0.35)",
              }}
              onMouseEnter={(e) => !loading && (e.currentTarget.style.boxShadow = "0 0 40px rgba(201,168,92,0.55)")}
              onMouseLeave={(e) => (e.currentTarget.style.boxShadow = "0 0 30px rgba(201,168,92,0.35)")}
            >
              {loading ? (
                <>
                  <svg className="animate-spin" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                  </svg>
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="12 5 19 12 12 19" />
                  </svg>
                </>
              )}
            </button>
          </form>

        
        </div>

        <p className="mt-6 text-center text-xs text-slate-500 animate-fade-up-4">
          © {new Date().getFullYear()} Total Property Management · Partner Portal
        </p>
      </div>
    </div>
  );
}

export default LoginPage