import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";

const G = { fontFamily: "'Playfair Display', Georgia, serif" };
const B = { fontFamily: "'DM Sans', 'Segoe UI', sans-serif" };

const AP_DISTRICTS = [
  "Alluri Sitharama Raju", "Anakapalli", "Anantapur", "Annamayya",
  "Bapatla", "Chittoor", "Dr. B.R. Ambedkar Konaseema", "East Godavari",
  "Eluru", "Guntur", "Kakinada", "Krishna", "Kurnool",
  "Manyam (Parvathipuram)", "NTR District", "Nandyal", "Nellore",
  "Prakasam", "Sri Sathya Sai", "Srikakulam", "Tirupati",
  "Visakhapatnam", "Vizianagaram", "West Godavari", "YSR Kadapa",
];

const roles = [
  {
    label: "Studio Admin", value: "admin", icon: "🧘‍♀️",
    color: "#059669", light: "#ecfdf5", border: "#6ee7b7",
    desc: "Register your yoga studio. Users in your district will discover your classes.",
    locationLabel: "Studio District",
    locationHint: "Users in this district will see your classes",
    features: ["Create Classes", "Set Pricing", "Weather Alerts", "Track Bookings"],
  },
  {
    label: "User", value: "user", icon: "🌿",
    color: "#d97706", light: "#fffbeb", border: "#fcd34d",
    desc: "Register as a member. Find yoga classes available in your district.",
    locationLabel: "Your District",
    locationHint: "We'll show you studios & classes near you",
    features: ["Book Classes", "Yoga Shop", "Weather Alerts", "Class History"],
  },
];

export default function Signup() {
  const navigate = useNavigate();
  const [role, setRole]             = useState("user");
  const [name, setName]             = useState("");
  const [email, setEmail]           = useState("");
  const [phone, setPhone]           = useState("");
  const [district, setDistrict]     = useState("");
  const [password, setPassword]     = useState("");
  const [confirm, setConfirm]       = useState("");
  const [showPw, setShowPw]         = useState(false);
  const [distOpen, setDistOpen]     = useState(false);
  const [distSearch, setDistSearch] = useState("");
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState("");
  const [success, setSuccess]       = useState(false);

  const active   = roles.find(r => r.value === role);
  const filtered = AP_DISTRICTS.filter(d => d.toLowerCase().includes(distSearch.toLowerCase()));
  const strength = !password ? 0 : password.length < 6 ? 1 : password.length < 10 || !/[A-Z]/.test(password) ? 2 : 3;
  const strengthLabel = ["", "Weak", "Good", "Strong"];
  const strengthColor = ["", "#ef4444", "#f59e0b", "#059669"];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!name || !email || !password || !confirm || !district) {
      setError("Please fill in all required fields including district."); return;
    }
    if (password !== confirm) { setError("Passwords do not match."); return; }
    if (password.length < 6)  { setError("Password must be at least 6 characters."); return; }

    setLoading(true);
    try {
      let res;

      if (role === "admin") {
        // ── Studio Admin Register ──
        res = await axios.post("http://localhost:8080/api/auth/admin/register", {
          name,
          email,
          phone,
          password,
          district,
          studioName: name + "'s Studio", 
          status: "ACTIVE",
        });
      } else {
        // ── User Register ──
        res = await axios.post("http://localhost:8080/api/auth/user/register", {
          name,
          email,
          phone,
          password,
          district,
          status: "ACTIVE",
        });
      }

      const data = res.data;

      if (data.success) {
        setSuccess(true);
        setTimeout(() => navigate("/login"), 2200);
      } else {
        setError(data.message || "Registration failed");
      }

    } catch (err) {
      setError(err?.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const inp = (val) => ({
    width: "100%", padding: "13px 16px 13px 44px", borderRadius: 13,
    border: `2px solid ${val ? active.border : "#e7e5e0"}`,
    background: "#fff", fontSize: 14, color: "#1c1917",
    transition: "all 0.2s", fontFamily: "'DM Sans','Segoe UI',sans-serif",
  });

  return (
    <div style={{ ...B, minHeight: "100vh", display: "flex", background: "linear-gradient(145deg,#f0fdf4 0%,#fefcf7 40%,#fffbeb 70%,#ecfdf5 100%)", position: "relative", overflow: "hidden" }}>
        
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,700&family=DM+Sans:wght@400;500;600;700&display=swap');
        @keyframes fadeUp{from{opacity:0;transform:translateY(28px)}to{opacity:1;transform:translateY(0)}}
        @keyframes leafFloat{0%,100%{transform:translateY(0) rotate(-4deg)}50%{transform:translateY(-16px) rotate(4deg)}}
        @keyframes successPop{0%{opacity:0;transform:scale(0.85)}100%{opacity:1;transform:scale(1)}}
        @keyframes dropDown{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:translateY(0)}}
        *{box-sizing:border-box;margin:0;padding:0}
        input:focus{outline:none} input::placeholder{color:#a8a29e}
        .dist-item:hover{background:#f0fdf4 !important;color:#059669 !important}
        ::-webkit-scrollbar{width:4px}
        ::-webkit-scrollbar-thumb{background:#6ee7b7;border-radius:4px}
      `}</style>

      <div style={{ position: "absolute", top: 50, right: "4%", fontSize: 150, opacity: 0.06, animation: "leafFloat 8s ease-in-out infinite", userSelect: "none" }}>🌿</div>
      <div style={{ position: "absolute", bottom: 50, left: "3%", fontSize: 110, opacity: 0.05, animation: "leafFloat 10s ease-in-out infinite 2s", userSelect: "none" }}>🍃</div>

      {/* ── LEFT IMAGE PANEL ── */}
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: 40, animation: "fadeUp 1s cubic-bezier(.22,1,.36,1) 0.1s both" }}>
        <div style={{ width: "100%", maxWidth: 440, borderRadius: 32, overflow: "hidden", position: "relative", boxShadow: "0 32px 80px rgba(5,150,105,0.22)", border: "3px solid rgba(255,255,255,0.90)" }}>
          <img src="https://images.unsplash.com/photo-1545389336-cf090694435e?w=600&h=720&fit=crop" alt="Yoga" style={{ width: "100%", height: 640, objectFit: "cover", display: "block" }} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top,rgba(28,25,23,0.90) 0%,rgba(5,150,105,0.18) 55%,transparent 100%)" }} />
          <div style={{ position: "absolute", bottom: 32, left: 28, right: 28 }}>
            <div style={{ padding: "16px 18px", borderRadius: 16, background: "rgba(255,255,255,0.12)", backdropFilter: "blur(12px)", border: "1.5px solid rgba(255,255,255,0.20)", marginBottom: 16 }}>
              <div style={{ fontSize: 10, letterSpacing: 2, color: "rgba(255,255,255,0.60)", fontWeight: 700, marginBottom: 8, ...B }}>REGISTERING AS</div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ fontSize: 26 }}>{active.icon}</div>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 800, color: "#fff", ...G }}>{active.label}</div>
                  <div style={{ fontSize: 12, color: "rgba(255,255,255,0.65)", lineHeight: 1.5, ...B }}>{active.desc}</div>
                </div>
              </div>
            </div>
            <div style={{ padding: "12px 16px", borderRadius: 14, background: district ? "rgba(163,230,53,0.22)" : "rgba(255,255,255,0.08)", backdropFilter: "blur(8px)", border: `1.5px solid ${district ? "rgba(163,230,53,0.50)" : "rgba(255,255,255,0.15)"}`, marginBottom: 14, display: "flex", alignItems: "center", gap: 10, transition: "all 0.4s" }}>
              <div style={{ fontSize: 20 }}>📍</div>
              <div>
                <div style={{ fontSize: 10, letterSpacing: 1.5, color: "rgba(255,255,255,0.55)", fontWeight: 700, ...B }}>
                  {role === "admin" ? "STUDIO LOCATION" : "YOUR LOCATION"}
                </div>
                <div style={{ fontSize: 14, fontWeight: 700, color: district ? "#a3e635" : "rgba(255,255,255,0.40)", ...G }}>
                  {district || "No district selected yet"}
                </div>
              </div>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
              {active.features.map((f, i) => (
                <div key={i} style={{ padding: "5px 11px", borderRadius: 20, background: "rgba(163,230,53,0.22)", border: "1px solid rgba(163,230,53,0.38)", fontSize: 11, color: "#a3e635", fontWeight: 700, ...B }}>✓ {f}</div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── RIGHT FORM PANEL ── */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", padding: "32px 64px 32px 44px", maxWidth: 540, overflowY: "auto" }}>
        <div style={{ animation: "fadeUp 0.8s cubic-bezier(.22,1,.36,1) both" }}>

          <Link to="/" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none", marginBottom: 36 }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: "linear-gradient(135deg,#a3e635,#059669)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, boxShadow: "0 4px 14px rgba(5,150,105,0.35)" }}>🧘</div>
            <span style={{ fontSize: 19, fontWeight: 900, color: "#059669", ...G }}>Smart<span style={{ color: "#d97706" }}>Yoga</span></span>
          </Link>

          <div style={{ fontSize: 11, letterSpacing: 2.5, color: "#059669", fontWeight: 700, marginBottom: 8, ...B }}>CREATE ACCOUNT</div>
          <h1 style={{ fontSize: 32, fontWeight: 900, color: "#1c1917", lineHeight: 1.1, marginBottom: 6, ...G }}>
            Join <span style={{ color: "#059669", fontStyle: "italic" }}>SmartYoga</span> today
          </h1>
          <p style={{ fontSize: 14, color: "#78716c", marginBottom: 24, ...B }}>
            Already have an account?{" "}
            <Link to="/login" style={{ color: "#059669", fontWeight: 700, textDecoration: "none" }}>Sign in →</Link>
          </p>

          {/* Role Selector */}
          <div style={{ marginBottom: 22 }}>
            <div style={{ fontSize: 11, letterSpacing: 1.5, color: "#a8a29e", fontWeight: 700, marginBottom: 10, ...B }}>REGISTER AS</div>
            <div style={{ display: "flex", gap: 12 }}>
              {roles.map(r => (
                <button key={r.value} onClick={() => { setRole(r.value); setError(""); setDistrict(""); setDistSearch(""); }} style={{
                  flex: 1, padding: "12px", borderRadius: 14,
                  border: `2px solid ${role === r.value ? r.color : "#e7e5e0"}`,
                  background: role === r.value ? r.light : "#fff",
                  cursor: "pointer", transition: "all 0.25s",
                  display: "flex", alignItems: "center", gap: 10,
                  boxShadow: role === r.value ? `0 4px 14px ${r.color}22` : "none",
                }}>
                  <span style={{ fontSize: 22 }}>{r.icon}</span>
                  <div style={{ textAlign: "left" }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: role === r.value ? r.color : "#1c1917", ...B }}>{r.label}</div>
                    <div style={{ fontSize: 10, color: "#a8a29e", ...B }}>{role === r.value ? "Selected ✓" : "Click to select"}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Success State */}
          {success ? (
            <div style={{ padding: "32px", borderRadius: 20, background: "#ecfdf5", border: "2px solid #6ee7b7", textAlign: "center", animation: "successPop 0.5s cubic-bezier(.22,1,.36,1) both" }}>
              <div style={{ fontSize: 56, marginBottom: 14 }}>🎉</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: "#059669", marginBottom: 8, ...G }}>Registration Successful!</div>
              <div style={{ fontSize: 14, color: "#57534e", marginBottom: 6, ...B }}>Welcome to SmartYoga, {name}!</div>
              <div style={{ fontSize: 13, color: "#a8a29e", ...B }}>📍 {district} • Redirecting to login...</div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>

              {/* Name */}
              <div>
                <label style={{ fontSize: 11, fontWeight: 700, color: "#57534e", letterSpacing: 1, marginBottom: 6, display: "block", ...B }}>FULL NAME *</label>
                <div style={{ position: "relative" }}>
                  <span style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", fontSize: 15 }}>👤</span>
                  <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Your full name"
                    style={inp(name)}
                    onFocus={e => e.target.style.borderColor = active.color}
                    onBlur={e => e.target.style.borderColor = name ? active.border : "#e7e5e0"}
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label style={{ fontSize: 11, fontWeight: 700, color: "#57534e", letterSpacing: 1, marginBottom: 6, display: "block", ...B }}>EMAIL ADDRESS *</label>
                <div style={{ position: "relative" }}>
                  <span style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", fontSize: 15 }}>📧</span>
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com"
                    style={inp(email)}
                    onFocus={e => e.target.style.borderColor = active.color}
                    onBlur={e => e.target.style.borderColor = email ? active.border : "#e7e5e0"}
                  />
                </div>
              </div>

              {/* Phone */}
              <div>
                <label style={{ fontSize: 11, fontWeight: 700, color: "#57534e", letterSpacing: 1, marginBottom: 6, display: "block", ...B }}>
                  PHONE NUMBER <span style={{ color: "#a8a29e", fontWeight: 400 }}>(optional)</span>
                </label>
                <div style={{ position: "relative" }}>
                  <span style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", fontSize: 15 }}>📱</span>
                  <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+91 00000 00000"
                    style={inp(phone)}
                    onFocus={e => e.target.style.borderColor = active.color}
                    onBlur={e => e.target.style.borderColor = phone ? active.border : "#e7e5e0"}
                  />
                </div>
              </div>

              {/* District Dropdown */}
              <div>
                <label style={{ fontSize: 11, fontWeight: 700, color: "#57534e", letterSpacing: 1, marginBottom: 6, display: "block", ...B }}>
                  📍 {active.locationLabel.toUpperCase()} — ANDHRA PRADESH *
                </label>
                <div style={{ position: "relative" }}>
                  <div onClick={() => setDistOpen(p => !p)} style={{
                    width: "100%", padding: "13px 44px 13px 44px", borderRadius: 13,
                    border: `2px solid ${district ? active.border : distOpen ? active.color : "#e7e5e0"}`,
                    background: "#fff", fontSize: 14, color: district ? "#1c1917" : "#a8a29e",
                    cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "space-between",
                    transition: "all 0.2s", userSelect: "none",
                  }}>
                    <span style={{ position: "absolute", left: 14, fontSize: 16 }}>📍</span>
                    <span style={{ ...B }}>{district || "Select your district..."}</span>
                    <span style={{ position: "absolute", right: 14, fontSize: 13, transition: "transform 0.25s", transform: distOpen ? "rotate(180deg)" : "none" }}>▼</span>
                  </div>

                  {distOpen && (
                    <div style={{ position: "absolute", top: "calc(100% + 6px)", left: 0, right: 0, zIndex: 200, borderRadius: 16, background: "#fff", border: `2px solid ${active.border}`, boxShadow: `0 16px 48px ${active.color}22`, animation: "dropDown 0.2s ease both", overflow: "hidden" }}>
                      <div style={{ padding: "12px 14px", borderBottom: "1px solid #f5f5f4" }}>
                        <div style={{ position: "relative" }}>
                          <span style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)", fontSize: 14 }}>🔍</span>
                          <input autoFocus type="text" value={distSearch} onChange={e => setDistSearch(e.target.value)} placeholder="Search district..."
                            style={{ width: "100%", padding: "9px 12px 9px 34px", borderRadius: 10, border: "1.5px solid #e7e5e0", fontSize: 13, color: "#1c1917", background: "#fafaf9", fontFamily: "'DM Sans','Segoe UI',sans-serif" }}
                          />
                        </div>
                      </div>
                      <div style={{ maxHeight: 220, overflowY: "auto", padding: "6px" }}>
                        {filtered.length === 0 ? (
                          <div style={{ padding: "16px", textAlign: "center", fontSize: 13, color: "#a8a29e", ...B }}>No district found</div>
                        ) : filtered.map((d, i) => (
                          <div key={i} className="dist-item" onClick={() => { setDistrict(d); setDistOpen(false); setDistSearch(""); }} style={{
                            padding: "11px 14px", borderRadius: 10, fontSize: 13,
                            color: d === district ? active.color : "#44403c",
                            fontWeight: d === district ? 700 : 500, cursor: "pointer",
                            background: d === district ? active.light : "transparent",
                            display: "flex", alignItems: "center", justifyContent: "space-between", ...B,
                          }}>
                            <span>📍 {d}</span>
                            {d === district && <span style={{ fontSize: 12, color: active.color }}>✓</span>}
                          </div>
                        ))}
                      </div>
                      <div style={{ padding: "10px 14px", borderTop: "1px solid #f5f5f4", background: "#fafaf9" }}>
                        <span style={{ fontSize: 11, color: "#a8a29e", fontWeight: 600, ...B }}>🗺️ {active.locationHint}</span>
                      </div>
                    </div>
                  )}
                </div>

                {district && (
                  <div style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 8, padding: "8px 12px", borderRadius: 10, background: active.light, border: `1.5px solid ${active.border}` }}>
                    <span style={{ fontSize: 14 }}>📍</span>
                    <span style={{ fontSize: 13, fontWeight: 700, color: active.color, ...B }}>{district}</span>
                    <span onClick={() => setDistrict("")} style={{ marginLeft: "auto", fontSize: 12, color: "#a8a29e", cursor: "pointer", fontWeight: 600, ...B }}>✕ Change</span>
                  </div>
                )}
              </div>

              {/* Password */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 700, color: "#57534e", letterSpacing: 1, marginBottom: 6, display: "block", ...B }}>PASSWORD *</label>
                  <div style={{ position: "relative" }}>
                    <span style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", fontSize: 14 }}>🔒</span>
                    <input type={showPw ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} placeholder="Min 6 chars"
                      style={{ ...inp(password), paddingRight: 40 }}
                      onFocus={e => e.target.style.borderColor = active.color}
                      onBlur={e => e.target.style.borderColor = password ? active.border : "#e7e5e0"}
                    />
                    <span onClick={() => setShowPw(p => !p)} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", cursor: "pointer", fontSize: 13, userSelect: "none" }}>
                      {showPw ? "🙈" : "👁️"}
                    </span>
                  </div>
                  {password && (
                    <div style={{ marginTop: 5, display: "flex", alignItems: "center", gap: 7 }}>
                      <div style={{ flex: 1, height: 3, borderRadius: 2, background: "#e7e5e0", overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${(strength / 3) * 100}%`, background: strengthColor[strength], borderRadius: 2, transition: "all 0.3s" }} />
                      </div>
                      <span style={{ fontSize: 10, fontWeight: 700, color: strengthColor[strength], ...B }}>{strengthLabel[strength]}</span>
                    </div>
                  )}
                </div>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 700, color: "#57534e", letterSpacing: 1, marginBottom: 6, display: "block", ...B }}>CONFIRM *</label>
                  <div style={{ position: "relative" }}>
                    <span style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", fontSize: 14 }}>✅</span>
                    <input type={showPw ? "text" : "password"} value={confirm} onChange={e => setConfirm(e.target.value)} placeholder="Repeat password"
                      style={{ ...inp(confirm), borderColor: confirm ? (confirm === password ? "#6ee7b7" : "#fca5a5") : "#e7e5e0" }}
                      onFocus={e => e.target.style.borderColor = confirm === password ? "#059669" : "#ef4444"}
                      onBlur={e => e.target.style.borderColor = confirm ? (confirm === password ? "#6ee7b7" : "#fca5a5") : "#e7e5e0"}
                    />
                  </div>
                </div>
              </div>

              {error && (
                <div style={{ padding: "11px 15px", borderRadius: 11, background: "#fef2f2", border: "1.5px solid #fca5a5", fontSize: 13, color: "#ef4444", fontWeight: 600, ...B }}>
                  ⚠️ {error}
                </div>
              )}

              <button type="submit" disabled={loading} style={{
                padding: "14px", borderRadius: 13, border: "none",
                background: loading ? "#e7e5e0" : `linear-gradient(135deg,${active.color},${active.color}bb)`,
                color: loading ? "#a8a29e" : "#fff", fontSize: 14, fontWeight: 700,
                cursor: loading ? "not-allowed" : "pointer",
                boxShadow: loading ? "none" : `0 6px 22px ${active.color}45`,
                transition: "all 0.25s", marginTop: 2, ...B,
              }}
                onMouseEnter={e => { if (!loading) e.currentTarget.style.transform = "translateY(-2px)"; }}
                onMouseLeave={e => { e.currentTarget.style.transform = "none"; }}
              >
                {loading ? "Creating Account..." : `Register as ${active.label} in ${district || "..."} ${active.icon}`}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}