import { useState, useEffect } from "react";
import axios from "axios";

const G   = { fontFamily: "'Cormorant Garamond', Georgia, serif" };
const B   = { fontFamily: "'Plus Jakarta Sans', 'Segoe UI', sans-serif" };
const API = "http://localhost:8080";

const TYPE_STYLE = {
  BOOKING_CONFIRMED:       { bg: "#fffbeb", color: "#d97706", border: "#fcd34d", icon: "📋" },
  BOOKING_CANCELLED:       { bg: "#fef2f2", color: "#ef4444", border: "#fca5a5", icon: "❌" },
  CLASS_CANCELLED:         { bg: "#fef2f2", color: "#ef4444", border: "#fca5a5", icon: "🚫" },
  WEATHER_CLASS_CANCELLED: { bg: "#e0f2fe", color: "#0ea5e9", border: "#7dd3fc", icon: "🌧️" },
  WEATHER_ALERT:           { bg: "#e0f2fe", color: "#0ea5e9", border: "#7dd3fc", icon: "🌦️" },
  ADMIN_REPORT:            { bg: "#f5f3ff", color: "#7c3aed", border: "#c4b5fd", icon: "📊" },
  CLASS_RESCHEDULED:       { bg: "#fffbeb", color: "#d97706", border: "#fcd34d", icon: "🔄" },
};

const SEV_COLOR = { LOW: "#059669", MODERATE: "#d97706", HIGH: "#ef4444", EXTREME: "#7c3aed" };

function UserNotifications() {
  const userId = sessionStorage.getItem("id");
  const [notifications, setNotifications] = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [filter,        setFilter]        = useState("ALL");
  const [toast,         setToast]         = useState(null);

  useEffect(() => { fetchNotifications(); }, []);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/api/notifications/user/${userId}`);
      setNotifications(Array.isArray(res.data) ? res.data : []);
    } catch { showToast("Failed to load notifications", "error"); }
    finally { setLoading(false); }
  };

  const markRead = async (id) => {
    try {
      await axios.put(`${API}/api/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    } catch { showToast("Failed to update", "error"); }
  };

  const markAllRead = async () => {
    const unread = notifications.filter(n => !n.isRead);
    await Promise.all(unread.map(n => axios.put(`${API}/api/notifications/${n.id}/read`).catch(() => {})));
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    showToast("All marked as read ✅");
  };

  const showToast = (msg, type = "success") => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const filtered = filter === "ALL"
    ? notifications
    : filter === "UNREAD"
    ? notifications.filter(n => !n.isRead)
    : filter === "WEATHER"
    ? notifications.filter(n => n.isWeatherAlert)
    : notifications.filter(n => n.notificationType === filter);

  return (
    <div style={{ background: "linear-gradient(160deg,#fffbeb,#fefce8,#fff7ed)", minHeight: "100vh" }}>
      <style>{`
        @keyframes fadeUp  { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }
        @keyframes toastIn { from{opacity:0;transform:translateX(40px)} to{opacity:1;transform:translateX(0)} }
        @keyframes pulse   { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.35;transform:scale(0.6)} }
        .notif-card:hover  { transform:translateX(5px) !important; }
      `}</style>

      {toast && <div style={{ position: "fixed", top: 80, right: 28, zIndex: 999, padding: "13px 20px", borderRadius: 14, background: toast.type === "error" ? "#fef2f2" : "#ecfdf5", border: `2px solid ${toast.type === "error" ? "#fca5a5" : "#6ee7b7"}`, color: toast.type === "error" ? "#ef4444" : "#059669", fontSize: 13, fontWeight: 700, boxShadow: "0 8px 28px rgba(0,0,0,0.13)", animation: "toastIn 0.3s ease both", ...B }}>{toast.msg}</div>}

      <div style={{ padding: "36px 48px", maxWidth: 1000, margin: "0 auto" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28, animation: "fadeUp 0.6s ease both", flexWrap: "wrap", gap: 12 }}>
          <div>
            <div style={{ fontSize: 10, letterSpacing: 3, color: "#d97706", fontWeight: 700, marginBottom: 6, ...B }}>USER</div>
            <h1 style={{ fontSize: 34, fontWeight: 700, color: "#1c1917", ...G }}>Notifications</h1>
            <p style={{ fontSize: 14, color: "#78716c", marginTop: 4, ...B }}>
              {unreadCount > 0 ? <span>You have <strong style={{ color: "#d97706" }}>{unreadCount} unread</strong> notifications</span> : "All caught up ✅"}
            </p>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={fetchNotifications} style={{ padding: "9px 18px", borderRadius: 11, border: "2px solid #fde68a", background: "#fff", color: "#d97706", fontSize: 12, fontWeight: 700, cursor: "pointer", ...B }}>↻ Refresh</button>
            {unreadCount > 0 && <button onClick={markAllRead} style={{ padding: "9px 20px", borderRadius: 11, border: "2px solid #fcd34d", background: "#fffbeb", color: "#d97706", fontSize: 12, fontWeight: 700, cursor: "pointer", ...B }}>Mark All Read ✓</button>}
          </div>
        </div>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 28 }}>
          {[
            { label: "Total",    value: notifications.length,                                               icon: "🔔", color: "#d97706", bg: "#fffbeb", border: "#fcd34d" },
            { label: "Unread",   value: unreadCount,                                                         icon: "📬", color: "#ef4444", bg: "#fef2f2", border: "#fca5a5" },
            { label: "Bookings", value: notifications.filter(n => n.notificationType?.includes("BOOKING")).length, icon: "📋", color: "#059669", bg: "#ecfdf5", border: "#6ee7b7" },
            { label: "Weather",  value: notifications.filter(n => n.isWeatherAlert).length,                  icon: "🌦️", color: "#0ea5e9", bg: "#e0f2fe", border: "#7dd3fc" },
          ].map((s, i) => (
            <div key={i} style={{ padding: "20px 22px", borderRadius: 18, background: s.bg, border: `2px solid ${s.border}`, animation: `fadeUp 0.5s ease ${i * 65}ms both` }}>
              <div style={{ fontSize: 26, marginBottom: 8 }}>{s.icon}</div>
              <div style={{ fontSize: 28, fontWeight: 700, color: s.color, ...G }}>{loading ? "…" : s.value}</div>
              <div style={{ fontSize: 11, color: "#78716c", fontWeight: 600, marginTop: 4, ...B }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div style={{ display: "flex", gap: 8, marginBottom: 24, flexWrap: "wrap" }}>
          {[
            { key: "ALL",               label: "All" },
            { key: "UNREAD",            label: "📬 Unread" },
            { key: "BOOKING_CONFIRMED", label: "📋 Bookings" },
            { key: "WEATHER",           label: "🌦️ Weather" },
            { key: "CLASS_CANCELLED",   label: "❌ Cancellations" },
            { key: "ADMIN_REPORT",      label: "📊 Reports" },
          ].map(f => (
            <button key={f.key} onClick={() => setFilter(f.key)} style={{ padding: "8px 18px", borderRadius: 20, fontSize: 12, fontWeight: 700, cursor: "pointer", transition: "all 0.2s", border: `2px solid ${filter === f.key ? "#d97706" : "#e7e5e0"}`, background: filter === f.key ? "#d97706" : "#fff", color: filter === f.key ? "#fff" : "#78716c", ...B }}>{f.label}</button>
          ))}
        </div>

        {/* Cards */}
        {loading ? (
          <div style={{ padding: 60, textAlign: "center", color: "#a8a29e", ...B }}>Loading notifications…</div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: 48, borderRadius: 22, background: "#fffbeb", border: "2px solid #fde68a", textAlign: "center" }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🔔</div>
            <div style={{ fontSize: 15, fontWeight: 700, color: "#d97706", ...B }}>No notifications here</div>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {filtered.map((n, i) => {
              const tc = TYPE_STYLE[n.notificationType] || TYPE_STYLE.ADMIN_REPORT;
              return (
                <div key={i} className="notif-card" style={{ padding: "18px 22px", borderRadius: 18, background: n.isRead ? "#fafaf9" : "#fff", border: `2px solid ${n.isRead ? "#f5f5f4" : tc.border}`, display: "flex", alignItems: "flex-start", gap: 16, transition: "all 0.22s", boxShadow: n.isRead ? "none" : `0 4px 18px ${tc.color}14`, animation: `fadeUp 0.5s ease ${i * 38}ms both` }}>
                  <div style={{ width: 46, height: 46, borderRadius: 14, background: tc.bg, border: `2px solid ${tc.border}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>{tc.icon}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 5, flexWrap: "wrap" }}>
                      <span style={{ fontSize: 14, fontWeight: n.isRead ? 600 : 800, color: "#1c1917", ...B }}>{n.title}</span>
                      {!n.isRead && <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#ef4444", display: "inline-block", animation: "pulse 2s infinite" }} />}
                      <span style={{ padding: "2px 10px", borderRadius: 20, background: tc.bg, color: tc.color, fontSize: 10, fontWeight: 800, ...B }}>{n.notificationType?.replace(/_/g, " ")}</span>
                      {n.weatherSeverity && <span style={{ padding: "2px 10px", borderRadius: 20, fontSize: 10, fontWeight: 800, background: (SEV_COLOR[n.weatherSeverity] || "#78716c") + "20", color: SEV_COLOR[n.weatherSeverity] || "#78716c", ...B }}>{n.weatherSeverity}</span>}
                    </div>
                    <div style={{ fontSize: 13, color: "#57534e", lineHeight: 1.7, marginBottom: 8, ...B }}>{n.message}</div>
                    {n.isWeatherAlert && (
                      <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 8 }}>
                        {n.district       && <span style={{ fontSize: 11, color: "#0ea5e9", fontWeight: 600, ...B }}>📍 {n.district}</span>}
                        {n.temperature    && <span style={{ fontSize: 11, color: "#78716c", ...B }}>🌡️ {n.temperature}°C</span>}
                        {n.rainfallMm     && <span style={{ fontSize: 11, color: "#78716c", ...B }}>🌧️ {n.rainfallMm}mm</span>}
                        {n.humidityPercent && <span style={{ fontSize: 11, color: "#78716c", ...B }}>💧 {n.humidityPercent}%</span>}
                        {n.windSpeedKmph  && <span style={{ fontSize: 11, color: "#78716c", ...B }}>💨 {n.windSpeedKmph}km/h</span>}
                      </div>
                    )}
                    <div style={{ fontSize: 11, color: "#a8a29e", ...B }}>{n.createdAt ? new Date(n.createdAt).toLocaleString("en-IN") : ""}</div>
                  </div>
                  {!n.isRead && (
                    <button onClick={() => markRead(n.id)} style={{ padding: "6px 14px", borderRadius: 10, border: `2px solid ${tc.border}`, background: tc.bg, color: tc.color, fontSize: 11, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap", flexShrink: 0, ...B }}>Mark Read</button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default UserNotifications;