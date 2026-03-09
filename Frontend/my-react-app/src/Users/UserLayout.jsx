import { useEffect, useState } from "react";
import { useNavigate, useLocation, Link, Outlet } from "react-router-dom";

const G = { fontFamily: "'Cormorant Garamond', Georgia, serif" };
const B = { fontFamily: "'Plus Jakarta Sans', 'Segoe UI', sans-serif" };

// 5 text nav links (notifications moved to icon)
const NAV = [
  { path: "/user/dashboard",  label: "Dashboard",      icon: "🏠" },
  { path: "/user/classes",    label: "Browse Classes", icon: "🧘" },
  { path: "/user/bookings",   label: "My Bookings",    icon: "📋" },
  { path: "/user/shopping",   label: "Shop",           icon: "🛍️" },
  { path: "/user/weather",    label: "Weather",        icon: "🌤️" },
];

function UserLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const name     = sessionStorage.getItem("name")     || "User";
  const district = sessionStorage.getItem("district") || "";
  const initial  = name.charAt(0).toUpperCase();
  const userId   = sessionStorage.getItem("id");

  const [scrolled,     setScrolled]     = useState(false);
  const [profileOpen,  setProfileOpen]  = useState(false);
  const [notifOpen,    setNotifOpen]    = useState(false);
  const [unreadCount,  setUnreadCount]  = useState(0);
  const [recentNotifs, setRecentNotifs] = useState([]);
  const [notifLoading, setNotifLoading] = useState(false);

  const isNotifPage = location.pathname === "/user/notifications";

  useEffect(() => {
    const role = sessionStorage.getItem("role");
    if (!role || role !== "USER") navigate("/login");
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll);
    if (userId) fetchNotifCount();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Re-fetch count when location changes
  useEffect(() => { if (userId) fetchNotifCount(); }, [location.pathname]);

  const fetchNotifCount = () => {
    fetch(`http://localhost:8080/api/notifications/user/${userId}`)
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) {
          setUnreadCount(data.filter(n => !n.isRead).length);
          setRecentNotifs(data.slice(0, 5));
        }
      })
      .catch(() => {});
  };

  const fetchNotifPreview = () => {
    setNotifLoading(true);
    fetch(`http://localhost:8080/api/notifications/user/${userId}`)
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) {
          setUnreadCount(data.filter(n => !n.isRead).length);
          setRecentNotifs(data.slice(0, 5));
        }
      })
      .catch(() => {})
      .finally(() => setNotifLoading(false));
  };

  const markOneRead = (id) => {
    fetch(`http://localhost:8080/api/notifications/${id}/read`, { method: "PUT" })
      .then(() => {
        setRecentNotifs(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
        setUnreadCount(prev => Math.max(0, prev - 1));
      })
      .catch(() => {});
  };

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e) => {
      if (!e.target.closest("#profile-area")) setProfileOpen(false);
      if (!e.target.closest("#notif-area"))   setNotifOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const logout = () => { sessionStorage.clear(); navigate("/login"); };

  const TYPE_ICON = {
    BOOKING_CONFIRMED:       "📋",
    BOOKING_CANCELLED:       "❌",
    CLASS_CANCELLED:         "🚫",
    WEATHER_CLASS_CANCELLED: "🌧️",
    WEATHER_ALERT:           "🌦️",
    ADMIN_REPORT:            "📊",
    CLASS_RESCHEDULED:       "🔄",
  };

  return (
    <div style={{ ...B, minHeight: "100vh", background: "linear-gradient(160deg,#fffbeb 0%,#fefce8 50%,#fff7ed 100%)" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,600;0,700;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        a { text-decoration: none; }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: #fffbeb; }
        ::-webkit-scrollbar-thumb { background: linear-gradient(180deg,#f59e0b,#d97706); border-radius: 10px; }
        @keyframes fadeDown  { from{opacity:0;transform:translateY(-12px)} to{opacity:1;transform:translateY(0)} }
        @keyframes fadeUp    { from{opacity:0;transform:translateY(20px)}  to{opacity:1;transform:translateY(0)} }
        @keyframes popIn     { from{opacity:0;transform:scale(0.88) translateY(-8px)} to{opacity:1;transform:scale(1) translateY(0)} }
        @keyframes bellRing  { 0%{transform:rotate(0)} 15%{transform:rotate(18deg)} 30%{transform:rotate(-16deg)} 45%{transform:rotate(12deg)} 60%{transform:rotate(-8deg)} 75%{transform:rotate(4deg)} 100%{transform:rotate(0)} }
        @keyframes pulse     { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.4;transform:scale(0.65)} }
        .nav-link-u:hover    { background: rgba(255,255,255,0.20) !important; }
        .pmenu-u:hover       { background: #fffbeb !important; }
        .notif-item:hover    { background: #fffbeb !important; }
      `}</style>

      {/* ══════ NAVBAR ══════ */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 300,
        height: 66, padding: "0 28px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        background: scrolled
          ? "linear-gradient(135deg,#78350f 0%,#92400e 50%,#b45309 100%)"
          : "linear-gradient(135deg,#b45309 0%,#d97706 55%,#f59e0b 100%)",
        boxShadow: scrolled ? "0 6px 32px rgba(120,53,15,0.48)" : "0 2px 20px rgba(180,83,9,0.30)",
        transition: "all 0.3s ease",
        animation: "fadeDown 0.5s ease both",
      }}>

        {/* ── LEFT: Logo ── */}
        <Link to="/user/dashboard" style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
          <div style={{ width: 38, height: 38, borderRadius: 12, background: "rgba(255,255,255,0.18)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, border: "1.5px solid rgba(255,255,255,0.30)" }}>🧘‍♀️</div>
          <div>
            <div style={{ fontSize: 17, fontWeight: 700, color: "#fff", ...G, lineHeight: 1.1 }}>
              Smart<span style={{ color: "#fde68a" }}>Yoga</span>
            </div>
            <div style={{ fontSize: 8, letterSpacing: 3, color: "rgba(255,255,255,0.55)", fontWeight: 700, ...B }}>USER PORTAL</div>
          </div>
        </Link>

        {/* ── RIGHT: 5 nav + district + notif bell + profile ── */}
        <div style={{ display: "flex", alignItems: "center", gap: 3 }}>

          {/* 5 Nav Links */}
          {NAV.map(link => {
            const isActive = location.pathname === link.path;
            return (
              <Link key={link.path} to={link.path} className="nav-link-u" style={{
                padding: "7px 11px", borderRadius: 10,
                fontSize: 12.5, fontWeight: isActive ? 700 : 500,
                color: isActive ? "#d97706" : "rgba(255,255,255,0.93)",
                background: isActive ? "#fff" : "transparent",
                transition: "all 0.2s", ...B,
                display: "flex", alignItems: "center", gap: 5,
              }}>
                <span style={{ fontSize: 13 }}>{link.icon}</span>
                {link.label}
              </Link>
            );
          })}

          <div style={{ width: 1, height: 26, background: "rgba(255,255,255,0.28)", margin: "0 6px" }} />

          {/* District */}
          {district && (
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.85)", fontWeight: 600, padding: "5px 11px", borderRadius: 8, background: "rgba(255,255,255,0.14)", border: "1px solid rgba(255,255,255,0.24)", ...B, whiteSpace: "nowrap" }}>
              📍 {district}
            </div>
          )}

          <div style={{ width: 1, height: 26, background: "rgba(255,255,255,0.28)", margin: "0 6px" }} />

          {/* ── 🔔 NOTIFICATION BELL ICON ── */}
          <div id="notif-area" style={{ position: "relative" }}>
            <div
              onClick={() => { setNotifOpen(p => !p); if (!notifOpen) fetchNotifPreview(); setProfileOpen(false); }}
              title="Notifications"
              style={{
                width: 40, height: 40, borderRadius: "50%",
                background: isNotifPage || notifOpen ? "#fff" : "rgba(255,255,255,0.15)",
                display: "flex", alignItems: "center", justifyContent: "center",
                cursor: "pointer", position: "relative",
                border: isNotifPage || notifOpen ? "2.5px solid #fff" : "1.5px solid rgba(255,255,255,0.35)",
                transition: "all 0.22s",
              }}
              onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.28)"; }}
              onMouseLeave={e => { if (!notifOpen && !isNotifPage) e.currentTarget.style.background = "rgba(255,255,255,0.15)"; }}
            >
              {/* Bell SVG */}
              <svg
                width="20" height="20" viewBox="0 0 24 24" fill="none"
                stroke={isNotifPage || notifOpen ? "#d97706" : "#fff"}
                strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"
                style={{ animation: unreadCount > 0 ? "bellRing 1.2s ease 0.5s" : "none" }}
              >
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>

              {/* Unread Badge */}
              {unreadCount > 0 && (
                <div style={{
                  position: "absolute", top: -2, right: -2,
                  minWidth: 18, height: 18, borderRadius: 9,
                  background: "#ef4444", color: "#fff",
                  fontSize: 10, fontWeight: 800,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  border: "2px solid #b45309",
                  padding: "0 4px",
                  animation: "pulse 2.5s infinite",
                  ...B,
                }}>{unreadCount > 99 ? "99+" : unreadCount}</div>
              )}
            </div>

            {/* ── Notification Dropdown Panel ── */}
            {notifOpen && (
              <div style={{
                position: "absolute", top: 50, right: 0,
                width: 340, borderRadius: 20,
                background: "#fff",
                border: "2px solid #fde68a",
                boxShadow: "0 22px 55px rgba(180,83,9,0.18), 0 6px 18px rgba(0,0,0,0.10)",
                overflow: "hidden",
                animation: "popIn 0.22s cubic-bezier(.22,1,.36,1) both",
                zIndex: 400,
              }}>
                {/* Panel Header */}
                <div style={{ padding: "16px 20px", background: "linear-gradient(135deg,#fffbeb,#fef3c7)", borderBottom: "1.5px solid #fde68a", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 800, color: "#1c1917", ...B }}>
                      🔔 Notifications
                    </div>
                    <div style={{ fontSize: 11, color: "#92400e", marginTop: 2, ...B }}>
                      {unreadCount > 0 ? <span style={{ color: "#d97706", fontWeight: 700 }}>{unreadCount} unread</span> : "All caught up ✅"}
                    </div>
                  </div>
                  <button
                    onClick={() => { setNotifOpen(false); navigate("/user/notifications"); }}
                    style={{ padding: "5px 12px", borderRadius: 9, border: "2px solid #fcd34d", background: "#fff", color: "#d97706", fontSize: 11, fontWeight: 700, cursor: "pointer", ...B }}
                  >See All</button>
                </div>

                {/* Notification List */}
                <div style={{ maxHeight: 320, overflowY: "auto" }}>
                  {notifLoading ? (
                    <div style={{ padding: "24px", textAlign: "center", color: "#a8a29e", fontSize: 13, ...B }}>Loading…</div>
                  ) : recentNotifs.length === 0 ? (
                    <div style={{ padding: "32px 20px", textAlign: "center" }}>
                      <div style={{ fontSize: 36, marginBottom: 8 }}>🔔</div>
                      <div style={{ fontSize: 13, color: "#a8a29e", ...B }}>No notifications yet</div>
                    </div>
                  ) : recentNotifs.map((n, i) => {
                    const icon = TYPE_ICON[n.notificationType] || "📬";
                    return (
                      <div key={i} className="notif-item" style={{
                        padding: "13px 18px",
                        borderBottom: i < recentNotifs.length - 1 ? "1px solid #fffbeb" : "none",
                        display: "flex", gap: 12, alignItems: "flex-start",
                        background: n.isRead ? "transparent" : "#fffdf7",
                        cursor: "pointer", transition: "background 0.15s",
                      }}
                        onClick={() => { if (!n.isRead) markOneRead(n.id); }}
                      >
                        {/* Icon + unread dot */}
                        <div style={{ position: "relative", flexShrink: 0 }}>
                          <div style={{ width: 36, height: 36, borderRadius: 11, background: n.isRead ? "#f5f5f4" : "#fffbeb", border: `1.5px solid ${n.isRead ? "#e7e5e0" : "#fcd34d"}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>{icon}</div>
                          {!n.isRead && (
                            <div style={{ position: "absolute", top: -3, right: -3, width: 10, height: 10, borderRadius: "50%", background: "#ef4444", border: "2px solid #fff", animation: "pulse 2s infinite" }} />
                          )}
                        </div>

                        {/* Text */}
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: 12, fontWeight: n.isRead ? 600 : 800, color: "#1c1917", marginBottom: 3, ...B, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{n.title}</div>
                          <div style={{ fontSize: 11, color: "#78716c", lineHeight: 1.5, ...B, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>{n.message}</div>
                          <div style={{ fontSize: 10, color: "#d97706", marginTop: 4, fontWeight: 600, ...B }}>
                            {n.createdAt ? new Date(n.createdAt).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : ""}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Footer */}
                <div style={{ padding: "12px 18px", background: "#fffbeb", borderTop: "1.5px solid #fde68a", textAlign: "center" }}>
                  <button onClick={() => { setNotifOpen(false); navigate("/user/notifications"); }} style={{ fontSize: 12, fontWeight: 700, color: "#d97706", background: "none", border: "none", cursor: "pointer", ...B }}>
                    View all notifications →
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* ── Profile Avatar ── */}
          <div id="profile-area" style={{ position: "relative", marginLeft: 4 }}>
            <div
              onClick={() => { setProfileOpen(p => !p); setNotifOpen(false); }}
              title={name}
              style={{
                width: 38, height: 38, borderRadius: "50%",
                background: profileOpen ? "linear-gradient(135deg,#fff,#fef3c7)" : "linear-gradient(135deg,#fef3c7,#fbbf24)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 15, fontWeight: 800,
                color: profileOpen ? "#d97706" : "#78350f",
                cursor: "pointer",
                border: profileOpen ? "2.5px solid #fff" : "2.5px solid rgba(255,255,255,0.55)",
                boxShadow: profileOpen ? "0 0 0 3px rgba(251,191,36,0.50), 0 4px 16px rgba(0,0,0,0.18)" : "0 2px 8px rgba(0,0,0,0.18)",
                transition: "all 0.22s", userSelect: "none", flexShrink: 0,
              }}
              onMouseEnter={e => { if (!profileOpen) e.currentTarget.style.transform = "scale(1.1)"; }}
              onMouseLeave={e => { if (!profileOpen) e.currentTarget.style.transform = "scale(1)"; }}
            >{initial}</div>

            {/* Profile Dropdown */}
            {profileOpen && (
              <div style={{ position: "absolute", top: 48, right: 0, width: 252, borderRadius: 20, background: "#fff", border: "2px solid #fde68a", boxShadow: "0 22px 55px rgba(180,83,9,0.18), 0 6px 18px rgba(0,0,0,0.10)", overflow: "hidden", animation: "popIn 0.22s cubic-bezier(.22,1,.36,1) both", zIndex: 400 }}>
                {/* Header */}
                <div style={{ padding: "20px", background: "linear-gradient(135deg,#fffbeb,#fef3c7)", borderBottom: "1.5px solid #fde68a" }}>
                  <div style={{ width: 50, height: 50, borderRadius: "50%", background: "linear-gradient(135deg,#fbbf24,#d97706)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, fontWeight: 800, color: "#fff", marginBottom: 10, boxShadow: "0 4px 16px rgba(217,119,6,0.40)" }}>{initial}</div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: "#1c1917", ...B }}>{name}</div>
                  <div style={{ fontSize: 11, color: "#92400e", marginTop: 3, ...B }}>{sessionStorage.getItem("email") || ""}</div>
                  {district && <div style={{ display: "inline-flex", alignItems: "center", gap: 4, marginTop: 7, padding: "3px 10px", borderRadius: 20, background: "#fde68a", fontSize: 10, color: "#78350f", fontWeight: 700, ...B }}>📍 {district}</div>}
                </div>

                {/* Menu items */}
                <div style={{ padding: "8px" }}>
                  {[
                    { icon: "👤", label: "My Profile",    sub: "View & edit your info",    path: "/user/profile" },
                    { icon: "📋", label: "My Bookings",   sub: "View your class bookings", path: "/user/bookings" },
                    { icon: "🛍️", label: "Yoga Shop",     sub: "Browse yoga essentials",   path: "/user/shopping" },
                  ].map((item, i) => (
                    <div key={i} className="pmenu-u" onClick={() => { setProfileOpen(false); navigate(item.path); }} style={{ padding: "10px 14px", borderRadius: 11, cursor: "pointer", display: "flex", alignItems: "center", gap: 12, transition: "background 0.15s", ...B }}>
                      <span style={{ fontSize: 18 }}>{item.icon}</span>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 700, color: "#1c1917" }}>{item.label}</div>
                        <div style={{ fontSize: 10, color: "#a8a29e", marginTop: 1 }}>{item.sub}</div>
                      </div>
                    </div>
                  ))}
                  <div style={{ height: 1, background: "#fef3c7", margin: "6px 8px" }} />
                  <div className="pmenu-u" onClick={logout} style={{ padding: "10px 14px", borderRadius: 11, cursor: "pointer", display: "flex", alignItems: "center", gap: 12, transition: "background 0.15s", ...B }}>
                    <span style={{ fontSize: 18 }}>🚪</span>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "#ef4444" }}>Sign Out</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </nav>

      <div style={{ paddingTop: 66, minHeight: "100vh" }}><Outlet /></div>

      <footer style={{ padding: "18px 40px", display: "flex", alignItems: "center", justifyContent: "space-between", background: "linear-gradient(135deg,#78350f,#92400e,#b45309)", flexWrap: "wrap", gap: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 20 }}>🧘‍♀️</span>
          <span style={{ fontSize: 13, color: "rgba(255,255,255,0.85)", fontWeight: 600, ...B }}>© {new Date().getFullYear()} SmartYoga Platform</span>
        </div>
        <span style={{ fontSize: 12, color: "rgba(255,255,255,0.50)", ...B }}>Find your peace · Book your class · Grow every day 🌿</span>
      </footer>
    </div>
  );
}

export default UserLayout;