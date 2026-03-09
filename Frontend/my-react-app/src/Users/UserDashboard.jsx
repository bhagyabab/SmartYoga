import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const G   = { fontFamily: "'Cormorant Garamond', Georgia, serif" };
const B   = { fontFamily: "'Plus Jakarta Sans', 'Segoe UI', sans-serif" };
const API = "http://localhost:8080";

const STATUS_COLOR = {
  CONFIRMED:  { bg: "#fffbeb", color: "#d97706", border: "#fcd34d" },
  CANCELLED:  { bg: "#fef2f2", color: "#ef4444", border: "#fca5a5" },
  WAITLISTED: { bg: "#f5f3ff", color: "#7c3aed", border: "#c4b5fd" },
  ATTENDED:   { bg: "#e0f2fe", color: "#0ea5e9", border: "#7dd3fc" },
  NO_SHOW:    { bg: "#f5f5f4", color: "#78716c", border: "#e7e5e0" },
};

const TIPS = [
  "Breathe deeply — each breath brings you closer to your center 🌿",
  "Your mat is your sanctuary. Show up, even on hard days 🧘",
  "Progress in yoga is measured in breaths, not miles 🌸",
  "The pose begins when you want to leave it. Stay a little longer 🌀",
  "Every class is a fresh start. Every breath is a new beginning ☀️",
];

function UserDashboard() {
  const navigate = useNavigate();
  const userId   = sessionStorage.getItem("id");
  const name     = sessionStorage.getItem("name")     || "Yogi";
  const district = sessionStorage.getItem("district") || "";

  const [bookings,        setBookings]        = useState([]);
  const [notifications,   setNotifications]   = useState([]);
  const [upcomingClasses, setUpcomingClasses] = useState([]);
  const [loading,         setLoading]         = useState(true);
  const [tip]                                 = useState(TIPS[Math.floor(Math.random() * TIPS.length)]);

  const hour     = new Date().getHours();
  const greeting = hour < 12 ? "Good Morning" : hour < 17 ? "Good Afternoon" : "Good Evening";

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [bRes, nRes, cRes] = await Promise.all([
        axios.get(`${API}/api/bookings/my/${userId}`).catch(() => ({ data: [] })),
        axios.get(`${API}/api/notifications/user/${userId}`).catch(() => ({ data: [] })),
        district
          ? axios.get(`${API}/api/classes/district/${district}`).catch(() => ({ data: [] }))
          : axios.get(`${API}/api/classes`).catch(() => ({ data: [] })),
      ]);
      setBookings(Array.isArray(bRes.data) ? bRes.data : []);
      setNotifications(Array.isArray(nRes.data) ? nRes.data : []);
      setUpcomingClasses(Array.isArray(cRes.data) ? cRes.data.slice(0, 3) : []);
    } catch { /* silent */ }
    finally { setLoading(false); }
  };

  const confirmed = bookings.filter(b => b.status === "CONFIRMED").length;
  const attended  = bookings.filter(b => b.status === "ATTENDED").length;
  const unread    = notifications.filter(n => !n.isRead).length;
  const weatherAlert    = notifications.find(n => n.isWeatherAlert && !n.isRead);
  const recentBookings  = [...bookings].sort((a, b) => new Date(b.bookedAt) - new Date(a.bookedAt)).slice(0, 4);

  const STATS = [
    { label: "Total Bookings",   value: bookings.length, icon: "📋", color: "#d97706", bg: "#fffbeb",  border: "#fcd34d", path: "/user/bookings" },
    { label: "Confirmed",        value: confirmed,        icon: "✅", color: "#059669", bg: "#ecfdf5",  border: "#6ee7b7", path: "/user/bookings" },
    { label: "Classes Attended", value: attended,         icon: "🎯", color: "#0ea5e9", bg: "#e0f2fe",  border: "#7dd3fc", path: "/user/bookings" },
    { label: "Notifications",    value: unread,           icon: "🔔", color: "#7c3aed", bg: "#f5f3ff",  border: "#c4b5fd", path: "/user/notifications" },
  ];

  return (
    <div style={{ background: "linear-gradient(160deg,#fffbeb 0%,#fefce8 60%,#fff7ed 100%)", minHeight: "100vh" }}>
      <style>{`
        @keyframes fadeUp   { from{opacity:0;transform:translateY(22px)} to{opacity:1;transform:translateY(0)} }
        @keyframes leafSway { 0%,100%{transform:rotate(-5deg)} 50%{transform:rotate(5deg)} }
        @keyframes imgFloat { 0%,100%{transform:scale(1) translateY(0)} 50%{transform:scale(1.03) translateY(-8px)} }
        .stat-card:hover   { transform:translateY(-5px) !important; box-shadow:0 14px 36px rgba(217,119,6,0.15) !important; }
        .action-card:hover { transform:translateY(-4px) scale(1.01) !important; }
        .brow:hover        { background:#fffbeb !important; }
        .cls-card:hover    { transform:translateY(-3px) !important; }
      `}</style>

      <div style={{ padding: "36px 48px", maxWidth: 1340, margin: "0 auto" }}>

        {/* WEATHER BANNER */}
        {weatherAlert && (
          <div onClick={() => navigate("/user/notifications")} style={{ marginBottom: 22, padding: "13px 20px", borderRadius: 16, background: "linear-gradient(135deg,#e0f2fe,#bae6fd)", border: "2px solid #7dd3fc", display: "flex", alignItems: "center", gap: 14, cursor: "pointer", boxShadow: "0 4px 18px rgba(14,165,233,0.14)", animation: "fadeUp 0.4s ease both" }}>
            <div style={{ width: 42, height: 42, borderRadius: 13, background: "#0ea5e9", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>🌧️</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: "#0c4a6e", ...B }}>Weather Alert for {district}</div>
              <div style={{ fontSize: 12, color: "#075985", marginTop: 2, ...B }}>{weatherAlert.message?.substring(0, 100)}{weatherAlert.message?.length > 100 ? "…" : ""}</div>
            </div>
            <span style={{ fontSize: 11, color: "#0ea5e9", fontWeight: 700, ...B }}>View →</span>
          </div>
        )}

        {/* HERO with yoga image */}
        <div style={{ marginBottom: 32, borderRadius: 28, overflow: "hidden", background: "linear-gradient(135deg,#b45309 0%,#d97706 50%,#f59e0b 100%)", position: "relative", boxShadow: "0 16px 50px rgba(180,83,9,0.30)", animation: "fadeUp 0.6s cubic-bezier(.22,1,.36,1) both", display: "flex", alignItems: "stretch", minHeight: 260 }}>
          <div style={{ position: "absolute", top: -30, left: "30%", fontSize: 200, opacity: 0.04, animation: "leafSway 9s ease-in-out infinite", userSelect: "none" }}>🌿</div>

          {/* Text */}
          <div style={{ flex: 1, padding: "42px 44px", position: "relative", zIndex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
            <div style={{ fontSize: 11, letterSpacing: 3, color: "rgba(255,255,255,0.60)", fontWeight: 700, marginBottom: 8, ...B }}>{greeting.toUpperCase()} ☀️</div>
            <h1 style={{ fontSize: 40, fontWeight: 700, color: "#fff", lineHeight: 1.15, marginBottom: 10, ...G }}>
              Welcome back,<br />
              <span style={{ color: "#fde68a", fontStyle: "italic" }}>{name}</span> 🙏
            </h1>
            <p style={{ fontSize: 14, color: "rgba(255,255,255,0.78)", maxWidth: 440, lineHeight: 1.7, marginBottom: 26, ...B }}>{tip}</p>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <button onClick={() => navigate("/user/classes")} style={{ padding: "12px 28px", borderRadius: 13, border: "none", background: "#fff", color: "#d97706", fontSize: 13, fontWeight: 800, cursor: "pointer", boxShadow: "0 6px 20px rgba(0,0,0,0.18)", transition: "all 0.22s", ...B }}
                onMouseEnter={e => e.currentTarget.style.transform = "translateY(-2px)"}
                onMouseLeave={e => e.currentTarget.style.transform = "none"}>🧘 Browse Classes</button>
              <button onClick={() => navigate("/user/shopping")} style={{ padding: "12px 28px", borderRadius: 13, border: "2px solid rgba(255,255,255,0.40)", background: "rgba(255,255,255,0.12)", color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer", transition: "all 0.22s", ...B }}
                onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.22)"}
                onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,0.12)"}>🛍️ Yoga Shop</button>
            </div>
            {district && <div style={{ marginTop: 18, display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 14px", borderRadius: 20, background: "rgba(255,255,255,0.15)", border: "1.5px solid rgba(255,255,255,0.25)", fontSize: 12, color: "#fff", fontWeight: 600, width: "fit-content", ...B }}>📍 {district}</div>}
          </div>

          {/* Yoga Image */}
          <div style={{ width: 280, flexShrink: 0, position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg,rgba(180,83,9,0.55) 0%,transparent 35%)", zIndex: 1 }} />
            <img
              src="https://tse4.mm.bing.net/th/id/OIP.O5I7WYL026ebQfQq4Ev3ugHaIA?rs=1&pid=ImgDetMain&o=7&rm=3"
              alt="Yoga"
              style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center top", display: "block", animation: "imgFloat 7s ease-in-out infinite" }}
            />
          </div>
        </div>

        {/* STATS */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 18, marginBottom: 32 }}>
          {STATS.map((s, i) => (
            <div key={i} className="stat-card" onClick={() => navigate(s.path)} style={{ padding: "24px 22px", borderRadius: 22, background: s.bg, border: `2px solid ${s.border}`, cursor: "pointer", transition: "all 0.25s", boxShadow: "0 4px 16px rgba(0,0,0,0.05)", animation: `fadeUp 0.5s ease ${i * 75}ms both` }}>
              <div style={{ fontSize: 30, marginBottom: 12 }}>{s.icon}</div>
              <div style={{ fontSize: 32, fontWeight: 700, color: s.color, lineHeight: 1, ...G }}>{loading ? "…" : s.value}</div>
              <div style={{ fontSize: 11, color: "#78716c", fontWeight: 600, marginTop: 6, ...B }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* MAIN GRID */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: 24, alignItems: "start" }}>

          {/* LEFT */}
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>

            {/* Recent Bookings */}
            <div style={{ borderRadius: 22, overflow: "hidden", background: "#fff", border: "2px solid #fde68a", boxShadow: "0 4px 20px rgba(217,119,6,0.08)", animation: "fadeUp 0.6s ease 0.2s both" }}>
              <div style={{ padding: "18px 24px", background: "linear-gradient(135deg,#fffbeb,#fef3c7)", borderBottom: "2px solid #fde68a", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div>
                  <div style={{ fontSize: 10, letterSpacing: 2.5, color: "#d97706", fontWeight: 700, ...B }}>RECENT</div>
                  <h2 style={{ fontSize: 20, fontWeight: 700, color: "#1c1917", ...G }}>My Bookings</h2>
                </div>
                <button onClick={() => navigate("/user/bookings")} style={{ padding: "7px 16px", borderRadius: 10, border: "2px solid #fcd34d", background: "#fff", color: "#d97706", fontSize: 12, fontWeight: 700, cursor: "pointer", ...B }}>View All →</button>
              </div>
              {loading ? (
                <div style={{ padding: 36, textAlign: "center", color: "#a8a29e", ...B }}>Loading bookings…</div>
              ) : recentBookings.length === 0 ? (
                <div style={{ padding: "40px 24px", textAlign: "center" }}>
                  <div style={{ fontSize: 44, marginBottom: 12 }}>📋</div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: "#1c1917", marginBottom: 6, ...B }}>No bookings yet</div>
                  <div style={{ fontSize: 13, color: "#a8a29e", marginBottom: 20, ...B }}>Start your yoga journey today!</div>
                  <button onClick={() => navigate("/user/classes")} style={{ padding: "11px 24px", borderRadius: 12, border: "none", background: "#d97706", color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer", ...B }}>Browse Classes 🧘</button>
                </div>
              ) : recentBookings.map((b, i) => {
                const sc = STATUS_COLOR[b.status] || STATUS_COLOR.NO_SHOW;
                return (
                  <div key={i} className="brow" style={{ padding: "16px 24px", borderBottom: i < recentBookings.length - 1 ? "1px solid #fffbeb" : "none", display: "flex", alignItems: "center", gap: 16, transition: "background 0.2s" }}>
                    <div style={{ width: 44, height: 44, borderRadius: 13, background: "linear-gradient(135deg,#fffbeb,#fef3c7)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0, border: "2px solid #fde68a" }}>🧘‍♀️</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 14, fontWeight: 700, color: "#1c1917", ...B, marginBottom: 3 }}>{b.yogaClass?.className || "Yoga Class"}</div>
                      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                        <span style={{ fontSize: 10, fontWeight: 700, fontFamily: "monospace", color: "#d97706" }}>{b.bookingReference}</span>
                        {b.bookedAt && <span style={{ fontSize: 11, color: "#a8a29e", ...B }}>{new Date(b.bookedAt).toLocaleDateString("en-IN")}</span>}
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 8, alignItems: "center", flexShrink: 0 }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: "#d97706", ...G }}>₹{b.amount}</span>
                      <span style={{ padding: "3px 10px", borderRadius: 20, fontSize: 10, fontWeight: 700, background: sc.bg, color: sc.color, border: `1px solid ${sc.border}`, ...B }}>{b.status}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Quick Actions */}
            <div style={{ animation: "fadeUp 0.6s ease 0.3s both" }}>
              <div style={{ fontSize: 10, letterSpacing: 2.5, color: "#d97706", fontWeight: 700, marginBottom: 14, ...B }}>QUICK ACTIONS</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14 }}>
                {[
                  { icon: "🧘", label: "Browse Classes", sub: "Find & book yoga",    color: "#d97706", bg: "linear-gradient(135deg,#fffbeb,#fef3c7)", border: "#fcd34d", path: "/user/classes" },
                  { icon: "🛍️", label: "Yoga Shop",      sub: "Mats, bands & more", color: "#059669", bg: "linear-gradient(135deg,#ecfdf5,#d1fae5)", border: "#6ee7b7", path: "/user/shopping" },
                  { icon: "🔔", label: "Notifications",  sub: `${unread} unread`,   color: "#7c3aed", bg: "linear-gradient(135deg,#f5f3ff,#ede9fe)", border: "#c4b5fd", path: "/user/notifications" },
                ].map((item, i) => (
                  <div key={i} className="action-card" onClick={() => navigate(item.path)} style={{ padding: "22px 20px", borderRadius: 18, background: item.bg, border: `2px solid ${item.border}`, cursor: "pointer", transition: "all 0.25s", textAlign: "center" }}>
                    <div style={{ fontSize: 34, marginBottom: 10 }}>{item.icon}</div>
                    <div style={{ fontSize: 13, fontWeight: 800, color: item.color, marginBottom: 4, ...B }}>{item.label}</div>
                    <div style={{ fontSize: 11, color: "#78716c", ...B }}>{item.sub}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT */}
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

            {/* Upcoming Classes */}
            <div style={{ borderRadius: 22, background: "#fff", border: "2px solid #fde68a", overflow: "hidden", animation: "fadeUp 0.6s ease 0.25s both" }}>
              <div style={{ padding: "16px 20px", background: "linear-gradient(135deg,#fffbeb,#fef3c7)", borderBottom: "2px solid #fde68a", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div>
                  <div style={{ fontSize: 9, letterSpacing: 2.5, color: "#d97706", fontWeight: 700, ...B }}>NEAR YOU</div>
                  <h3 style={{ fontSize: 17, fontWeight: 700, color: "#1c1917", ...G }}>Upcoming Classes</h3>
                </div>
                <button onClick={() => navigate("/user/classes")} style={{ padding: "6px 13px", borderRadius: 9, border: "2px solid #fcd34d", background: "#fff", color: "#d97706", fontSize: 11, fontWeight: 700, cursor: "pointer", ...B }}>See All →</button>
              </div>
              <div style={{ padding: "12px" }}>
                {loading ? <div style={{ padding: 20, textAlign: "center", color: "#a8a29e", fontSize: 13, ...B }}>Loading…</div>
                  : upcomingClasses.length === 0
                    ? <div style={{ padding: 20, textAlign: "center", color: "#a8a29e", fontSize: 13, ...B }}>No upcoming classes found</div>
                    : upcomingClasses.map((c, i) => (
                      <div key={i} className="cls-card" onClick={() => navigate("/user/classes")} style={{ padding: "14px 16px", borderRadius: 14, marginBottom: 10, background: "#fafaf9", border: "1.5px solid #fef3c7", cursor: "pointer", transition: "all 0.22s" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                          <div style={{ fontSize: 13, fontWeight: 700, color: "#1c1917", ...B }}>{c.className}</div>
                          <span style={{ padding: "2px 9px", borderRadius: 20, fontSize: 10, fontWeight: 700, background: "#fffbeb", color: "#d97706", border: "1px solid #fcd34d", ...B, flexShrink: 0, marginLeft: 6 }}>{c.pricingType}</span>
                        </div>
                        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                          <span style={{ fontSize: 11, color: "#78716c", ...B }}>👤 {c.instructorName}</span>
                          {c.classDate && <span style={{ fontSize: 11, color: "#78716c", ...B }}>📅 {new Date(c.classDate).toLocaleDateString("en-IN")}</span>}
                          <span style={{ fontSize: 11, fontWeight: 700, color: "#d97706", ...B }}>₹{c.fee}</span>
                        </div>
                        <div style={{ display: "flex", gap: 8, marginTop: 8, alignItems: "center" }}>
                          <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 20, background: "#fffbeb", color: "#d97706", fontWeight: 700, ...B }}>{c.classType}</span>
                          <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 20, background: "#f5f3ff", color: "#7c3aed", fontWeight: 700, ...B }}>{c.level}</span>
                          {c.availableSpots !== undefined && <span style={{ fontSize: 10, color: c.availableSpots <= 3 ? "#ef4444" : "#78716c", fontWeight: 600, marginLeft: "auto", ...B }}>{c.availableSpots <= 3 ? `⚠️ ${c.availableSpots} spots` : `${c.availableSpots} spots`}</span>}
                        </div>
                      </div>
                    ))}
              </div>
            </div>

            {/* Progress */}
            <div style={{ padding: "22px 20px", borderRadius: 22, background: "linear-gradient(135deg,#f5f3ff,#ede9fe)", border: "2px solid #c4b5fd", animation: "fadeUp 0.6s ease 0.35s both" }}>
              <div style={{ fontSize: 9, letterSpacing: 2.5, color: "#7c3aed", fontWeight: 700, marginBottom: 12, ...B }}>YOUR PROGRESS</div>
              <div style={{ display: "flex", gap: 0 }}>
                {[{ v: attended, l: "Done" }, { v: confirmed, l: "Upcoming" }, { v: bookings.length, l: "Total" }].map((s, i) => (
                  <div key={i} style={{ textAlign: "center", flex: 1, borderRight: i < 2 ? "1px solid #c4b5fd" : "none" }}>
                    <div style={{ fontSize: 28, fontWeight: 700, color: "#7c3aed", ...G }}>{s.v}</div>
                    <div style={{ fontSize: 10, color: "#78716c", fontWeight: 600, ...B }}>{s.l}</div>
                  </div>
                ))}
              </div>
              {bookings.length > 0 && (
                <div style={{ marginTop: 16 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                    <span style={{ fontSize: 11, color: "#7c3aed", fontWeight: 700, ...B }}>Attendance Rate</span>
                    <span style={{ fontSize: 11, color: "#7c3aed", fontWeight: 700, ...B }}>{Math.round((attended / bookings.length) * 100)}%</span>
                  </div>
                  <div style={{ height: 8, borderRadius: 10, background: "#ddd6fe", overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${(attended / bookings.length) * 100}%`, borderRadius: 10, background: "linear-gradient(90deg,#7c3aed,#a855f7)", transition: "width 1s ease" }} />
                  </div>
                </div>
              )}
            </div>

            {/* Shop Promo */}
            <div onClick={() => navigate("/user/shopping")} style={{ padding: "20px", borderRadius: 22, background: "linear-gradient(135deg,#d97706 0%,#b45309 100%)", cursor: "pointer", position: "relative", overflow: "hidden", boxShadow: "0 8px 24px rgba(217,119,6,0.28)", transition: "transform 0.22s", animation: "fadeUp 0.6s ease 0.4s both" }}
              onMouseEnter={e => e.currentTarget.style.transform = "translateY(-3px)"}
              onMouseLeave={e => e.currentTarget.style.transform = "none"}>
              <div style={{ position: "absolute", right: -10, top: -10, fontSize: 80, opacity: 0.12 }}>🛍️</div>
              <div style={{ fontSize: 9, letterSpacing: 2.5, color: "rgba(255,255,255,0.65)", fontWeight: 700, marginBottom: 6, ...B }}>YOGA ESSENTIALS</div>
              <h3 style={{ fontSize: 18, fontWeight: 700, color: "#fff", marginBottom: 6, ...G }}>Shop Yoga Gear</h3>
              <p style={{ fontSize: 12, color: "rgba(255,255,255,0.80)", lineHeight: 1.5, ...B }}>Mats, bands, blocks & more. Redirects to Amazon & Flipkart.</p>
              <div style={{ marginTop: 14, fontSize: 12, fontWeight: 700, color: "#fde68a", ...B }}>Shop Now →</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default UserDashboard;