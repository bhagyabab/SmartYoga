import { useState, useEffect } from "react";
import axios from "axios";

const G   = { fontFamily: "'Playfair Display', Georgia, serif" };
const B   = { fontFamily: "'DM Sans', 'Segoe UI', sans-serif" };
const API = "http://localhost:8080";

const severityColor = { LOW: "#059669", MODERATE: "#d97706", HIGH: "#ef4444", EXTREME: "#7c3aed" };
const alertIcon     = { HEAVY_RAIN: "🌧️", EXTREME_HEAT: "🌡️", THUNDERSTORM: "⛈️", FLOOD_WARNING: "🌊", STRONG_WIND: "💨", GENERAL_WEATHER: "🌦️" };

const typeColor = {
  USER_REGISTERED:         { bg: "#ecfdf5", color: "#059669", border: "#6ee7b7", icon: "🌿" },
  ADMIN_REGISTERED:        { bg: "#f5f3ff", color: "#7c3aed", border: "#c4b5fd", icon: "🧘‍♀️" },
  WEATHER_ALERT:           { bg: "#e0f2fe", color: "#0ea5e9", border: "#7dd3fc", icon: "🌦️" },
  BOOKING_CONFIRMED:       { bg: "#fffbeb", color: "#d97706", border: "#fcd34d", icon: "📋" },
  CLASS_CANCELLED:         { bg: "#fef2f2", color: "#ef4444", border: "#fca5a5", icon: "❌" },
  WEATHER_CLASS_CANCELLED: { bg: "#fef2f2", color: "#ef4444", border: "#fca5a5", icon: "🌧️" },
  ADMIN_REPORT:            { bg: "#f0f9ff", color: "#0ea5e9", border: "#bae6fd", icon: "📊" },
};

function SuperAdminNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [filter,        setFilter]        = useState("ALL");
  const [toast,         setToast]         = useState(null);

  useEffect(() => { fetchNotifications(); }, []);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/api/notifications/superadmin`);
      setNotifications(Array.isArray(res.data) ? res.data : []);
    } catch {
      showToast("Failed to load notifications", "error");
    } finally {
      setLoading(false);
    }
  };

  const markRead = async (id) => {
    try {
      await axios.put(`${API}/api/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true, status: "READ" } : n));
      showToast("Marked as read");
    } catch {
      showToast("Failed to update", "error");
    }
  };

  const markAllRead = async () => {
    const unread = notifications.filter(n => !n.isRead);
    await Promise.all(unread.map(n => axios.put(`${API}/api/notifications/${n.id}/read`).catch(() => {})));
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true, status: "READ" })));
    showToast("All marked as read ✅");
  };

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const filterTabs = [
    { key: "ALL",               label: "All" },
    { key: "WEATHER_ALERT",     label: "🌦️ Weather" },
    { key: "USER_REGISTERED",   label: "🌿 Users" },
    { key: "ADMIN_REGISTERED",  label: "🧘‍♀️ Admins" },
    { key: "BOOKING_CONFIRMED", label: "📋 Bookings" },
    { key: "CLASS_CANCELLED",   label: "❌ Cancellations" },
  ];

  const filtered = filter === "ALL"
    ? notifications
    : notifications.filter(n => n.notificationType === filter);

  return (
    <div style={{ padding: "36px 44px", maxWidth: 1100, margin: "0 auto" }}>
      <style>{`
        @keyframes fadeUp  { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }
        @keyframes toastIn { from{opacity:0;transform:translateX(40px)} to{opacity:1;transform:translateX(0)} }
        @keyframes pulse   { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.35;transform:scale(0.6)} }
      `}</style>

      {/* ── TOAST ── */}
      {toast && (
        <div style={{ position: "fixed", top: 80, right: 32, zIndex: 999, padding: "14px 22px", borderRadius: 14, background: toast.type === "error" ? "#fef2f2" : "#ecfdf5", border: `2px solid ${toast.type === "error" ? "#fca5a5" : "#6ee7b7"}`, color: toast.type === "error" ? "#ef4444" : "#059669", fontSize: 13, fontWeight: 700, boxShadow: "0 8px 28px rgba(0,0,0,0.12)", animation: "toastIn 0.3s ease both", ...B }}>
          {toast.type === "error" ? "⚠️" : "✅"} {toast.msg}
        </div>
      )}

      {/* ── HEADER ── */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28, animation: "fadeUp 0.6s ease both" }}>
        <div>
          <div style={{ fontSize: 11, letterSpacing: 2.5, color: "#7c3aed", fontWeight: 700, marginBottom: 6, ...B }}>SUPER ADMIN</div>
          <h1 style={{ fontSize: 30, fontWeight: 900, color: "#1c1917", ...G }}>Notifications</h1>
          <p style={{ fontSize: 14, color: "#78716c", marginTop: 4, ...B }}>
            All platform alerts —{" "}
            {unreadCount > 0
              ? <span style={{ color: "#ef4444", fontWeight: 700 }}>{unreadCount} unread</span>
              : <span>all caught up ✅</span>
            }
          </p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={fetchNotifications} style={{ padding: "10px 18px", borderRadius: 12, border: "2px solid #c4b5fd", background: "#f5f3ff", color: "#7c3aed", fontSize: 13, fontWeight: 700, cursor: "pointer", ...B }}>
            ↻ Refresh
          </button>
          {unreadCount > 0 && (
            <button onClick={markAllRead} style={{ padding: "10px 22px", borderRadius: 12, border: "2px solid #c4b5fd", background: "#f5f3ff", color: "#7c3aed", fontSize: 13, fontWeight: 700, cursor: "pointer", ...B }}>
              Mark All Read ✓
            </button>
          )}
        </div>
      </div>

      {/* ── STATS ── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 28 }}>
        {[
          { label: "Total",   value: notifications.length,                                                                          color: "#7c3aed", bg: "#f5f3ff", border: "#c4b5fd", icon: "🔔" },
          { label: "Unread",  value: unreadCount,                                                                                   color: "#ef4444", bg: "#fef2f2", border: "#fca5a5", icon: "📬" },
          { label: "Weather", value: notifications.filter(n => n.isWeatherAlert).length,                                            color: "#0ea5e9", bg: "#e0f2fe", border: "#7dd3fc", icon: "🌦️" },
          { label: "Signups", value: notifications.filter(n => ["USER_REGISTERED","ADMIN_REGISTERED"].includes(n.notificationType)).length, color: "#059669", bg: "#ecfdf5", border: "#6ee7b7", icon: "👤" },
        ].map((s, i) => (
          <div key={i} style={{ padding: "18px 20px", borderRadius: 16, background: s.bg, border: `2px solid ${s.border}`, animation: `fadeUp 0.5s ease ${i * 65}ms both` }}>
            <div style={{ fontSize: 24, marginBottom: 8 }}>{s.icon}</div>
            <div style={{ fontSize: 26, fontWeight: 900, color: s.color, ...G }}>{loading ? "..." : s.value}</div>
            <div style={{ fontSize: 11, color: "#78716c", fontWeight: 600, letterSpacing: 0.5, marginTop: 4, ...B }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* ── FILTER TABS ── */}
      <div style={{ display: "flex", gap: 8, marginBottom: 24, flexWrap: "wrap" }}>
        {filterTabs.map(f => (
          <button key={f.key} onClick={() => setFilter(f.key)} style={{
            padding: "8px 18px", borderRadius: 20,
            border: `2px solid ${filter === f.key ? "#7c3aed" : "#e7e5e0"}`,
            background: filter === f.key ? "#7c3aed" : "#fff",
            color: filter === f.key ? "#fff" : "#78716c",
            fontSize: 12, fontWeight: 700, cursor: "pointer", transition: "all 0.2s", ...B,
          }}>{f.label}</button>
        ))}
      </div>

      {/* ── NOTIFICATION CARDS ── */}
      {loading ? (
        <div style={{ padding: 48, textAlign: "center", color: "#a8a29e", fontSize: 15, ...B }}>Loading notifications...</div>
      ) : filtered.length === 0 ? (
        <div style={{ padding: "40px", borderRadius: 20, background: "#f5f3ff", border: "2px solid #c4b5fd", textAlign: "center", color: "#7c3aed", fontWeight: 600, fontSize: 14, ...B }}>
          🔔 No notifications in this category
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {filtered.map((n, i) => {
            const tc   = typeColor[n.notificationType] || typeColor.ADMIN_REPORT;
            const icon = n.isWeatherAlert ? (alertIcon[n.alertType] || "🌦️") : tc.icon;
            return (
              <div key={i} style={{ padding: "18px 22px", borderRadius: 18, background: n.isRead ? "#fafaf9" : "#fff", border: `2px solid ${n.isRead ? "#f5f5f4" : tc.border}`, display: "flex", alignItems: "flex-start", gap: 16, transition: "all 0.2s", boxShadow: n.isRead ? "none" : `0 4px 18px ${tc.color}12`, animation: `fadeUp 0.5s ease ${i * 40}ms both` }}
                onMouseEnter={e => { e.currentTarget.style.transform = "translateX(4px)"; }}
                onMouseLeave={e => { e.currentTarget.style.transform = "none"; }}
              >
                {/* Icon */}
                <div style={{ width: 46, height: 46, borderRadius: 14, background: tc.bg, border: `2px solid ${tc.border}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>{icon}</div>

                {/* Content */}
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 5, flexWrap: "wrap" }}>
                    <span style={{ fontSize: 14, fontWeight: n.isRead ? 600 : 800, color: "#1c1917", ...B }}>{n.title}</span>
                    {!n.isRead && <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#ef4444", display: "inline-block", animation: "pulse 2s infinite" }} />}
                    <span style={{ padding: "2px 10px", borderRadius: 20, background: tc.bg, color: tc.color, fontSize: 10, fontWeight: 800, ...B }}>
                      {n.notificationType?.replace(/_/g, " ")}
                    </span>
                    {n.weatherSeverity && (
                      <span style={{ padding: "2px 10px", borderRadius: 20, background: (severityColor[n.weatherSeverity] || "#78716c") + "20", color: severityColor[n.weatherSeverity] || "#78716c", fontSize: 10, fontWeight: 800, ...B }}>
                        {n.weatherSeverity}
                      </span>
                    )}
                  </div>

                  <div style={{ fontSize: 13, color: "#57534e", lineHeight: 1.7, marginBottom: 8, ...B }}>{n.message}</div>

                  {/* Weather details */}
                  {n.isWeatherAlert && (
                    <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 8 }}>
                      {n.district      && <span style={{ fontSize: 11, color: "#0ea5e9", fontWeight: 600, ...B }}>📍 {n.district}</span>}
                      {n.temperature   && <span style={{ fontSize: 11, color: "#78716c", ...B }}>🌡️ {n.temperature}°C</span>}
                      {n.rainfallMm    && <span style={{ fontSize: 11, color: "#78716c", ...B }}>🌧️ {n.rainfallMm}mm</span>}
                      {n.humidityPercent && <span style={{ fontSize: 11, color: "#78716c", ...B }}>💧 {n.humidityPercent}%</span>}
                      {n.windSpeedKmph   && <span style={{ fontSize: 11, color: "#78716c", ...B }}>💨 {n.windSpeedKmph}km/h</span>}
                    </div>
                  )}

                  <div style={{ fontSize: 11, color: "#a8a29e", ...B }}>
                    {n.createdAt ? new Date(n.createdAt).toLocaleString() : ""}
                    {n.studioAdmin?.name && <span style={{ marginLeft: 12, color: "#7c3aed", fontWeight: 600 }}>by {n.studioAdmin.name}</span>}
                  </div>
                </div>

                {/* Mark read */}
                {!n.isRead && (
                  <button onClick={() => markRead(n.id)} style={{ padding: "6px 14px", borderRadius: 10, border: `2px solid ${tc.border}`, background: tc.bg, color: tc.color, fontSize: 11, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap", transition: "all 0.2s", ...B }}>
                    Mark Read
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default SuperAdminNotifications;