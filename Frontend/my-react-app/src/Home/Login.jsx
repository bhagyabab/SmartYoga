import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";

const G   = { fontFamily: "'Playfair Display', Georgia, serif" };
const B   = { fontFamily: "'DM Sans', 'Segoe UI', sans-serif" };
const API = "http://localhost:8080";

const ROLES = [
  { label: "Super Admin", value: "superadmin", icon: "🛡️", color: "#7c3aed", light: "#f5f3ff", border: "#c4b5fd" },
  { label: "Studio Admin", value: "admin",     icon: "🧘‍♀️", color: "#059669", light: "#ecfdf5", border: "#6ee7b7" },
  { label: "User",         value: "user",      icon: "🌿", color: "#d97706", light: "#fffbeb", border: "#fcd34d" },
];

function Login() {
  const navigate = useNavigate();
  const [role,     setRole]     = useState("user");
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [showPw,   setShowPw]   = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState("");

  const active = ROLES.find(r => r.value === role);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password.trim()) {
      setError("Please fill in all fields.");
      return;
    }
    setLoading(true);

    try {
      if (role === "superadmin") {
        // POST /api/auth/superadmin/login
        // Returns: { success, role:"SUPER_ADMIN", email, name, message }
        const res = await axios.post(`${API}/api/auth/superadmin/login`, { email, password });
        const d   = res.data;
        if (!d.success) { setError(d.message || "Invalid credentials"); return; }

        // SuperAdminLayout reads: role, name
        sessionStorage.setItem("role",  "SUPER_ADMIN");
        sessionStorage.setItem("name",  d.name  || "Super Admin");
        sessionStorage.setItem("email", d.email || email);
        navigate("/superadmin/dashboard");

      } else if (role === "admin") {
        // POST /api/auth/admin/login
        // Returns: { success, role:"STUDIO_ADMIN", id, name, email, district, studioName, message }
        const res = await axios.post(`${API}/api/auth/admin/login`, { email, password });
        const d   = res.data;
        if (!d.success) { setError(d.message || "Invalid credentials"); return; }

        // StudioAdminLayout reads: role, name, district
        // MyClasses/StudioBookings/WeatherReport/StudioNotifications/StudioProfile read: id, name, district, email, studioName
        sessionStorage.setItem("role",       "STUDIO_ADMIN");
        sessionStorage.setItem("id",         String(d.id));
        sessionStorage.setItem("name",       d.name       || "");
        sessionStorage.setItem("email",      d.email      || "");
        sessionStorage.setItem("district",   d.district   || "");
        sessionStorage.setItem("studioName", d.studioName || "");
        navigate("/admin/dashboard");

      } else {
        // POST /api/auth/user/login
        // Returns: { success, role:"USER", id, name, email, district, message }
        const res = await axios.post(`${API}/api/auth/user/login`, { email, password });
        const d   = res.data;
        if (!d.success) { setError(d.message || "Invalid credentials"); return; }

        sessionStorage.setItem("role",     "USER");
        sessionStorage.setItem("id",       String(d.id));
        sessionStorage.setItem("name",     d.name     || "");
        sessionStorage.setItem("email",    d.email    || "");
        sessionStorage.setItem("district", d.district || "");
        navigate("/user/dashboard");
      }

    } catch (err) {
      const msg    = err?.response?.data?.message;
      const status = err?.response?.status;
      if      (status === 401) setError(msg || "Incorrect password.");
      else if (status === 404) setError("Email not found. Please register first.");
      else if (status === 403) setError(msg || "Account suspended. Contact super admin.");
      else                     setError("Cannot connect to server. Make sure Spring Boot is running on port 8080.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ ...B, minHeight: "100vh", display: "flex", background: "linear-gradient(145deg,#f0fdf4 0%,#fefcf7 40%,#fffbeb 70%,#ecfdf5 100%)", position: "relative", overflow: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,700&family=DM+Sans:wght@400;500;600;700&display=swap');
        @keyframes fadeUp    { from{opacity:0;transform:translateY(28px)} to{opacity:1;transform:translateY(0)} }
        @keyframes leafFloat { 0%,100%{transform:translateY(0) rotate(-4deg)} 50%{transform:translateY(-16px) rotate(4deg)} }
        @keyframes pulse     { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.3;transform:scale(0.7)} }
        *{ box-sizing:border-box; margin:0; padding:0 }
        input:focus{ outline:none } input::placeholder{ color:#a8a29e }
      `}</style>

      <div style={{ position: "absolute", top: 60,   left: "4%",  fontSize: 160, opacity: 0.06, animation: "leafFloat 8s ease-in-out infinite",    userSelect: "none" }}>🌿</div>
      <div style={{ position: "absolute", bottom: 40, right: "4%", fontSize: 120, opacity: 0.05, animation: "leafFloat 10s ease-in-out infinite 2s", userSelect: "none" }}>🍃</div>

      {/* ── LEFT: FORM ── */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", padding: "60px 72px", maxWidth: 520 }}>
        <div style={{ animation: "fadeUp 0.8s cubic-bezier(.22,1,.36,1) both" }}>

          {/* Logo */}
          <Link to="/" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none", marginBottom: 48 }}>
            <div style={{ width: 42, height: 42, borderRadius: 13, background: "linear-gradient(135deg,#a3e635,#059669)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, boxShadow: "0 4px 16px rgba(5,150,105,0.35)" }}>🧘</div>
            <span style={{ fontSize: 20, fontWeight: 900, color: "#059669", ...G }}>Smart<span style={{ color: "#d97706" }}>Yoga</span></span>
          </Link>

          <div style={{ fontSize: 11, letterSpacing: 2.5, color: "#059669", fontWeight: 700, marginBottom: 10, ...B }}>WELCOME BACK</div>
          <h1 style={{ fontSize: 36, fontWeight: 900, color: "#1c1917", lineHeight: 1.1, marginBottom: 8, ...G }}>
            Sign in to your<br />
            <span style={{ color: active.color, fontStyle: "italic" }}>account</span>
          </h1>
          <p style={{ fontSize: 14, color: "#78716c", marginBottom: 32, ...B }}>
            Don't have an account?{" "}
            <Link to="/signup" style={{ color: "#059669", fontWeight: 700, textDecoration: "none" }}>Register here →</Link>
          </p>

          {/* Role Selector */}
          <div style={{ marginBottom: 26 }}>
            <div style={{ fontSize: 11, letterSpacing: 1.5, color: "#a8a29e", fontWeight: 700, marginBottom: 10, ...B }}>LOGIN AS</div>
            <div style={{ display: "flex", gap: 10 }}>
              {ROLES.map(r => (
                <button key={r.value} type="button" onClick={() => { setRole(r.value); setError(""); }} style={{
                  flex: 1, padding: "11px 6px", borderRadius: 14,
                  border: `2px solid ${role === r.value ? r.color : "#e7e5e0"}`,
                  background: role === r.value ? r.light : "#fff",
                  cursor: "pointer", transition: "all 0.25s",
                  display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
                  boxShadow: role === r.value ? `0 4px 14px ${r.color}22` : "none",
                }}>
                  <span style={{ fontSize: 20 }}>{r.icon}</span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: role === r.value ? r.color : "#78716c", ...B }}>{r.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Super Admin hint */}
          {role === "superadmin" && (
            <div style={{ padding: "10px 14px", borderRadius: 11, background: "#f5f3ff", border: "2px solid #c4b5fd", fontSize: 12, color: "#7c3aed", fontWeight: 600, marginBottom: 16, ...B }}>
              🛡️ Default credentials: <strong>superadmin@example.com</strong> / <strong>superadmin@123</strong>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>

            {/* Email */}
            <div>
              <label style={{ fontSize: 11, fontWeight: 700, color: "#57534e", letterSpacing: 1, marginBottom: 7, display: "block", ...B }}>EMAIL ADDRESS</label>
              <div style={{ position: "relative" }}>
                <span style={{ position: "absolute", left: 15, top: "50%", transform: "translateY(-50%)", fontSize: 15 }}>📧</span>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email"
                  style={{ width: "100%", padding: "13px 16px 13px 44px", borderRadius: 13, border: `2px solid ${email ? active.border : "#e7e5e0"}`, background: "#fff", fontSize: 14, color: "#1c1917", transition: "all 0.2s", ...B }}
                  onFocus={e => e.target.style.borderColor = active.color}
                  onBlur={e  => e.target.style.borderColor = email ? active.border : "#e7e5e0"}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label style={{ fontSize: 11, fontWeight: 700, color: "#57534e", letterSpacing: 1, marginBottom: 7, display: "block", ...B }}>PASSWORD</label>
              <div style={{ position: "relative" }}>
                <span style={{ position: "absolute", left: 15, top: "50%", transform: "translateY(-50%)", fontSize: 15 }}>🔒</span>
                <input type={showPw ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter your password" autoComplete="current-password"
                  style={{ width: "100%", padding: "13px 44px 13px 44px", borderRadius: 13, border: `2px solid ${password ? active.border : "#e7e5e0"}`, background: "#fff", fontSize: 14, color: "#1c1917", transition: "all 0.2s", ...B }}
                  onFocus={e => e.target.style.borderColor = active.color}
                  onBlur={e  => e.target.style.borderColor = password ? active.border : "#e7e5e0"}
                />
                <span onClick={() => setShowPw(p => !p)} style={{ position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)", cursor: "pointer", fontSize: 15, userSelect: "none" }}>
                  {showPw ? "🙈" : "👁️"}
                </span>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div style={{ padding: "11px 15px", borderRadius: 11, background: "#fef2f2", border: "1.5px solid #fca5a5", fontSize: 13, color: "#ef4444", fontWeight: 600, ...B }}>
                ⚠️ {error}
              </div>
            )}

            {/* Submit */}
            <button type="submit" disabled={loading} style={{
              padding: "14px", borderRadius: 13, border: "none",
              background: loading ? "#e7e5e0" : `linear-gradient(135deg,${active.color},${active.color}cc)`,
              color: loading ? "#a8a29e" : "#fff", fontSize: 14, fontWeight: 700,
              cursor: loading ? "not-allowed" : "pointer",
              boxShadow: loading ? "none" : `0 6px 20px ${active.color}45`,
              transition: "all 0.25s", ...B,
            }}
              onMouseEnter={e => { if (!loading) e.currentTarget.style.transform = "translateY(-2px)"; }}
              onMouseLeave={e => { e.currentTarget.style.transform = "none"; }}
            >
              {loading ? "Signing in..." : `Sign In as ${active.label} ${active.icon}`}
            </button>
          </form>
        </div>
      </div>

      {/* ── RIGHT: IMAGE ── */}
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: 40, animation: "fadeUp 1s cubic-bezier(.22,1,.36,1) 0.15s both" }}>
        <div style={{ width: "100%", maxWidth: 480, borderRadius: 32, overflow: "hidden", position: "relative", boxShadow: "0 32px 80px rgba(5,150,105,0.22)", border: "3px solid rgba(255,255,255,0.90)" }}>
          <img src="https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?w=600&h=700&fit=crop" alt="Yoga" style={{ width: "100%", height: 560, objectFit: "cover", display: "block" }} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top,rgba(5,150,105,0.88) 0%,rgba(5,150,105,0.10) 55%,transparent 100%)" }} />
          <div style={{ position: "absolute", bottom: 36, left: 36, right: 36 }}>
            <div style={{ fontSize: 24, fontWeight: 900, color: "#fff", marginBottom: 10, lineHeight: 1.3, ...G }}>
              "Yoga is the journey of the self, through the self, to the self."
            </div>
            <div style={{ fontSize: 13, color: "rgba(255,255,255,0.70)", fontWeight: 600, marginBottom: 18, ...B }}>— The Bhagavad Gita</div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 14px", borderRadius: 12, background: "rgba(255,255,255,0.12)", backdropFilter: "blur(10px)", border: "1px solid rgba(255,255,255,0.20)" }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#a3e635", animation: "pulse 2s infinite" }} />
              <span style={{ fontSize: 12, color: "#fff", fontWeight: 600, ...B }}>🗺️ Serving all Andhra Pradesh districts</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;