import { useState, useEffect } from "react";
import axios from "axios";

const G   = { fontFamily: "'Cormorant Garamond', Georgia, serif" };
const B   = { fontFamily: "'Plus Jakarta Sans', 'Segoe UI', sans-serif" };
const API = "http://localhost:8080";

const SEV_COLOR = { LOW: { bg: "#ecfdf5", color: "#059669", border: "#6ee7b7" }, MODERATE: { bg: "#fffbeb", color: "#d97706", border: "#fcd34d" }, HIGH: { bg: "#fef2f2", color: "#ef4444", border: "#fca5a5" }, EXTREME: { bg: "#f5f3ff", color: "#7c3aed", border: "#c4b5fd" } };
const ALERT_ICON = { HEAVY_RAIN: "🌧️", EXTREME_HEAT: "🌡️", THUNDERSTORM: "⛈️", FLOOD_WARNING: "🌊", STRONG_WIND: "💨", GENERAL_WEATHER: "🌦️" };

function UserWeather() {
  const userId   = sessionStorage.getItem("id");
  const district = sessionStorage.getItem("district") || "";
  const [weatherNotifs, setWeatherNotifs] = useState([]);
  const [loading,       setLoading]       = useState(true);

  useEffect(() => {
    axios.get(`${API}/api/notifications/user/${userId}`)
      .then(r => { if (Array.isArray(r.data)) setWeatherNotifs(r.data.filter(n => n.isWeatherAlert)); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ background: "linear-gradient(160deg,#fffbeb,#fefce8,#fff7ed)", minHeight: "100vh" }}>
      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }
        .wcard:hover { transform:translateY(-3px) !important; }
      `}</style>
      <div style={{ padding: "36px 48px", maxWidth: 1000, margin: "0 auto" }}>
        <div style={{ marginBottom: 28, animation: "fadeUp 0.6s ease both" }}>
          <div style={{ fontSize: 10, letterSpacing: 3, color: "#d97706", fontWeight: 700, marginBottom: 6, ...B }}>USER</div>
          <h1 style={{ fontSize: 34, fontWeight: 700, color: "#1c1917", ...G }}>Weather Alerts 🌤️</h1>
          <p style={{ fontSize: 14, color: "#78716c", marginTop: 4, ...B }}>Weather alerts sent by studio admins in <strong>{district || "your district"}</strong>. Classes may be cancelled due to extreme weather.</p>
        </div>

        {/* District Info Card */}
        <div style={{ padding: "22px 28px", borderRadius: 22, background: "linear-gradient(135deg,#b45309,#d97706)", color: "#fff", marginBottom: 28, display: "flex", gap: 20, alignItems: "center", animation: "fadeUp 0.5s ease 0.1s both" }}>
          <div style={{ fontSize: 52 }}>📍</div>
          <div>
            <div style={{ fontSize: 11, letterSpacing: 2, color: "rgba(255,255,255,0.65)", fontWeight: 700, marginBottom: 4, ...B }}>YOUR DISTRICT</div>
            <div style={{ fontSize: 26, fontWeight: 700, ...G }}>{district || "Not set"}</div>
            <div style={{ fontSize: 13, color: "rgba(255,255,255,0.75)", marginTop: 4, ...B }}>You receive weather alerts from studios in this district.</div>
          </div>
        </div>

        {loading ? (
          <div style={{ padding: 60, textAlign: "center", color: "#a8a29e", ...B }}>Loading weather alerts…</div>
        ) : weatherNotifs.length === 0 ? (
          <div style={{ padding: 60, borderRadius: 22, background: "#fff", border: "2px solid #fde68a", textAlign: "center", animation: "fadeUp 0.5s ease both" }}>
            <div style={{ fontSize: 60, marginBottom: 16 }}>☀️</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: "#d97706", marginBottom: 8, ...G }}>All Clear!</div>
            <div style={{ fontSize: 14, color: "#78716c", ...B }}>No weather alerts for your district at this time. Your classes are on as scheduled.</div>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {weatherNotifs.map((n, i) => {
              const sc = SEV_COLOR[n.weatherSeverity] || SEV_COLOR.MODERATE;
              const alertIcon = ALERT_ICON[n.alertType] || "🌦️";
              return (
                <div key={i} className="wcard" style={{ padding: "22px 26px", borderRadius: 20, background: n.isRead ? "#fafaf9" : "#fff", border: `2px solid ${sc.border}`, boxShadow: `0 4px 18px ${sc.color}14`, transition: "all 0.22s", animation: `fadeUp 0.5s ease ${i * 50}ms both` }}>
                  <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
                    <div style={{ width: 54, height: 54, borderRadius: 16, background: sc.bg, border: `2px solid ${sc.border}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, flexShrink: 0 }}>{alertIcon}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6, flexWrap: "wrap" }}>
                        <span style={{ fontSize: 16, fontWeight: 800, color: "#1c1917", ...B }}>{n.title}</span>
                        {n.weatherSeverity && <span style={{ padding: "2px 10px", borderRadius: 20, fontSize: 10, fontWeight: 800, background: sc.bg, color: sc.color, border: `1px solid ${sc.border}`, ...B }}>{n.weatherSeverity}</span>}
                        {!n.isRead && <span style={{ padding: "2px 10px", borderRadius: 20, fontSize: 10, fontWeight: 800, background: "#fef2f2", color: "#ef4444", ...B }}>NEW</span>}
                      </div>
                      <div style={{ fontSize: 13, color: "#57534e", lineHeight: 1.7, marginBottom: 12, ...B }}>{n.message}</div>

                      {/* Weather Data Pills */}
                      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 10 }}>
                        {n.district       && <span style={{ padding: "5px 12px", borderRadius: 20, background: sc.bg, border: `1px solid ${sc.border}`, fontSize: 12, color: sc.color, fontWeight: 700, ...B }}>📍 {n.district}</span>}
                        {n.temperature    && <span style={{ padding: "5px 12px", borderRadius: 20, background: "#fffbeb", border: "1px solid #fcd34d", fontSize: 12, color: "#d97706", fontWeight: 700, ...B }}>🌡️ {n.temperature}°C</span>}
                        {n.rainfallMm     && <span style={{ padding: "5px 12px", borderRadius: 20, background: "#e0f2fe", border: "1px solid #7dd3fc", fontSize: 12, color: "#0ea5e9", fontWeight: 700, ...B }}>🌧️ {n.rainfallMm}mm</span>}
                        {n.humidityPercent && <span style={{ padding: "5px 12px", borderRadius: 20, background: "#e0f2fe", border: "1px solid #7dd3fc", fontSize: 12, color: "#0ea5e9", fontWeight: 700, ...B }}>💧 {n.humidityPercent}%</span>}
                        {n.windSpeedKmph  && <span style={{ padding: "5px 12px", borderRadius: 20, background: "#f5f3ff", border: "1px solid #c4b5fd", fontSize: 12, color: "#7c3aed", fontWeight: 700, ...B }}>💨 {n.windSpeedKmph}km/h</span>}
                      </div>

                      <div style={{ fontSize: 11, color: "#a8a29e", ...B }}>
                        {n.createdAt ? new Date(n.createdAt).toLocaleString("en-IN") : ""}
                        {n.studioAdmin?.name && <span style={{ marginLeft: 12, color: "#d97706", fontWeight: 600 }}>Reported by {n.studioAdmin.name}</span>}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default UserWeather;