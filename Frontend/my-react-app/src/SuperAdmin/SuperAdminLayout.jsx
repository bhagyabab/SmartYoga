import { useEffect } from "react";
import { useNavigate, useLocation, Link, Outlet } from "react-router-dom";

const G = { fontFamily: "'Playfair Display', Georgia, serif" };
const B = { fontFamily: "'DM Sans', 'Segoe UI', sans-serif" };

const NAV = [
  { path: "/superadmin/dashboard",     label: "Dashboard",     icon: "📊" },
  { path: "/superadmin/users",         label: "Users",         icon: "👥" },
  { path: "/superadmin/bookings",      label: "Bookings",      icon: "📋" },
  { path: "/superadmin/notifications", label: "Notifications", icon: "🔔" },
];

function SuperAdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const name     = sessionStorage.getItem("name") || "Super Admin";

  useEffect(() => {
    const role = sessionStorage.getItem("role");
    if (!role || role !== "SUPER_ADMIN") navigate("/login");
  }, []);

  const logout = () => { sessionStorage.clear(); navigate("/login"); };

  return (
    <div style={{ ...B, minHeight: "100vh", background: "#faf8ff", display: "flex", flexDirection: "column" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=DM+Sans:wght@400;500;600;700&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        a { text-decoration: none; }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-thumb { background: linear-gradient(#7c3aed,#6d28d9); border-radius: 4px; }
        @keyframes fadeDown { from{opacity:0;transform:translateY(-10px)} to{opacity:1;transform:translateY(0)} }
      `}</style>

      {/* ── NAVBAR ── */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 200,
        height: 64, padding: "0 40px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        background: "linear-gradient(135deg,#7c3aed,#6d28d9)",
        boxShadow: "0 4px 24px rgba(124,58,237,0.30)",
        animation: "fadeDown 0.5s ease both",
      }}>
        {/* Logo */}
        <Link to="/superadmin/dashboard" style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 38, height: 38, borderRadius: 11, background: "rgba(255,255,255,0.20)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>🛡️</div>
          <span style={{ fontSize: 18, fontWeight: 900, color: "#fff", ...G }}>Smart<span style={{ color: "#c4b5fd" }}>Yoga</span></span>
          <span style={{ fontSize: 10, padding: "3px 8px", borderRadius: 20, background: "rgba(255,255,255,0.18)", color: "#e9d5ff", fontWeight: 700, letterSpacing: 1, ...B }}>SUPER ADMIN</span>
        </Link>

        {/* Nav + Profile + Logout */}
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          {NAV.map(link => {
            const active = location.pathname === link.path;
            return (
              <Link key={link.path} to={link.path} style={{
                padding: "7px 14px", borderRadius: 10,
                fontSize: 13, fontWeight: active ? 700 : 500,
                color: active ? "#7c3aed" : "rgba(255,255,255,0.85)",
                background: active ? "#fff" : "transparent",
                transition: "all 0.2s", ...B,
              }}
                onMouseEnter={e => { if (!active) e.currentTarget.style.background = "rgba(255,255,255,0.15)"; }}
                onMouseLeave={e => { if (!active) e.currentTarget.style.background = "transparent"; }}
              >{link.icon} {link.label}</Link>
            );
          })}

          <div style={{ width: 1, height: 22, background: "rgba(255,255,255,0.25)", margin: "0 10px" }} />

          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 14px", borderRadius: 10, background: "rgba(255,255,255,0.15)" }}>
            <div style={{ width: 28, height: 28, borderRadius: "50%", background: "rgba(255,255,255,0.25)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>🛡️</div>
            <span style={{ fontSize: 13, color: "#fff", fontWeight: 600, ...B }}>{name}</span>
          </div>

          <button onClick={logout} style={{
            padding: "7px 16px", borderRadius: 10, border: "2px solid rgba(255,255,255,0.35)",
            background: "transparent", color: "#fff", fontSize: 13, fontWeight: 700,
            cursor: "pointer", marginLeft: 6, transition: "all 0.2s", ...B,
          }}
            onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.18)"}
            onMouseLeave={e => e.currentTarget.style.background = "transparent"}
          >Logout</button>
        </div>
      </nav>

      {/* ── PAGE CONTENT ── */}
      <div style={{ paddingTop: 64, flex: 1 }}>
        <Outlet />
      </div>

      {/* ── FOOTER ── */}
      <footer style={{
        height: 56, padding: "0 40px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        background: "linear-gradient(135deg,#6d28d9,#7c3aed)",
        boxShadow: "0 -4px 20px rgba(124,58,237,0.20)",
      }}>
        <span style={{ fontSize: 13, color: "rgba(255,255,255,0.80)", fontWeight: 600, ...B }}>
          © {new Date().getFullYear()} SmartYoga Platform
        </span>
        <span style={{ fontSize: 12, color: "rgba(255,255,255,0.60)", ...B }}>
          Super Admin Control Panel · v1.0.0
        </span>
      </footer>
    </div>
  );
}

export default SuperAdminLayout;