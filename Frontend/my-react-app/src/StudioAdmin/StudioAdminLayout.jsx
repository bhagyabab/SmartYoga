import { useEffect, useState } from "react";
import { useNavigate, useLocation, Link, Outlet } from "react-router-dom";

const G = { fontFamily: "'Cormorant Garamond', Georgia, serif" };
const B = { fontFamily: "'Plus Jakarta Sans', 'Segoe UI', sans-serif" };

const NAV = [
  { path: "/admin/dashboard",     label: "Dashboard"     },
  { path: "/admin/classes",       label: "My Classes"    },
  { path: "/admin/bookings",      label: "Bookings"      },
  { path: "/admin/weather",       label: "Weather"       },
  { path: "/admin/notifications", label: "Notifications" },
];

function StudioAdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const name     = sessionStorage.getItem("name")     || "Admin";
  const district = sessionStorage.getItem("district") || "";
  const initial  = name.charAt(0).toUpperCase();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const role = sessionStorage.getItem("role");
    if (!role || role !== "STUDIO_ADMIN") navigate("/login");
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const logout = () => { sessionStorage.clear(); navigate("/login"); };

  return (
    <div style={{ fontFamily: "'Plus Jakarta Sans','Segoe UI',sans-serif", minHeight: "100vh", background: "#f0fdf4" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,600;0,700;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        a { text-decoration: none; }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: #f0fdf4; }
        ::-webkit-scrollbar-thumb { background: linear-gradient(180deg,#059669,#047857); border-radius: 10px; }
        @keyframes fadeUp   { from{opacity:0;transform:translateY(22px)} to{opacity:1;transform:translateY(0)} }
        @keyframes fadeDown { from{opacity:0;transform:translateY(-12px)} to{opacity:1;transform:translateY(0)} }
        @keyframes pulse    { 0%,100%{transform:scale(1);opacity:1} 50%{transform:scale(0.6);opacity:0.4} }
        @keyframes slideIn  { from{opacity:0;transform:translateX(30px)} to{opacity:1;transform:translateX(0)} }
        @keyframes toastIn  { from{opacity:0;transform:translateX(40px)} to{opacity:1;transform:translateX(0)} }
        @keyframes modalIn  { from{opacity:0;transform:scale(0.93)} to{opacity:1;transform:scale(1)} }
        @keyframes shimmer  { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
      `}</style>

      {/* NAVBAR */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 200,
        height: 64, padding: "0 32px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        background: "linear-gradient(135deg,#059669 0%,#047857 60%,#065f46 100%)",
        boxShadow: scrolled ? "0 6px 30px rgba(5,150,105,0.38)" : "0 2px 16px rgba(5,150,105,0.22)",
        transition: "box-shadow 0.3s ease",
        animation: "fadeDown 0.5s ease both",
      }}>
        {/* Logo */}
        <Link to="/admin/dashboard" style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 38, height: 38, borderRadius: 12, background: "rgba(255,255,255,0.18)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 19, border: "1.5px solid rgba(255,255,255,0.28)" }}>🧘‍♀️</div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#fff", ...G }}>Smart<span style={{ color: "#a7f3d0" }}>Yoga</span></div>
            <div style={{ fontSize: 8, letterSpacing: 2.5, color: "rgba(255,255,255,0.60)", fontWeight: 700, ...B }}>STUDIO PORTAL</div>
          </div>
        </Link>

        {/* Nav Links */}
        <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
          {NAV.map(link => {
            const active = location.pathname === link.path;
            return (
              <Link key={link.path} to={link.path} style={{
                padding: "7px 15px", borderRadius: 10, fontSize: 13,
                fontWeight: active ? 700 : 500,
                color: active ? "#059669" : "rgba(255,255,255,0.90)",
                background: active ? "#fff" : "transparent",
                transition: "all 0.2s", letterSpacing: 0.2, ...B,
              }}
                onMouseEnter={e => { if (!active) e.currentTarget.style.background = "rgba(255,255,255,0.16)"; }}
                onMouseLeave={e => { if (!active) e.currentTarget.style.background = "transparent"; }}
              >{link.label}</Link>
            );
          })}
        </div>

        {/* Right */}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {district && (
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.78)", fontWeight: 600, padding: "5px 11px", borderRadius: 8, background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.18)", ...B }}>
              📍 {district}
            </div>
          )}
          <div style={{ width: 1, height: 24, background: "rgba(255,255,255,0.25)" }} />
          <div onClick={() => navigate("/admin/profile")} title="My Profile" style={{
            width: 36, height: 36, borderRadius: "50%",
            background: "linear-gradient(135deg,#a7f3d0,#6ee7b7)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 14, fontWeight: 800, color: "#065f46",
            cursor: "pointer", border: "2px solid rgba(255,255,255,0.55)",
            transition: "all 0.22s", userSelect: "none",
          }}
            onMouseEnter={e => { e.currentTarget.style.transform = "scale(1.13)"; e.currentTarget.style.boxShadow = "0 6px 20px rgba(0,0,0,0.22)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.boxShadow = "none"; }}
          >{initial}</div>
          <button onClick={logout} style={{
            padding: "7px 16px", borderRadius: 10, border: "1.5px solid rgba(255,255,255,0.35)",
            background: "transparent", color: "#fff", fontSize: 12, fontWeight: 700, cursor: "pointer", transition: "all 0.2s", ...B,
          }}
            onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.18)"}
            onMouseLeave={e => e.currentTarget.style.background = "transparent"}
          >Sign Out</button>
        </div>
      </nav>

      <div style={{ paddingTop: 64, minHeight: "100vh" }}><Outlet /></div>
    </div>
  );
}

export default StudioAdminLayout;