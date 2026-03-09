import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const G = { fontFamily: "'Playfair Display', Georgia, serif" };
const B = { fontFamily: "'DM Sans', 'Segoe UI', sans-serif" };
const API = "http://localhost:8080";

const alertIcon = {
  HEAVY_RAIN: "🌧️", EXTREME_HEAT: "🌡️", THUNDERSTORM: "⛈️",
  FLOOD_WARNING: "🌊", STRONG_WIND: "💨", GENERAL_WEATHER: "🌦️",
};

const severityColor = {
  LOW: "#059669", MODERATE: "#d97706", HIGH: "#ef4444", EXTREME: "#7c3aed",
};

const notifTypeIcon = {
  USER_REGISTERED: "🌿", ADMIN_REGISTERED: "🧘‍♀️", WEATHER_ALERT: "🌦️",
  BOOKING_CONFIRMED: "✅", BOOKING_CANCELLED: "❌", CLASS_CANCELLED: "🚫",
  WEATHER_CLASS_CANCELLED: "⛈️", CLASS_RESCHEDULED: "📅", ADMIN_REPORT: "📢",
};

export default function SuperAdminDashboard() {
  const navigate = useNavigate();
  const [users,         setUsers]         = useState([]);
  const [admins,        setAdmins]        = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [classes,       setClasses]       = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [error,         setError]         = useState("");

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    setLoading(true); setError("");
    try {
      // Real API calls — GET /api/superadmin/users, /admins, /notifications/superadmin
      const [u, a, n, c] = await Promise.all([
        axios.get(`${API}/api/superadmin/users`),
        axios.get(`${API}/api/superadmin/admins`),
        axios.get(`${API}/api/notifications/superadmin`),
        axios.get(`${API}/api/classes`),
      ]);
      setUsers(Array.isArray(u.data) ? u.data : []);
      setAdmins(Array.isArray(a.data) ? a.data : []);
      setNotifications(Array.isArray(n.data) ? n.data : []);
      setClasses(Array.isArray(c.data) ? c.data : []);
    } catch {
      setError("Cannot reach backend at localhost:8080. Make sure Spring Boot is running.");
    } finally {
      setLoading(false);
    }
  };

  // ── Derived data ─────────────────────────────────────────────────────────
  const weatherAlerts  = notifications.filter(n => n.isWeatherAlert);
  const unreadCount    = notifications.filter(n => !n.isRead).length;
  const activeUsers    = users.filter(u => u.status === "ACTIVE").length;
  const activeAdmins   = admins.filter(a => a.status === "ACTIVE").length;
  const suspendedTotal = [...users, ...admins].filter(x => x.status === "SUSPENDED").length;

  const recentRegs = [
    ...users.map(u  => ({ ...u, _type: "User" })),
    ...admins.map(a => ({ ...a, _type: "Studio Admin" })),
  ].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)).slice(0, 6);

  const recentNotifs = notifications.slice(0, 5);

  // ── Stats cards ──────────────────────────────────────────────────────────
  const stats = [
    {
      label: "Total Members", value: users.length,
      sub: `${activeUsers} active`, icon: "🌿",
      color: "#7c3aed", bg: "#f5f3ff", border: "#c4b5fd",
      path: "/superadmin/users",
    },
    {
      label: "Studio Admins", value: admins.length,
      sub: `${activeAdmins} active`, icon: "🧘‍♀️",
      color: "#059669", bg: "#ecfdf5", border: "#6ee7b7",
      path: "/superadmin/admins",
    },
    {
      label: "Weather Alerts", value: weatherAlerts.length,
      sub: "district reports", icon: "🌦️",
      color: "#0ea5e9", bg: "#e0f2fe", border: "#7dd3fc",
      path: "/superadmin/notifications",
    },
    {
      label: "Total Classes", value: classes.length,
      sub: "across all studios", icon: "🧘",
      color: "#059669", bg: "#ecfdf5", border: "#6ee7b7",
      path: "/superadmin/notifications",
    },
  ];

  // ── Quick links ───────────────────────────────────────────────────────────
  const quickLinks = [
    {
      icon: "👥", label: "Manage Users",
      desc: "View, suspend or activate members",
      path: "/superadmin/users",
      badge: users.length,
      color: "#7c3aed", bg: "#f5f3ff", border: "#c4b5fd",
    },
    {
      icon: "🧘‍♀️", label: "Manage Admins",
      desc: "Studio admin accounts & permissions",
      path: "/superadmin/admins",
      badge: admins.length,
      color: "#059669", bg: "#ecfdf5", border: "#6ee7b7",
    },
    {
      icon: "🔔", label: "Notifications",
      desc: "All alerts, bookings & weather reports",
      path: "/superadmin/notifications",
      badge: unreadCount,
      color: "#d97706", bg: "#fffbeb", border: "#fcd34d",
    },
    {
      icon: "🌦️", label: "Weather Reports",
      desc: "District-level weather alert history",
      path: "/superadmin/notifications",
      badge: weatherAlerts.length,
      color: "#0ea5e9", bg: "#e0f2fe", border: "#7dd3fc",
    },
  ];

  const Skeleton = () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {[1,2,3].map(i => (
        <div key={i} style={{ height: 64, borderRadius: 12, background: "linear-gradient(90deg,#f0eeff,#e8e0ff,#f0eeff)", backgroundSize: "200% 100%", animation: "shimmer 1.4s infinite" }} />
      ))}
    </div>
  );

  return (
    <div style={{ padding: "36px 44px", maxWidth: 1240, margin: "0 auto" }}>
      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }
        @keyframes pulse  { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.4;transform:scale(0.75)} }
        @keyframes shimmer{ 0%{background-position:200% 0} 100%{background-position:-200% 0} }
        @keyframes toastIn{ from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
      `}</style>

      {/* ── HEADER ──────────────────────────────────────────────────────────── */}
      <div style={{ marginBottom: 32, animation: "fadeUp 0.5s ease both" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <div style={{ fontSize: 11, letterSpacing: 2.5, color: "#7c3aed", fontWeight: 700, marginBottom: 6, ...B }}>
              SUPER ADMIN PANEL
            </div>
            <h1 style={{ fontSize: 32, fontWeight: 900, color: "#1c1917", lineHeight: 1.1, ...G }}>
              Dashboard Overview
            </h1>
            <p style={{ fontSize: 14, color: "#78716c", marginTop: 6, ...B }}>
              Welcome back! Platform status at a glance.
            </p>
          </div>
          <button
            onClick={fetchAll}
            style={{ padding: "11px 22px", borderRadius: 12, border: "2px solid #c4b5fd", background: "#f5f3ff", color: "#7c3aed", fontSize: 13, fontWeight: 700, cursor: "pointer", transition: "all 0.2s", display: "flex", alignItems: "center", gap: 6, ...B }}
            onMouseEnter={e => e.currentTarget.style.background = "#ede9fe"}
            onMouseLeave={e => e.currentTarget.style.background = "#f5f3ff"}
          >
            🔄 Refresh
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div style={{ padding: "14px 18px", borderRadius: 14, background: "#fef2f2", border: "2px solid #fca5a5", color: "#ef4444", fontSize: 13, fontWeight: 600, marginBottom: 28, display: "flex", alignItems: "center", gap: 10, ...B }}>
          ⚠️ {error}
        </div>
      )}

      {/* ── STATS ROW ────────────────────────────────────────────────────────── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 20, marginBottom: 32 }}>
        {stats.map((s, i) => (
          <div
            key={i}
            onClick={() => navigate(s.path)}
            style={{ padding: "26px 22px", borderRadius: 22, background: s.bg, border: `2px solid ${s.border}`, animation: `fadeUp 0.5s ease ${i * 70}ms both`, boxShadow: `0 4px 20px ${s.color}14`, cursor: "pointer", transition: "all 0.25s" }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = `0 14px 36px ${s.color}22`; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = `0 4px 20px ${s.color}14`; }}
          >
            <div style={{ fontSize: 34, marginBottom: 14 }}>{s.icon}</div>
            <div style={{ fontSize: 36, fontWeight: 900, color: s.color, lineHeight: 1, ...G }}>
              {loading ? <span style={{ fontSize: 22, opacity: 0.4 }}>—</span> : s.value}
            </div>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#374151", marginTop: 8, ...B }}>{s.label}</div>
            <div style={{ fontSize: 11, color: "#78716c", marginTop: 3, ...B }}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* ── QUICK LINKS ──────────────────────────────────────────────────────── */}
      <div style={{ marginBottom: 36 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <div style={{ fontSize: 11, letterSpacing: 2.5, color: "#7c3aed", fontWeight: 700, ...B }}>QUICK LINKS</div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16 }}>
          {quickLinks.map((q, i) => (
            <div
              key={i}
              onClick={() => navigate(q.path)}
              style={{ padding: "26px 22px", borderRadius: 20, background: q.bg, border: `2px solid ${q.border}`, cursor: "pointer", transition: "all 0.25s", position: "relative", animation: `fadeUp 0.5s ease ${i * 90 + 250}ms both` }}
              onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-6px)"; e.currentTarget.style.boxShadow = `0 16px 40px ${q.color}28`; }}
              onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none"; }}
            >
              {/* Badge */}
              {!loading && q.badge > 0 && (
                <div style={{ position: "absolute", top: 16, right: 16, minWidth: 24, height: 24, borderRadius: 12, background: q.color, color: "#fff", fontSize: 11, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", padding: "0 7px", boxShadow: `0 2px 8px ${q.color}55`, ...B }}>
                  {q.badge}
                </div>
              )}
              <div style={{ fontSize: 36, marginBottom: 14 }}>{q.icon}</div>
              <div style={{ fontSize: 15, fontWeight: 800, color: q.color, marginBottom: 6, ...G }}>{q.label}</div>
              <div style={{ fontSize: 12, color: "#78716c", lineHeight: 1.65, marginBottom: 14, ...B }}>{q.desc}</div>
              <div style={{ fontSize: 12, color: q.color, fontWeight: 700, display: "flex", alignItems: "center", gap: 4, ...B }}>
                Go to {q.label} <span style={{ fontSize: 14 }}>→</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── BOTTOM GRID ──────────────────────────────────────────────────────── */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28, marginBottom: 36 }}>

        {/* Recent Registrations */}
        <div style={{ animation: "fadeUp 0.5s ease 400ms both" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div style={{ fontSize: 11, letterSpacing: 2, color: "#7c3aed", fontWeight: 700, ...B }}>RECENT REGISTRATIONS</div>
            <button onClick={() => navigate("/superadmin/users")} style={{ padding: "5px 14px", borderRadius: 8, border: "2px solid #c4b5fd", background: "#f5f3ff", color: "#7c3aed", fontSize: 11, fontWeight: 700, cursor: "pointer", ...B }}>View All →</button>
          </div>
          <div style={{ borderRadius: 20, border: "2px solid #ede9fe", background: "#fff", overflow: "hidden", boxShadow: "0 4px 20px rgba(124,58,237,0.06)" }}>
            {loading ? (
              <div style={{ padding: 24 }}><Skeleton /></div>
            ) : recentRegs.length === 0 ? (
              <div style={{ padding: 32, textAlign: "center", color: "#a8a29e", fontSize: 14, ...B }}>No registrations yet</div>
            ) : recentRegs.map((r, i) => (
              <div
                key={i}
                style={{ padding: "14px 18px", borderBottom: i < recentRegs.length - 1 ? "1px solid #f5f3ff" : "none", display: "flex", alignItems: "center", gap: 12, transition: "background 0.18s" }}
                onMouseEnter={e => e.currentTarget.style.background = "#faf8ff"}
                onMouseLeave={e => e.currentTarget.style.background = "transparent"}
              >
                <div style={{ width: 40, height: 40, borderRadius: 12, background: r._type === "User" ? "#fffbeb" : "#f5f3ff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>
                  {r._type === "User" ? "🌿" : "🧘‍♀️"}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "#1c1917", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", ...B }}>{r.name}</div>
                  <div style={{ fontSize: 11, color: "#78716c", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", ...B }}>{r.email}</div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4, flexShrink: 0 }}>
                  <span style={{ padding: "2px 9px", borderRadius: 20, fontSize: 10, fontWeight: 700, background: r._type === "User" ? "#fffbeb" : "#f5f3ff", color: r._type === "User" ? "#d97706" : "#7c3aed", ...B }}>{r._type}</span>
                  <span style={{ padding: "2px 9px", borderRadius: 20, fontSize: 10, fontWeight: 700, background: r.status === "ACTIVE" ? "#ecfdf5" : "#fef2f2", color: r.status === "ACTIVE" ? "#059669" : "#ef4444", ...B }}>{r.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Notifications */}
        <div style={{ animation: "fadeUp 0.5s ease 480ms both" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ fontSize: 11, letterSpacing: 2, color: "#d97706", fontWeight: 700, ...B }}>RECENT NOTIFICATIONS</div>
              {unreadCount > 0 && (
                <div style={{ display: "flex", alignItems: "center", gap: 5, padding: "2px 8px", borderRadius: 20, background: "#fef2f2", border: "1.5px solid #fca5a5" }}>
                  <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#ef4444", animation: "pulse 2s infinite" }} />
                  <span style={{ fontSize: 10, color: "#ef4444", fontWeight: 700, ...B }}>{unreadCount} new</span>
                </div>
              )}
            </div>
            <button onClick={() => navigate("/superadmin/notifications")} style={{ padding: "5px 14px", borderRadius: 8, border: "2px solid #fcd34d", background: "#fffbeb", color: "#d97706", fontSize: 11, fontWeight: 700, cursor: "pointer", ...B }}>View All →</button>
          </div>
          <div style={{ borderRadius: 20, border: "2px solid #fef3c7", background: "#fff", overflow: "hidden", boxShadow: "0 4px 20px rgba(217,119,6,0.06)" }}>
            {loading ? (
              <div style={{ padding: 24 }}><Skeleton /></div>
            ) : recentNotifs.length === 0 ? (
              <div style={{ padding: 32, textAlign: "center", color: "#a8a29e", fontSize: 14, ...B }}>No notifications yet</div>
            ) : recentNotifs.map((n, i) => (
              <div
                key={i}
                style={{ padding: "14px 18px", borderBottom: i < recentNotifs.length - 1 ? "1px solid #fffbeb" : "none", display: "flex", alignItems: "flex-start", gap: 12, transition: "background 0.18s", background: !n.isRead ? "#fffef7" : "transparent" }}
                onMouseEnter={e => e.currentTarget.style.background = "#fffdf2"}
                onMouseLeave={e => e.currentTarget.style.background = !n.isRead ? "#fffef7" : "transparent"}
              >
                <div style={{ width: 36, height: 36, borderRadius: 10, background: n.isWeatherAlert ? "#e0f2fe" : "#f5f3ff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>
                  {n.isWeatherAlert ? (alertIcon[n.alertType] || "🌦️") : (notifTypeIcon[n.notificationType] || "🔔")}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 2 }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: "#1c1917", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", ...B }}>{n.title}</span>
                    {!n.isRead && <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#7c3aed", flexShrink: 0, display: "inline-block" }} />}
                  </div>
                  <div style={{ fontSize: 11, color: "#78716c", lineHeight: 1.5, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", ...B }}>{n.message}</div>
                  {n.district && <div style={{ fontSize: 10, color: "#0ea5e9", fontWeight: 600, marginTop: 3, ...B }}>📍 {n.district}</div>}
                </div>
                <div style={{ fontSize: 10, color: "#a8a29e", whiteSpace: "nowrap", flexShrink: 0, ...B }}>
                  {n.createdAt ? new Date(n.createdAt).toLocaleDateString() : "—"}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── ALL CLASSES ──────────────────────────────────────────────────────── */}
      <div style={{ marginBottom: 36, animation: "fadeUp 0.5s ease 520ms both" }}>
        <div style={{ fontSize: 11, letterSpacing: 2, color: "#059669", fontWeight: 700, marginBottom: 14, ...B }}>ALL YOGA CLASSES</div>
        {loading ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14 }}>
            {[1,2,3].map(i => <div key={i} style={{ height: 160, borderRadius: 18, background: "linear-gradient(90deg,#f0fdf4,#d1fae5,#f0fdf4)", backgroundSize: "200% 100%", animation: "shimmer 1.4s infinite" }} />)}
          </div>
        ) : classes.length === 0 ? (
          <div style={{ padding: "28px 24px", borderRadius: 18, background: "#ecfdf5", border: "2px solid #6ee7b7", textAlign: "center", color: "#059669", fontSize: 13, fontWeight: 600, ...B }}>
            🧘 No classes created yet
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14 }}>
            {classes.map((c, i) => {
              const statusStyle = {
                SCHEDULED: { bg: "#ecfdf5", color: "#059669", border: "#6ee7b7" },
                ONGOING:   { bg: "#e0f2fe", color: "#0ea5e9", border: "#7dd3fc" },
                COMPLETED: { bg: "#f5f5f4", color: "#78716c", border: "#e7e5e0" },
                CANCELLED: { bg: "#fef2f2", color: "#ef4444", border: "#fca5a5" },
              }[c.status] || { bg: "#f5f5f4", color: "#78716c", border: "#e7e5e0" };
              const booked = (c.totalCapacity || 0) - (c.availableSpots ?? c.totalCapacity ?? 0);
              return (
                <div key={c.id || i} style={{ padding: "18px 20px", borderRadius: 18, background: "#fff", border: "2px solid #d1fae5", borderTop: `4px solid ${statusStyle.color}`, transition: "all 0.22s", boxShadow: "0 2px 10px rgba(5,150,105,0.06)" }}
                  onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 12px 28px rgba(5,150,105,0.12)"; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 2px 10px rgba(5,150,105,0.06)"; }}
                >
                  {/* Title row */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                    <div style={{ flex: 1, paddingRight: 8 }}>
                      <div style={{ fontSize: 14, fontWeight: 700, color: "#1c1917", marginBottom: 2, ...G }}>{c.className}</div>
                      <div style={{ fontSize: 11, color: "#78716c", ...B }}>👤 {c.instructorName || "—"}</div>
                    </div>
                    <span style={{ padding: "3px 9px", borderRadius: 20, fontSize: 10, fontWeight: 700, background: statusStyle.bg, color: statusStyle.color, border: `1px solid ${statusStyle.border}`, flexShrink: 0, ...B }}>
                      {c.status}
                    </span>
                  </div>

                  {/* Details grid */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 5, marginBottom: 10 }}>
                    {[
                      { icon: "🧘", val: (c.classType || "—").replace(/_/g," ") },
                      { icon: "📶", val: (c.level     || "—").replace(/_/g," ") },
                      { icon: "📅", val: c.classDate  || "TBD" },
                      { icon: "⏰", val: c.startTime && c.endTime ? `${c.startTime} – ${c.endTime}` : c.startTime || "TBD" },
                      { icon: "💰", val: c.fee != null ? `₹${c.fee}` : "—" },
                      { icon: "📍", val: c.district   || "—" },
                    ].map((item, j) => (
                      <div key={j} style={{ padding: "4px 8px", borderRadius: 7, background: "#f0fdf4", display: "flex", alignItems: "center", gap: 5 }}>
                        <span style={{ fontSize: 10 }}>{item.icon}</span>
                        <span style={{ fontSize: 10, color: "#374151", fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", ...B }}>{item.val}</span>
                      </div>
                    ))}
                  </div>

                  {/* Capacity bar */}
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                      <span style={{ fontSize: 10, color: "#6b7280", ...B }}>Capacity</span>
                      <span style={{ fontSize: 10, fontWeight: 700, color: "#059669", ...B }}>{booked} / {c.totalCapacity}</span>
                    </div>
                    <div style={{ height: 4, borderRadius: 99, background: "#d1fae5", overflow: "hidden" }}>
                      <div style={{ height: "100%", borderRadius: 99, background: "linear-gradient(90deg,#059669,#047857)", width: c.totalCapacity ? `${Math.min(100,(booked/c.totalCapacity)*100)}%` : "0%", transition: "width 0.6s ease" }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── WEATHER ALERTS ───────────────────────────────────────────────────── */}
      <div style={{ animation: "fadeUp 0.5s ease 550ms both" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ fontSize: 11, letterSpacing: 2, color: "#0ea5e9", fontWeight: 700, ...B }}>WEATHER ALERTS</div>
            {!loading && weatherAlerts.length > 0 && (
              <div style={{ display: "flex", alignItems: "center", gap: 5, padding: "2px 8px", borderRadius: 20, background: "#fef2f2", border: "1.5px solid #fca5a5" }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#ef4444", animation: "pulse 2s infinite" }} />
                <span style={{ fontSize: 10, color: "#ef4444", fontWeight: 700, ...B }}>{weatherAlerts.length} active</span>
              </div>
            )}
          </div>
          <button onClick={() => navigate("/superadmin/notifications")} style={{ padding: "5px 14px", borderRadius: 8, border: "2px solid #7dd3fc", background: "#e0f2fe", color: "#0ea5e9", fontSize: 11, fontWeight: 700, cursor: "pointer", ...B }}>View All →</button>
        </div>

        {loading ? (
          <Skeleton />
        ) : weatherAlerts.length === 0 ? (
          <div style={{ padding: "22px 28px", borderRadius: 18, background: "#f0f9ff", border: "2px solid #bae6fd", textAlign: "center", color: "#0ea5e9", fontWeight: 600, fontSize: 14, ...B }}>
            ☀️ No weather alerts right now — all districts clear!
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: weatherAlerts.length === 1 ? "1fr" : "1fr 1fr", gap: 14 }}>
            {weatherAlerts.slice(0, 4).map((w, i) => (
              <div
                key={i}
                style={{ padding: "18px 22px", borderRadius: 18, background: "#fff", border: "2px solid #bae6fd", display: "flex", alignItems: "flex-start", gap: 14, boxShadow: "0 3px 14px rgba(14,165,233,0.09)", transition: "all 0.2s" }}
                onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "0 10px 28px rgba(14,165,233,0.15)"; }}
                onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 3px 14px rgba(14,165,233,0.09)"; }}
              >
                <div style={{ width: 48, height: 48, borderRadius: 14, background: "#e0f2fe", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, flexShrink: 0 }}>
                  {alertIcon[w.alertType] || "🌦️"}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4, flexWrap: "wrap" }}>
                    <span style={{ fontSize: 14, fontWeight: 700, color: "#1c1917", ...B }}>{w.title}</span>
                    {w.weatherSeverity && (
                      <span style={{ padding: "2px 9px", borderRadius: 20, background: (severityColor[w.weatherSeverity] || "#78716c") + "22", color: severityColor[w.weatherSeverity] || "#78716c", fontSize: 10, fontWeight: 800, ...B }}>
                        {w.weatherSeverity}
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 12, color: "#57534e", lineHeight: 1.6, marginBottom: 8, ...B }}>{w.message}</div>
                  <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
                    {w.district    && <span style={{ fontSize: 11, color: "#0ea5e9", fontWeight: 600, ...B }}>📍 {w.district}</span>}
                    {w.temperature && <span style={{ fontSize: 11, color: "#78716c", ...B }}>🌡️ {w.temperature}°C</span>}
                    {w.rainfallMm  && <span style={{ fontSize: 11, color: "#78716c", ...B }}>🌧️ {w.rainfallMm}mm</span>}
                    {w.windSpeedKmph && <span style={{ fontSize: 11, color: "#78716c", ...B }}>💨 {w.windSpeedKmph} km/h</span>}
                  </div>
                </div>
                <div style={{ fontSize: 10, color: "#a8a29e", whiteSpace: "nowrap", flexShrink: 0, ...B }}>
                  {w.createdAt ? new Date(w.createdAt).toLocaleString() : ""}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}