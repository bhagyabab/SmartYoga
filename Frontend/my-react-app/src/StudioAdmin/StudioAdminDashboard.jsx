import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const OWM_API_KEY = "60a258a4b1850033bb857653fcdd5912";

const G = { fontFamily: "'Cormorant Garamond', Georgia, serif" };
const B = { fontFamily: "'Plus Jakarta Sans', 'Segoe UI', sans-serif" };

const QUICK_LINKS = [
  { icon: "🧘", label: "Create Class",   desc: "Add a new yoga class",           path: "/admin/classes",       color: "#059669", light: "#ecfdf5", border: "#6ee7b7" },
  { icon: "📋", label: "View Bookings",  desc: "See who booked your classes",    path: "/admin/bookings",      color: "#d97706", light: "#fffbeb", border: "#fcd34d" },
  { icon: "🌦️", label: "Weather Report", desc: "Send weather alert to district", path: "/admin/weather",       color: "#0ea5e9", light: "#e0f2fe", border: "#7dd3fc" },
  { icon: "🔔", label: "Notifications",  desc: "View booking & class alerts",    path: "/admin/notifications", color: "#7c3aed", light: "#f5f3ff", border: "#c4b5fd" },
  { icon: "👤", label: "My Profile",     desc: "Update studio info",             path: "/admin/profile",       color: "#ef4444", light: "#fef2f2", border: "#fca5a5" },
  { icon: "📊", label: "My Classes",     desc: "Manage all yoga classes",        path: "/admin/classes",       color: "#059669", light: "#ecfdf5", border: "#6ee7b7" },
];

const STATUS_STYLE = {
  CONFIRMED:  { bg: "#ecfdf5", color: "#059669", border: "#6ee7b7" },
  CANCELLED:  { bg: "#fef2f2", color: "#ef4444", border: "#fca5a5" },
  WAITLISTED: { bg: "#fffbeb", color: "#d97706", border: "#fcd34d" },
  ATTENDED:   { bg: "#e0f2fe", color: "#0ea5e9", border: "#7dd3fc" },
};

function getWeatherTheme(code, isDay) {
  if (!code) return { emoji: "🌤️", grad: ["#4ade80","#059669"] };
  if (code >= 200 && code < 300) return { emoji: "⛈️",  grad: ["#374151","#1f2937"] };
  if (code >= 300 && code < 400) return { emoji: "🌦️",  grad: ["#3b82f6","#1d4ed8"] };
  if (code >= 500 && code < 600) return { emoji: "🌧️",  grad: ["#1e3a5f","#2563eb"] };
  if (code >= 600 && code < 700) return { emoji: "❄️",  grad: ["#bae6fd","#7dd3fc"] };
  if (code >= 700 && code < 800) return { emoji: "🌫️",  grad: ["#6b7280","#374151"] };
  if (code === 800)               return isDay
    ? { emoji: "☀️",  grad: ["#f59e0b","#d97706"] }
    : { emoji: "🌙",  grad: ["#1e1b4b","#312e81"] };
  if (code <= 802)                return { emoji: "⛅",  grad: ["#60a5fa","#3b82f6"] };
  return                                 { emoji: "🌤️",  grad: ["#4ade80","#059669"] };
}

function windDir(deg) {
  return ["N","NE","E","SE","S","SW","W","NW"][Math.round(deg / 45) % 8];
}

// ── Inline weather panel that renders INSIDE the hero ──
function WeatherInline({ navigate }) {
  const [wx,       setWx]       = useState(null);
  const [forecast, setForecast] = useState([]);
  const [status,   setStatus]   = useState("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [city,     setCity]     = useState("");
  const [now,      setNow]      = useState(new Date());
  const timerRef = useRef(null);

  useEffect(() => {
    timerRef.current = setInterval(() => setNow(new Date()), 1000);
    fetchWeather();
    return () => clearInterval(timerRef.current);
  }, []);

  const fetchWeather = () => {
    setStatus("loading");
    if (!navigator.geolocation) { setStatus("error"); setErrorMsg("Geolocation not supported."); return; }
    navigator.geolocation.getCurrentPosition(
      async ({ coords: { latitude: lat, longitude: lon } }) => {
        try {
          const [curRes, frcRes] = await Promise.all([
            axios.get(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${OWM_API_KEY}&units=metric`),
            axios.get(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${OWM_API_KEY}&units=metric&cnt=40`),
          ]);
          setWx(curRes.data);
          setCity(curRes.data.name + (curRes.data.sys?.country ? `, ${curRes.data.sys.country}` : ""));
          const daily = {};
          frcRes.data.list.forEach(item => {
            const d = new Date(item.dt * 1000).toLocaleDateString("en-IN", { weekday: "short", day: "numeric" });
            if (!daily[d]) daily[d] = { temps: [], code: item.weather[0].id };
            daily[d].temps.push(item.main.temp);
          });
          setForecast(Object.entries(daily).slice(0, 5).map(([day, v]) => ({
            day,
            high: Math.round(Math.max(...v.temps)),
            low:  Math.round(Math.min(...v.temps)),
            theme: getWeatherTheme(v.code, true),
          })));
          setStatus("success");
        } catch (err) {
          setStatus("error");
          setErrorMsg(err.response?.status === 401 ? "Invalid API key." : "Failed to fetch weather.");
        }
      },
      (err) => { setStatus(err.code === 1 ? "denied" : "error"); setErrorMsg("Could not get location."); },
      { timeout: 10000 }
    );
  };

  const isDay  = wx ? (now.getTime() / 1000 > wx.sys.sunrise && now.getTime() / 1000 < wx.sys.sunset) : true;
  const theme  = wx ? getWeatherTheme(wx.weather[0].id, isDay) : { emoji: "🌤️", grad: ["#4ade80","#059669"] };
  const sunrise = wx ? new Date(wx.sys.sunrise * 1000).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : null;
  const sunset  = wx ? new Date(wx.sys.sunset  * 1000).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : null;

  // ── Loading ──
  if (status === "loading" || status === "idle") return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, height: "100%", minHeight: 220 }}>
      <style>{`@keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}`}</style>
      <div style={{ fontSize: 36, animation: "spin 2s linear infinite" }}>🌀</div>
      <div style={{ fontSize: 12, color: "rgba(255,255,255,0.80)", fontWeight: 600, ...B }}>Detecting location…</div>
      <div style={{ fontSize: 10, color: "rgba(255,255,255,0.45)", ...B }}>Allow location access in browser</div>
    </div>
  );

  // ── Denied ──
  if (status === "denied") return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, height: "100%", minHeight: 220, textAlign: "center" }}>
      <div style={{ fontSize: 36 }}>📍</div>
      <div style={{ fontSize: 13, fontWeight: 700, color: "#fff", ...B }}>Location Denied</div>
      <div style={{ fontSize: 11, color: "rgba(255,255,255,0.55)", lineHeight: 1.6, ...B }}>Enable location in browser settings</div>
      <button onClick={fetchWeather} style={{ marginTop: 4, padding: "7px 18px", borderRadius: 10, border: "1.5px solid rgba(255,255,255,0.40)", background: "rgba(255,255,255,0.15)", color: "#fff", fontSize: 11, fontWeight: 700, cursor: "pointer", ...B }}>Try Again</button>
    </div>
  );

  // ── Error ──
  if (status === "error") return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, height: "100%", minHeight: 220, textAlign: "center" }}>
      <div style={{ fontSize: 32 }}>⚠️</div>
      <div style={{ fontSize: 12, fontWeight: 700, color: "#fff", ...B }}>Weather Unavailable</div>
      <div style={{ fontSize: 10, color: "rgba(255,255,255,0.55)", lineHeight: 1.6, maxWidth: 200, ...B }}>{errorMsg}</div>
      <button onClick={fetchWeather} style={{ marginTop: 4, padding: "7px 18px", borderRadius: 10, border: "1.5px solid rgba(255,255,255,0.40)", background: "rgba(255,255,255,0.15)", color: "#fff", fontSize: 11, fontWeight: 700, cursor: "pointer", ...B }}>Retry</button>
    </div>
  );

  // ── Success: compact inline panel ──
  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", gap: 13 }}>
      <style>{`@keyframes sunPulse{0%,100%{transform:scale(1) rotate(0deg)}50%{transform:scale(1.1) rotate(5deg)}}`}</style>

      {/* City + live clock */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 800, color: "rgba(255,255,255,0.92)", ...B }}>📍 {city}</div>
          <div style={{ fontSize: 10, color: "rgba(255,255,255,0.50)", marginTop: 2, ...B }}>
            {now.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "short" })}
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 17, fontWeight: 800, color: "#fff", letterSpacing: 0.5, ...B, fontVariantNumeric: "tabular-nums" }}>
            {now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
          </div>
          <div style={{ fontSize: 9, color: "rgba(255,255,255,0.45)", marginTop: 2, ...B }}>{isDay ? "🌞 Daytime" : "🌙 Nighttime"}</div>
        </div>
      </div>

      {/* Big temp row */}
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ fontSize: 58, lineHeight: 1, animation: "sunPulse 5s ease-in-out infinite", filter: "drop-shadow(0 3px 10px rgba(0,0,0,0.30))" }}>{theme.emoji}</div>
        <div>
          <div style={{ fontSize: 46, fontWeight: 800, color: "#fff", lineHeight: 1, ...B, letterSpacing: -2, textShadow: "0 2px 16px rgba(0,0,0,0.30)" }}>
            {Math.round(wx.main.temp)}°<span style={{ fontSize: 18, fontWeight: 500, opacity: 0.65 }}>C</span>
          </div>
          <div style={{ fontSize: 12, color: "rgba(255,255,255,0.82)", marginTop: 4, textTransform: "capitalize", fontWeight: 600, ...B }}>
            {wx.weather[0].description}
          </div>
          <div style={{ fontSize: 10, color: "rgba(255,255,255,0.50)", marginTop: 2, ...B }}>
            Feels {Math.round(wx.main.feels_like)}° · ↑{Math.round(wx.main.temp_max)}° ↓{Math.round(wx.main.temp_min)}°
          </div>
        </div>
      </div>

      {/* 4 stat pills */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 7 }}>
        {[
          { icon: "💧", label: "Humidity",  value: `${wx.main.humidity}%` },
          { icon: "💨", label: "Wind",       value: `${Math.round(wx.wind.speed * 3.6)} km/h ${windDir(wx.wind.deg)}` },
          { icon: "🌅", label: "Sunrise",    value: sunrise },
          { icon: "🌆", label: "Sunset",     value: sunset  },
        ].map((s, i) => (
          <div key={i} style={{ padding: "7px 11px", borderRadius: 11, background: "rgba(255,255,255,0.13)", backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,0.18)", display: "flex", alignItems: "center", gap: 7 }}>
            <span style={{ fontSize: 14 }}>{s.icon}</span>
            <div>
              <div style={{ fontSize: 11, fontWeight: 800, color: "#fff", ...B }}>{s.value}</div>
              <div style={{ fontSize: 8, color: "rgba(255,255,255,0.45)", fontWeight: 600, letterSpacing: 0.4, ...B }}>{s.label.toUpperCase()}</div>
            </div>
          </div>
        ))}
      </div>

      {/* 5-day mini forecast */}
      {forecast.length > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 5 }}>
          {forecast.map((d, i) => (
            <div key={i} style={{ padding: "7px 4px", borderRadius: 11, background: "rgba(255,255,255,0.10)", border: "1px solid rgba(255,255,255,0.13)", textAlign: "center" }}>
              <div style={{ fontSize: 7, fontWeight: 700, color: "rgba(255,255,255,0.50)", marginBottom: 3, letterSpacing: 0.3, ...B }}>{d.day}</div>
              <div style={{ fontSize: 18, marginBottom: 2 }}>{d.theme.emoji}</div>
              <div style={{ fontSize: 10, fontWeight: 800, color: "#fff", ...B }}>{d.high}°</div>
              <div style={{ fontSize: 8, color: "rgba(255,255,255,0.40)", ...B }}>{d.low}°</div>
            </div>
          ))}
        </div>
      )}

      {/* Send alert button */}
      <button
        onClick={() => navigate("/admin/weather")}
        style={{ width: "100%", marginTop: "auto", padding: "9px", borderRadius: 12, border: "none", background: "rgba(255,255,255,0.95)", color: "#059669", fontSize: 12, fontWeight: 800, cursor: "pointer", transition: "all 0.2s", ...B }}
        onMouseEnter={e => e.currentTarget.style.background = "#fff"}
        onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,0.95)"}
      >📤 Send Weather Alert to Users →</button>
    </div>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function StudioAdminDashboard() {
  const navigate   = useNavigate();
  const name       = sessionStorage.getItem("name")       || "Admin";
  const adminId    = sessionStorage.getItem("id");
  const district   = sessionStorage.getItem("district")   || "";
  const studioName = sessionStorage.getItem("studioName") || "Your Studio";

  const [classes,  setClasses]  = useState([]);
  const [bookings, setBookings] = useState([]);
  const [notifs,   setNotifs]   = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState("");
  const [now,      setNow]      = useState(new Date());

  useEffect(() => {
    fetchAll();
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const fetchAll = async () => {
    setLoading(true); setError("");
    try {
      const [cl, bk, nt] = await Promise.all([
        axios.get(`http://localhost:8080/api/admin/classes/${adminId}`),
        axios.get(`http://localhost:8080/api/bookings/admin/${adminId}`),
        axios.get(`http://localhost:8080/api/notifications/admin/${adminId}`),
      ]);
      setClasses(Array.isArray(cl.data)  ? cl.data  : []);
      setBookings(Array.isArray(bk.data) ? bk.data  : []);
      setNotifs(Array.isArray(nt.data)   ? nt.data  : []);
    } catch { setError("Cannot reach backend. Make sure Spring Boot is running on port 8080."); }
    finally   { setLoading(false); }
  };

  const hour      = now.getHours();
  const greeting  = hour < 12 ? "Good Morning ☀️" : hour < 17 ? "Good Afternoon 🌤️" : "Good Evening 🌙";
  const unread    = notifs.filter(n => !n.isRead).length;
  const revenue   = bookings.filter(b => b.status === "CONFIRMED").reduce((s, b) => s + (b.amount || 0), 0);
  const scheduled = classes.filter(c => c.status === "SCHEDULED").length;
  const confirmed = bookings.filter(b => b.status === "CONFIRMED").length;
  const recentBk  = [...bookings].sort((a, b) => new Date(b.bookedAt) - new Date(a.bookedAt)).slice(0, 6);

  const STATS = [
    { label: "My Classes",     value: classes.length,                  icon: "🧘", color: "#059669", bg: "#ecfdf5", border: "#6ee7b7", sub: `${scheduled} scheduled`  },
    { label: "Total Bookings", value: bookings.length,                 icon: "📋", color: "#d97706", bg: "#fffbeb", border: "#fcd34d", sub: `${confirmed} confirmed`   },
    { label: "Revenue",        value: `₹${revenue.toLocaleString()}`, icon: "💰", color: "#7c3aed", bg: "#f5f3ff", border: "#c4b5fd", sub: "from confirmed"            },
    { label: "Notifications",  value: notifs.length,                  icon: "🔔", color: "#0ea5e9", bg: "#e0f2fe", border: "#7dd3fc", sub: `${unread} unread`          },
  ];

  return (
    <div style={{ background: "linear-gradient(160deg,#f0fdf4 0%,#ecfdf5 100%)", minHeight: "100vh" }}>
      <style>{`
        @keyframes fadeUp   { from{opacity:0;transform:translateY(22px)} to{opacity:1;transform:translateY(0)} }
        @keyframes fadeDown { from{opacity:0;transform:translateY(-12px)} to{opacity:1;transform:translateY(0)} }
      `}</style>

      <div style={{ padding: "36px 48px", maxWidth: 1400, margin: "0 auto" }}>

        {/* ══════════════════════════════════════════════════
            HERO — welcome LEFT  |  live weather RIGHT
        ══════════════════════════════════════════════════ */}
        <div style={{
          marginBottom: 36, borderRadius: 28, overflow: "hidden",
          background: "linear-gradient(135deg,#059669 0%,#047857 55%,#065f46 100%)",
          boxShadow: "0 24px 60px rgba(5,150,105,0.30)",
          animation: "fadeUp 0.7s ease both",
          display: "grid", gridTemplateColumns: "1fr 340px",
          position: "relative",
        }}>
          {/* decorative blobs */}
          <div style={{ position: "absolute", top: -60, left: "38%", fontSize: 160, opacity: 0.05, userSelect: "none", pointerEvents: "none" }}>🌿</div>
          <div style={{ position: "absolute", bottom: -20, left: "18%", fontSize: 200, opacity: 0.04, userSelect: "none", pointerEvents: "none" }}>🧘‍♀️</div>

          {/* ── LEFT: welcome text ── */}
          <div style={{ padding: "42px 44px", position: "relative", zIndex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
            <div style={{ fontSize: 10, letterSpacing: 4, color: "#a7f3d0", fontWeight: 700, marginBottom: 12, ...B }}>
              {greeting.toUpperCase()} · STUDIO ADMIN
            </div>
            <h1 style={{ fontSize: 38, fontWeight: 700, color: "#fff", lineHeight: 1.1, marginBottom: 10, ...G }}>
              Welcome back,<br />
              <span style={{ color: "#a7f3d0", fontStyle: "italic" }}>{name}</span>
            </h1>
            <p style={{ fontSize: 14, color: "rgba(255,255,255,0.62)", lineHeight: 1.85, maxWidth: 420, marginBottom: 24, ...B }}>
              Managing yoga classes for students in{" "}
              <strong style={{ color: "#a7f3d0" }}>{district}</strong>.<br />
              Studio: <span style={{ color: "#d1fae5" }}>{studioName}</span>
            </p>

            {/* stat pills */}
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 20 }}>
              {[
                `🧘 ${loading ? "…" : classes.length} Classes`,
                `📋 ${loading ? "…" : bookings.length} Bookings`,
                `💰 ₹${loading ? "…" : revenue.toLocaleString()}`,
              ].map((t, i) => (
                <span key={i} style={{ padding: "8px 18px", borderRadius: 12, background: "rgba(255,255,255,0.13)", border: "1.5px solid rgba(255,255,255,0.22)", fontSize: 13, fontWeight: 600, color: "#fff", ...B }}>{t}</span>
              ))}
            </div>

            {/* unread badge */}
            {unread > 0 && (
              <div onClick={() => navigate("/admin/notifications")} style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "10px 18px", borderRadius: 14, background: "rgba(239,68,68,0.18)", border: "1.5px solid rgba(239,68,68,0.38)", cursor: "pointer", width: "fit-content" }}>
                <span style={{ fontSize: 15 }}>🔔</span>
                <span style={{ fontSize: 13, color: "#fff", fontWeight: 700, ...B }}>{unread} unread notification{unread > 1 ? "s" : ""}</span>
                <span style={{ fontSize: 11, color: "rgba(255,255,255,0.60)", ...B }}>→</span>
              </div>
            )}
          </div>

          {/* ── RIGHT: live weather inline ── */}
          <div style={{
            padding: "28px 26px",
            background: "rgba(0,0,0,0.18)",
            backdropFilter: "blur(20px)",
            borderLeft: "1px solid rgba(255,255,255,0.12)",
            position: "relative", zIndex: 1,
          }}>
            <div style={{ fontSize: 9, letterSpacing: 2.5, color: "rgba(255,255,255,0.45)", fontWeight: 700, marginBottom: 14, ...B }}>LIVE WEATHER · AUTO-DETECTED</div>
            <WeatherInline navigate={navigate} />
          </div>
        </div>

        {/* error bar */}
        {error && (
          <div style={{ padding: "13px 18px", borderRadius: 12, background: "#fef2f2", border: "2px solid #fca5a5", color: "#ef4444", fontSize: 13, fontWeight: 600, marginBottom: 20, display: "flex", alignItems: "center", gap: 12, ...B }}>
            ⚠️ {error}
            <button onClick={fetchAll} style={{ marginLeft: "auto", padding: "6px 16px", borderRadius: 8, border: "none", background: "#ef4444", color: "#fff", fontSize: 12, fontWeight: 700, cursor: "pointer", ...B }}>Retry</button>
          </div>
        )}

        {/* ── STATS ── */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 20, marginBottom: 40 }}>
          {STATS.map((s, i) => (
            <div key={i} style={{
              padding: "26px 24px", borderRadius: 22, background: "#fff",
              border: `2px solid ${s.border}`, boxShadow: `0 4px 20px ${s.color}10`,
              animation: `fadeUp 0.6s ease ${i * 80}ms both`,
              position: "relative", overflow: "hidden", cursor: "default",
              transition: "transform 0.2s, box-shadow 0.2s",
            }}
              onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = `0 12px 32px ${s.color}22`; }}
              onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)";    e.currentTarget.style.boxShadow = `0 4px 20px ${s.color}10`; }}
            >
              <div style={{ position: "absolute", top: 12, right: 14, fontSize: 44, opacity: 0.07 }}>{s.icon}</div>
              <div style={{ width: 46, height: 46, borderRadius: 14, background: s.bg, border: `2px solid ${s.border}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, marginBottom: 16 }}>{s.icon}</div>
              <div style={{ fontSize: 34, fontWeight: 700, color: s.color, lineHeight: 1, marginBottom: 5, ...G }}>{loading ? "—" : s.value}</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#1c1917", marginBottom: 3, ...B }}>{s.label}</div>
              <div style={{ fontSize: 11, color: "#a8a29e", fontWeight: 600, ...B }}>{s.sub}</div>
            </div>
          ))}
        </div>

        {/* ── QUICK LINKS ── */}
        <div style={{ marginBottom: 44 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 20 }}>
            <span style={{ fontSize: 10, letterSpacing: 3.5, color: "#059669", fontWeight: 700, ...B }}>QUICK LINKS</span>
            <div style={{ flex: 1, height: 1.5, background: "linear-gradient(90deg,#6ee7b7,transparent)", borderRadius: 2 }} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16 }}>
            {QUICK_LINKS.map((q, i) => (
              <div key={i} onClick={() => navigate(q.path)} style={{
                padding: "20px 22px", borderRadius: 20,
                background: `linear-gradient(145deg,${q.light},#fff)`,
                border: `2px solid ${q.border}`, cursor: "pointer",
                display: "flex", alignItems: "center", gap: 18,
                transition: "all 0.26s",
                animation: `fadeUp 0.6s ease ${i * 55}ms both`,
              }}
                onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-6px)"; e.currentTarget.style.boxShadow = `0 16px 40px ${q.color}20`; e.currentTarget.style.borderColor = q.color; }}
                onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none"; e.currentTarget.style.borderColor = q.border; }}
              >
                <div style={{ width: 52, height: 52, borderRadius: 16, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, boxShadow: `0 4px 16px ${q.color}22`, flexShrink: 0 }}>{q.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 15, fontWeight: 700, color: q.color, marginBottom: 3, ...G }}>{q.label}</div>
                  <div style={{ fontSize: 12, color: "#78716c", lineHeight: 1.5, ...B }}>{q.desc}</div>
                </div>
                <span style={{ fontSize: 22, color: q.color, opacity: 0.35 }}>›</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── RECENT BOOKINGS ── */}
        <div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <span style={{ fontSize: 10, letterSpacing: 3.5, color: "#059669", fontWeight: 700, ...B }}>RECENT BOOKINGS</span>
              <div style={{ height: 1.5, width: 80, background: "linear-gradient(90deg,#6ee7b7,transparent)", borderRadius: 2 }} />
            </div>
            <button onClick={() => navigate("/admin/bookings")} style={{ padding: "8px 20px", borderRadius: 10, border: "2px solid #6ee7b7", background: "#ecfdf5", color: "#059669", fontSize: 12, fontWeight: 700, cursor: "pointer", transition: "all 0.2s", ...B }}
              onMouseEnter={e => e.currentTarget.style.background = "#d1fae5"}
              onMouseLeave={e => e.currentTarget.style.background = "#ecfdf5"}
            >View All →</button>
          </div>
          {loading ? (
            <div style={{ padding: 40, textAlign: "center", color: "#a8a29e", ...B }}>Loading bookings…</div>
          ) : recentBk.length === 0 ? (
            <div style={{ padding: 32, borderRadius: 18, background: "#ecfdf5", border: "2px solid #6ee7b7", textAlign: "center", color: "#059669", fontWeight: 600, ...B }}>No bookings yet</div>
          ) : (
            <div style={{ borderRadius: 20, overflow: "hidden", border: "2px solid #d1fae5", background: "#fff", boxShadow: "0 4px 24px rgba(5,150,105,0.08)" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "linear-gradient(135deg,#059669,#047857)" }}>
                    {["Student", "Class", "Reference", "Pricing", "Amount", "Status", "Date"].map((h, i) => (
                      <th key={i} style={{ padding: "13px 16px", textAlign: "left", fontSize: 11, fontWeight: 700, color: "#fff", letterSpacing: 1.2, ...B }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {recentBk.map((b, i) => {
                    const sc = STATUS_STYLE[b.status] || STATUS_STYLE.CANCELLED;
                    return (
                      <tr key={i} style={{ borderBottom: "1px solid #f0fdf4", transition: "background 0.2s" }}
                        onMouseEnter={e => e.currentTarget.style.background = "#f0fdf4"}
                        onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                      >
                        <td style={{ padding: "13px 16px", fontSize: 13, fontWeight: 700, color: "#1c1917", ...B }}>{b.user?.name || "—"}</td>
                        <td style={{ padding: "13px 16px", fontSize: 13, color: "#57534e", ...B }}>{b.yogaClass?.className || "—"}</td>
                        <td style={{ padding: "13px 16px", fontSize: 11, fontWeight: 700, color: "#059669", fontFamily: "monospace" }}>{b.bookingReference}</td>
                        <td style={{ padding: "13px 16px" }}>
                          <span style={{ padding: "3px 10px", borderRadius: 20, fontSize: 10, fontWeight: 700, background: "#ecfdf5", color: "#059669", ...B }}>{b.pricingType}</span>
                        </td>
                        <td style={{ padding: "13px 16px", fontSize: 13, fontWeight: 700, color: "#059669", ...G }}>₹{b.amount}</td>
                        <td style={{ padding: "13px 16px" }}>
                          <span style={{ padding: "4px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, background: sc.bg, color: sc.color, border: `1px solid ${sc.border}`, ...B }}>{b.status}</span>
                        </td>
                        <td style={{ padding: "13px 16px", fontSize: 12, color: "#a8a29e", ...B }}>
                          {b.bookedAt ? new Date(b.bookedAt).toLocaleDateString("en-IN") : "—"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default StudioAdminDashboard;