import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BASE_URL } from "../baseurl";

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
      const res = await fetch(`${BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Invalid email or password");

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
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

  return (
    <div
      className="relative min-h-screen flex items-center justify-center px-4 py-10 overflow-hidden"
      style={{ background: "#ffffff", color: "#1a2236" }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Playfair+Display:wght@600;700&display=swap');
        .login-root, .login-root * { font-family: 'Outfit', sans-serif; }
        .font-display { font-family: 'Playfair Display', serif; }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulse-ring {
          0%   { transform: scale(0.95); opacity: .5; }
          50%  { transform: scale(1.05); opacity: .15; }
          100% { transform: scale(0.95); opacity: .5; }
        }

        .animate-fade-up   { animation: fadeUp .5s ease forwards; }
        .animate-fade-up-1 { animation: fadeUp .5s .08s ease both; }
        .animate-fade-up-2 { animation: fadeUp .5s .16s ease both; }
        .animate-fade-up-3 { animation: fadeUp .5s .24s ease both; }
        .animate-fade-up-4 { animation: fadeUp .5s .32s ease both; }
        .pulse-ring { animation: pulse-ring 2.5s ease-in-out infinite; }

        .login-root input:-webkit-autofill,
        .login-root input:-webkit-autofill:hover,
        .login-root input:-webkit-autofill:focus {
          -webkit-text-fill-color: #1a2236;
          -webkit-box-shadow: 0 0 0px 1000px #f8f9fb inset;
          transition: background-color 5000s ease-in-out 0s;
        }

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
        }
        .login-input::placeholder { color: #94a3b8; }
        .login-input:focus {
          border-color: #4a90d9;
          box-shadow: 0 0 0 3px rgba(74,144,217,0.12);
          background: #fff;
        }
        .login-input-pr { padding-right: 44px; }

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
        .login-btn:hover:not(:disabled) {
          background: #22497f;
          box-shadow: 0 4px 16px rgba(26,58,107,0.22);
        }
        .login-btn:disabled { opacity: .65; cursor: not-allowed; }

        @keyframes spin { to { transform: rotate(360deg); } }
        .animate-spin { animation: spin .8s linear infinite; }
      `}</style>

      <div className="login-root w-full max-w-sm relative z-10">

        {/* Subtle background accent */}
        <div className="pointer-events-none absolute -inset-40 -z-10">
          <div
            className="absolute top-0 left-1/2 -translate-x-1/2 w-[480px] h-[320px] rounded-full"
            style={{
              background: "radial-gradient(ellipse, rgba(74,144,217,0.07), transparent 70%)",
              filter: "blur(40px)",
            }}
          />
        </div>

        {/* Logo */}
        <div className="flex flex-col items-center mb-8 animate-fade-up">
          <div className="relative w-16 h-16 mb-4">
            <div
              className="absolute inset-0 rounded-2xl pulse-ring"
              style={{ background: "rgba(26,58,107,0.15)" }}
            />
            <div
              className="relative w-16 h-16 rounded-2xl flex items-center justify-center"
              style={{
                background: "linear-gradient(135deg, #1a3a6b, #2d5a9e)",
                boxShadow: "0 8px 24px rgba(26,58,107,0.28)",
              }}
            >
              <svg width="30" height="30" viewBox="0 0 64 64" fill="none">
                <circle cx="32" cy="32" r="28" stroke="#fff" strokeWidth="2" />
                <path d="M26 30v-3a6 6 0 1 1 12 0v3" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
                <rect x="23" y="30" width="18" height="14" rx="2" stroke="#fff" strokeWidth="2.2" />
                <circle cx="32" cy="37" r="1.8" fill="#fff" />
              </svg>
            </div>
          </div>
          <h1
            className="font-display text-2xl font-bold"
            style={{ color: "#1a2236", letterSpacing: "-0.01em" }}
          >
            Total Property Management
          </h1>
          <p
            className="text-xs tracking-[0.25em] uppercase mt-1"
            style={{ color: "#4a90d9" }}
          >
            Partner Portal
          </p>
        </div>

        {/* Card */}
        <div
          className="rounded-2xl animate-fade-up-1"
          style={{
            background: "#ffffff",
            border: "1.5px solid #e2e8f0",
            boxShadow: "0 4px 32px rgba(26,58,107,0.08), 0 1px 4px rgba(0,0,0,0.04)",
            padding: "32px 28px",
          }}
        >
          <h2 className="text-lg font-semibold mb-1" style={{ color: "#1a2236" }}>
            Welcome back
          </h2>
          <p className="text-sm mb-6" style={{ color: "#64748b" }}>
            Sign in to your account to continue
          </p>

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

            {/* Email */}
            <div className="animate-fade-up-2">
              <label
                className="block text-xs font-medium mb-1.5 uppercase tracking-wider"
                style={{ color: "#475569" }}
              >
                Email Address
              </label>
              <div className="relative">
                <svg
                  style={{ position: "absolute", left: "13px", top: "50%", transform: "translateY(-50%)", color: "#94a3b8" }}
                  width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                >
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="M3 7l9 6 9-6" />
                </svg>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="you@example.com"
                  className="login-input"
                />
              </div>
            </div>

            {/* Password */}
            <div className="animate-fade-up-3">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                <label
                  className="block text-xs font-medium uppercase tracking-wider"
                  style={{ color: "#475569" }}
                >
                  Password
                </label>
                <div style={{ display: "flex", gap: "12px" }}>
                  <a href="/reset" className="text-xs hover:underline" style={{ color: "#4a90d9" }}>
                    Forgot password?
                  </a>
                  <a href="/register" className="text-xs hover:underline" style={{ color: "#4a90d9" }}>
                    Register
                  </a>
                </div>
              </div>
              <div className="relative">
                <svg
                  style={{ position: "absolute", left: "13px", top: "50%", transform: "translateY(-50%)", color: "#94a3b8" }}
                  width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                >
                  <rect x="4" y="11" width="16" height="10" rx="2" />
                  <path d="M8 11V7a4 4 0 1 1 8 0v4" />
                </svg>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="login-input login-input-pr"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)",
                    background: "none", border: "none", cursor: "pointer", color: "#94a3b8", padding: 0,
                    display: "flex", alignItems: "center",
                  }}
                >
                  {showPassword ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a19.7 19.7 0 0 1 5.16-6.06" />
                      <path d="M22.54 12.88A19.5 19.5 0 0 0 23 12s-4-8-11-8a10.9 10.9 0 0 0-3.06.44" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div
                style={{
                  display: "flex", alignItems: "flex-start", gap: "8px",
                  padding: "10px 12px", borderRadius: "8px",
                  background: "rgba(220,38,38,0.06)", border: "1.5px solid rgba(220,38,38,0.2)",
                  color: "#dc2626", fontSize: "13px",
                }}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ marginTop: "1px", flexShrink: 0 }}>
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <circle cx="12" cy="16" r="0.5" fill="currentColor" />
                </svg>
                <span>{error}</span>
              </div>
            )}

            {/* Submit */}
            <button type="submit" disabled={loading} className="login-btn animate-fade-up-4">
              {loading ? (
                <>
                  <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                  </svg>
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="12 5 19 12 12 19" />
                  </svg>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Footer */}
        <p className="mt-5 text-center text-xs animate-fade-up-4" style={{ color: "#94a3b8" }}>
          © {new Date().getFullYear()} Total Property Management · Partner Portal
        </p>
      </div>
    </div>
  );
}

export default LoginPage;