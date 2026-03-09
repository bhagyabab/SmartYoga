import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

function useReveal() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold: 0.08 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return [ref, visible];
}

const Slide = ({ children, from = "bottom", delay = 0, style = {} }) => {
  const [ref, visible] = useReveal();
  const tx = from === "left" ? "-65px" : from === "right" ? "65px" : "0px";
  const ty = from === "bottom" ? "52px" : "0px";
  return (
    <div ref={ref} style={{
      transform: visible ? "translate(0,0)" : `translate(${tx},${ty})`,
      opacity: visible ? 1 : 0,
      transition: `transform 0.72s cubic-bezier(.22,1,.36,1) ${delay}ms, opacity 0.60s ease ${delay}ms`,
      ...style,
    }}>
      {children}
    </div>
  );
};

const G = { fontFamily: "'Playfair Display', Georgia, serif" };
const B = { fontFamily: "'DM Sans', 'Segoe UI', sans-serif" };

const roles = [
  {
    icon: "🛡️", title: "Super Admin", tag: "PLATFORM CONTROL",
    color: "#7c3aed", light: "#f5f3ff", border: "#c4b5fd",
    desc: "Pre-configured platform authority — one Super Admin manages all users, receives registration alerts, and monitors weather data. No registration needed.",
    perms: [
      "👥  User Management — approve, suspend & manage all accounts",
      "🔔  Registration Notifications — instant alerts on new signups",
      "🌦️  Weather Reports — citywide weather history & live data",
      "📊  System Analytics — platform growth & usage metrics",
      "⚙️  Role Assignment — promote users to Studio Admin",
    ],
    btn: "Super Admin Login",
    showRegister: false,
  },
  {
    icon: "🧘‍♀️", title: "Studio Admin", tag: "STUDIO OWNER",
    color: "#059669", light: "#ecfdf5", border: "#6ee7b7",
    desc: "Yoga studio owners register to manage their classes, set pricing plans, and auto-cancel sessions when weather is extreme.",
    perms: [
      "📅  Create & Schedule Yoga Sessions",
      "💰  Set Weekly / Monthly / Per-Class Pricing",
      "🌧️  Weather Alerts — cancel on heavy rain or extreme heat",
      "📣  Notify Users of Cancellations & Reschedules",
      "📋  Track Bookings & Monitor Class Capacity",
    ],
    btn: "Admin Register",
    showRegister: true,
  },
  {
    icon: "🌿", title: "User", tag: "MEMBER",
    color: "#d97706", light: "#fffbeb", border: "#fcd34d",
    desc: "Members register to browse classes, book sessions, shop yoga essentials, and get instant weather-based cancellation alerts.",
    perms: [
      "🔍  Browse & Search Available Yoga Classes",
      "📝  Register & Receive Booking Confirmations",
      "🛒  Shop Yoga Essentials — mats, blocks, straps & more",
      "📲  Weather Cancellation Alerts in Real Time",
      "⭐  Leave Reviews & Track Your Class History",
    ],
    btn: "User Register",
    showRegister: true,
  },
];

const classes = [
  { name: "Morning Hatha", time: "6:00 AM", level: "Beginner", spots: 8, color: "#f59e0b", emoji: "🌅" },
  { name: "Power Vinyasa", time: "8:30 AM", level: "Intermediate", spots: 4, color: "#ef4444", emoji: "🔥" },
  { name: "Yin & Restore", time: "5:00 PM", level: "All Levels", spots: 12, color: "#8b5cf6", emoji: "🌙" },
  { name: "Prenatal Flow", time: "10:00 AM", level: "Beginner", spots: 6, color: "#ec4899", emoji: "💕" },
];

const features = [
  { icon: "📅", title: "Easy Class Booking", desc: "Browse all sessions, check real-time availability, and confirm your spot in seconds.", color: "#059669", bg: "linear-gradient(135deg,#ecfdf5,#d1fae5)", border: "#6ee7b7" },
  { icon: "🛒", title: "Yoga Shop", desc: "Buy mats, blocks, straps, and essentials — delivered straight to your door.", color: "#d97706", bg: "linear-gradient(135deg,#fffbeb,#fef3c7)", border: "#fcd34d" },
  { icon: "🌦️", title: "Weather Alerts", desc: "Classes auto-cancelled and users notified when rain or heat makes outdoor sessions unsafe.", color: "#0ea5e9", bg: "linear-gradient(135deg,#e0f2fe,#bae6fd)", border: "#7dd3fc" },
  { icon: "💰", title: "Flexible Pricing", desc: "Weekly passes, monthly memberships, or pay-per-class — choose what works for you.", color: "#7c3aed", bg: "linear-gradient(135deg,#f5f3ff,#ede9fe)", border: "#c4b5fd" },
  { icon: "📲", title: "Instant Notifications", desc: "Real-time booking confirmations, schedule changes, and weather cancellations.", color: "#ef4444", bg: "linear-gradient(135deg,#fef2f2,#fecaca)", border: "#fca5a5" },
  { icon: "📊", title: "Admin Dashboard", desc: "Studio owners manage everything — schedules, capacity, registrations — from one place.", color: "#f59e0b", bg: "linear-gradient(135deg,#fffbeb,#fef3c7)", border: "#fcd34d" },
];

const shopItems = [
  { emoji: "🧘", name: "Premium Yoga Mat", price: "₹1,299", tag: "BESTSELLER" },
  { emoji: "🧱", name: "Cork Yoga Block Set", price: "₹699", tag: "NEW" },
  { emoji: "🎽", name: "Breathable Yoga Wear", price: "₹1,899", tag: "TRENDING" },
  { emoji: "🪢", name: "Stretch Strap Band", price: "₹399", tag: "ESSENTIAL" },
];

/* ── LANDING PAGE ── */
export default function LandingPage() {
  const navigate = useNavigate();
  const [scrollY, setScrollY] = useState(0);
  const [activeNav, setActiveNav] = useState("home");
  const [activeRole, setActiveRole] = useState(0);
  const [shopIdx, setShopIdx] = useState(0);
  const [featIdx, setFeatIdx] = useState(0);

  const navLinks = [
    { id: "home", label: "Home" }, { id: "features", label: "Features" },
    { id: "roles", label: "Roles" }, { id: "classes", label: "Classes" },
    { id: "shop", label: "Shop" }, { id: "weather", label: "Weather" },
  ];

  useEffect(() => {
    const fn = () => {
      setScrollY(window.scrollY);
      let cur = "home";
      navLinks.forEach(({ id }) => {
        const el = document.getElementById(id);
        if (el && window.scrollY >= el.offsetTop - 140) cur = id;
      });
      setActiveNav(cur);
    };
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  useEffect(() => {
    const t = setInterval(() => setShopIdx(p => (p + 1) % shopItems.length), 2800);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const t = setInterval(() => setFeatIdx(p => (p + 1) % features.length), 2500);
    return () => clearInterval(t);
  }, []);

  const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  const goSignup = () => navigate("/signup");

  return (
    <div style={{ ...B, background: "#fefcf7", color: "#1c1917", minHeight: "100vh", overflowX: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,700&family=DM+Sans:wght@400;500;600;700&display=swap');
        @keyframes heroFade{from{opacity:0;transform:translateY(32px)}to{opacity:1;transform:translateY(0)}}
        @keyframes leafFloat{0%,100%{transform:translateY(0) rotate(-4deg)}50%{transform:translateY(-18px) rotate(4deg)}}
        @keyframes pulse{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(0.7);opacity:0.3}}
        @keyframes featSlide{0%{opacity:0;transform:translateX(40px)}15%{opacity:1;transform:translateX(0)}85%{opacity:1;transform:translateX(0)}100%{opacity:0;transform:translateX(-40px)}}
        *{box-sizing:border-box;margin:0;padding:0}
        html{scroll-behavior:smooth}
        ::-webkit-scrollbar{width:5px}
        ::-webkit-scrollbar-thumb{background:linear-gradient(#a3e635,#059669);border-radius:4px}
      `}</style>

      {/* ── NAVBAR ── */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 100, height: 66,
        padding: "0 48px", display: "flex", alignItems: "center", justifyContent: "space-between",
        background: scrollY > 40 ? "rgba(254,252,247,0.97)" : "rgba(254,252,247,0.80)",
        borderBottom: scrollY > 40 ? "1px solid #e7e5e0" : "1px solid transparent",
        backdropFilter: "blur(18px)", transition: "all 0.3s",
        boxShadow: scrollY > 40 ? "0 2px 20px rgba(5,150,105,0.10)" : "none",
      }}>
        <div onClick={() => go("home")} style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: "linear-gradient(135deg,#a3e635,#059669)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, boxShadow: "0 4px 14px rgba(5,150,105,0.35)" }}>🧘</div>
          <span style={{ fontSize: 18, fontWeight: 900, color: "#059669", ...G }}>Yoga<span style={{ color: "#d97706" }}>Flow</span></span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          {navLinks.map(({ id, label }) => {
            const active = activeNav === id;
            return (
              <button key={id} onClick={() => go(id)} style={{
                padding: "7px 14px", fontSize: 13, fontWeight: active ? 700 : 500,
                color: active ? "#059669" : "#78716c", background: active ? "#ecfdf5" : "transparent",
                border: "none", borderBottom: active ? "2px solid #059669" : "2px solid transparent",
                borderRadius: active ? "8px 8px 0 0" : 8, cursor: "pointer", transition: "all 0.2s", ...B,
              }}
                onMouseEnter={e => { if (!active) { e.currentTarget.style.color = "#059669"; e.currentTarget.style.background = "#f0fdf4"; } }}
                onMouseLeave={e => { if (!active) { e.currentTarget.style.color = "#78716c"; e.currentTarget.style.background = "transparent"; } }}
              >{label}</button>
            );
          })}
          <div style={{ width: 1, height: 22, background: "#e7e5e0", margin: "0 10px" }} />
          <button onClick={() => navigate("/login")} style={{ padding: "9px 20px", borderRadius: 10, border: "2px solid #059669", background: "transparent", color: "#059669", fontSize: 13, fontWeight: 700, cursor: "pointer", marginRight: 8, transition: "all 0.2s", ...B }}
            onMouseEnter={e => { e.currentTarget.style.background = "#f0fdf4"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}
          >Login</button>
          <button onClick={goSignup} style={{ padding: "9px 24px", borderRadius: 10, border: "none", background: "linear-gradient(135deg,#a3e635,#059669)", color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer", boxShadow: "0 4px 14px rgba(5,150,105,0.38)", transition: "all 0.2s", ...B }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 8px 22px rgba(5,150,105,0.52)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 4px 14px rgba(5,150,105,0.38)"; }}
          >Get Started</button>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section id="home" style={{
        minHeight: "100vh", display: "flex", alignItems: "center", position: "relative",
        padding: "110px 60px 80px", overflow: "hidden",
        background: "linear-gradient(145deg,#f0fdf4 0%,#fefcf7 40%,#fffbeb 70%,#ecfdf5 100%)",
      }}>
        <div style={{ position: "absolute", top: 80, right: "5%", fontSize: 180, opacity: 0.07, animation: "leafFloat 7s ease-in-out infinite", userSelect: "none" }}>🌿</div>
        <div style={{ position: "absolute", bottom: 60, left: "3%", fontSize: 120, opacity: 0.06, animation: "leafFloat 9s ease-in-out infinite 2s", userSelect: "none" }}>🍃</div>
        <div style={{ maxWidth: 1200, margin: "0 auto", width: "100%", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 64, alignItems: "center" }}>
          <div style={{ animation: "heroFade 0.9s cubic-bezier(.22,1,.36,1) both" }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 16px", borderRadius: 20, background: "#ecfdf5", border: "1.5px solid #6ee7b7", marginBottom: 28, ...B }}>
              <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#059669", display: "inline-block", animation: "pulse 2s infinite" }} />
              <span style={{ fontSize: 11, letterSpacing: 1.8, color: "#059669", fontWeight: 700 }}>YOGA CLASS REGISTRATION SYSTEM</span>
            </div>
            <h1 style={{ fontSize: "clamp(36px,4.5vw,62px)", fontWeight: 900, lineHeight: 1.08, letterSpacing: -1, marginBottom: 22, ...G }}>
              <span style={{ color: "#059669" }}>Find Your</span><br />
              <span style={{ color: "#d97706", fontStyle: "italic" }}>Perfect Flow</span><br />
              <span style={{ fontSize: "0.52em", color: "#78716c", fontStyle: "normal", fontWeight: 700, letterSpacing: -0.2 }}>Book. Practice. Thrive.</span>
            </h1>
            <p style={{ fontSize: 16, lineHeight: 1.85, color: "#57534e", maxWidth: 480, marginBottom: 38, ...B }}>
              The smartest way to discover yoga classes, register online, shop essentials, and stay safe with real-time <strong style={{ color: "#0ea5e9" }}>weather alerts</strong> — all in one beautiful platform.
            </p>
            <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 44 }}>
              <button onClick={goSignup} style={{ padding: "13px 30px", borderRadius: 12, border: "none", background: "linear-gradient(135deg,#a3e635,#059669)", color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer", boxShadow: "0 6px 20px rgba(5,150,105,0.40)", transition: "all 0.2s", ...B }}
                onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; }}
                onMouseLeave={e => { e.currentTarget.style.transform = "none"; }}
              >Browse Classes 🧘</button>
              <button onClick={() => go("roles")} style={{ padding: "13px 30px", borderRadius: 12, border: "2px solid #059669", background: "transparent", color: "#059669", fontSize: 14, fontWeight: 700, cursor: "pointer", transition: "all 0.2s", ...B }}
                onMouseEnter={e => { e.currentTarget.style.background = "#f0fdf4"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}
              >View Roles →</button>
            </div>
            <div style={{ display: "flex", gap: 28 }}>
              {[{ v: "500+", l: "Members" }, { v: "40+", l: "Classes/Week" }, { v: "15+", l: "Instructors" }].map((s, i) => (
                <div key={i}>
                  <div style={{ fontSize: 26, fontWeight: 900, color: "#059669", ...G }}>{s.v}</div>
                  <div style={{ fontSize: 11, color: "#a8a29e", letterSpacing: 1.4, fontWeight: 600, ...B }}>{s.l.toUpperCase()}</div>
                </div>
              ))}
            </div>
          </div>
          <div style={{ position: "relative", display: "flex", justifyContent: "center", animation: "heroFade 1.1s cubic-bezier(.22,1,.36,1) 0.2s both" }}>
            <div style={{ position: "absolute", inset: -20, borderRadius: 32, background: "radial-gradient(circle,rgba(5,150,105,0.18),rgba(163,230,53,0.10),transparent 70%)", filter: "blur(24px)" }} />
            <div style={{ position: "relative", borderRadius: 28, overflow: "hidden", boxShadow: "0 32px 80px rgba(5,150,105,0.22),0 8px 24px rgba(0,0,0,0.10)", border: "3px solid rgba(255,255,255,0.90)", animation: "leafFloat 6s ease-in-out infinite" }}>
              <img src="https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=560&h=380&fit=crop" alt="Yoga" style={{ width: 520, height: 340, objectFit: "cover", display: "block" }} />
              <div style={{ position: "absolute", bottom: 14, left: 14, right: 14, padding: "12px 16px", borderRadius: 14, background: "rgba(255,255,255,0.96)", backdropFilter: "blur(10px)", display: "flex", alignItems: "center", gap: 10, boxShadow: "0 4px 18px rgba(0,0,0,0.10)" }}>
                <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#22c55e", animation: "pulse 2s infinite" }} />
                <span style={{ fontSize: 12, color: "#1c1917", fontWeight: 700, ...B }}>3 classes available today</span>
                <div style={{ marginLeft: "auto", padding: "3px 12px", borderRadius: 20, background: "linear-gradient(135deg,#a3e635,#059669)", fontSize: 10, color: "#fff", fontWeight: 800, letterSpacing: 1 }}>LIVE</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section id="features" style={{ padding: "100px 60px", background: "#fff", position: "relative", zIndex: 1 }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <Slide from="bottom">
            <div style={{ textAlign: "center", marginBottom: 60 }}>
              <div style={{ fontSize: 11, letterSpacing: 3, color: "#059669", fontWeight: 700, marginBottom: 12, ...B }}>WHAT WE OFFER</div>
              <h2 style={{ fontSize: 42, fontWeight: 900, color: "#1c1917", ...G }}>Everything You Need</h2>
              <div style={{ width: 60, height: 4, background: "linear-gradient(90deg,#a3e635,#059669)", borderRadius: 2, margin: "16px auto 0" }} />
            </div>
          </Slide>

          {/* Auto-sliding feature highlight bar */}
          <Slide from="bottom" delay={60}>
            <div style={{ marginBottom: 36, padding: "22px 32px", borderRadius: 20, background: features[featIdx].bg, border: `2px solid ${features[featIdx].border}`, display: "flex", alignItems: "center", gap: 20, transition: "all 0.5s ease", boxShadow: `0 8px 32px ${features[featIdx].color}22` }}>
              <div style={{ width: 56, height: 56, borderRadius: 16, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, boxShadow: `0 4px 14px ${features[featIdx].color}22`, flexShrink: 0 }}>{features[featIdx].icon}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 11, letterSpacing: 2, color: features[featIdx].color, fontWeight: 800, marginBottom: 4, ...B }}>SPOTLIGHT</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: "#1c1917", marginBottom: 4, ...G }}>{features[featIdx].title}</div>
                <div style={{ fontSize: 14, color: "#57534e", ...B }}>{features[featIdx].desc}</div>
              </div>
              <div style={{ display: "flex", gap: 6 }}>
                {features.map((_, i) => (
                  <div key={i} onClick={() => setFeatIdx(i)} style={{ width: i === featIdx ? 22 : 7, height: 7, borderRadius: 4, background: i === featIdx ? features[featIdx].color : "#e7e5e0", transition: "all 0.4s", cursor: "pointer" }} />
                ))}
              </div>
            </div>
          </Slide>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 24 }}>
            {features.map((f, i) => (
              <Slide key={i} from={i % 2 === 0 ? "left" : "right"} delay={i * 80}>
                <div style={{ padding: "34px 28px", borderRadius: 22, border: `2px solid ${i === featIdx ? f.border : "#f5f5f4"}`, background: i === featIdx ? f.bg : "#fafaf9", transition: "all 0.35s", cursor: "default", boxShadow: i === featIdx ? `0 12px 36px ${f.color}20` : "none" }}
                  onMouseEnter={e => { setFeatIdx(i); e.currentTarget.style.transform = "translateY(-7px)"; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = "none"; }}
                >
                  <div style={{ width: 52, height: 52, borderRadius: 16, background: f.color + "22", border: `2px solid ${f.border}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, marginBottom: 18 }}>{f.icon}</div>
                  <h3 style={{ fontSize: 18, fontWeight: 700, color: i === featIdx ? f.color : "#1c1917", marginBottom: 10, transition: "color 0.3s", ...G }}>{f.title}</h3>
                  <p style={{ fontSize: 14, color: "#78716c", lineHeight: 1.8, ...B }}>{f.desc}</p>
                  <div style={{ marginTop: 20, height: 3, borderRadius: 2, background: i === featIdx ? f.color : "#e7e5e0", transition: "all 0.4s", width: i === featIdx ? "100%" : "30%" }} />
                </div>
              </Slide>
            ))}
          </div>
        </div>
      </section>

      {/* ── ROLES ── */}
      <section id="roles" style={{ padding: "100px 60px", background: "linear-gradient(135deg,#fefcf7,#f0fdf4 50%,#fffbeb)", position: "relative", zIndex: 1 }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <Slide from="bottom">
            <div style={{ textAlign: "center", marginBottom: 50 }}>
              <div style={{ fontSize: 11, letterSpacing: 3, color: "#d97706", fontWeight: 700, marginBottom: 12, ...B }}>3 USER ROLES</div>
              <h2 style={{ fontSize: 42, fontWeight: 900, color: "#1c1917", ...G }}>Role-Based Access</h2>
              <div style={{ width: 60, height: 4, background: "linear-gradient(90deg,#d97706,#059669)", borderRadius: 2, margin: "16px auto 0" }} />
            </div>
          </Slide>
          <div style={{ display: "flex", justifyContent: "center", gap: 12, marginBottom: 36, flexWrap: "wrap" }}>
            {roles.map((r, i) => (
              <button key={i} onClick={() => setActiveRole(i)} style={{ padding: "10px 26px", borderRadius: 30, border: `2px solid ${activeRole === i ? r.color : "#e7e5e0"}`, background: activeRole === i ? r.color : "#fff", color: activeRole === i ? "#fff" : "#78716c", fontSize: 13, fontWeight: 700, cursor: "pointer", transition: "all 0.25s", ...B }}>
                {r.icon} {r.title}
              </button>
            ))}
          </div>
          <Slide from="bottom" delay={60}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 40, padding: "44px 48px", borderRadius: 28, border: `2px solid ${roles[activeRole].border}`, background: roles[activeRole].light, boxShadow: `0 16px 56px ${roles[activeRole].color}18`, transition: "all 0.4s" }}>
              <div>
                <div style={{ display: "inline-block", padding: "5px 14px", borderRadius: 20, background: roles[activeRole].color + "22", border: `1.5px solid ${roles[activeRole].border}`, fontSize: 10, letterSpacing: 2, color: roles[activeRole].color, fontWeight: 800, marginBottom: 18, ...B }}>{roles[activeRole].tag}</div>
                <div style={{ fontSize: 56, marginBottom: 14 }}>{roles[activeRole].icon}</div>
                <h3 style={{ fontSize: 30, fontWeight: 900, color: "#1c1917", marginBottom: 14, ...G }}>{roles[activeRole].title}</h3>
                <p style={{ fontSize: 15, color: "#57534e", lineHeight: 1.85, marginBottom: 28, ...B }}>{roles[activeRole].desc}</p>
                <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                  {roles[activeRole].showRegister ? (
                    <>
                      <button onClick={goSignup} style={{ padding: "12px 28px", borderRadius: 12, border: "none", background: roles[activeRole].color, color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer", boxShadow: `0 6px 20px ${roles[activeRole].color}45`, transition: "all 0.2s", ...B }}
                        onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; }}
                        onMouseLeave={e => { e.currentTarget.style.transform = "none"; }}
                      >{roles[activeRole].btn} →</button>
                      <button onClick={() => navigate("/login")} style={{ padding: "12px 28px", borderRadius: 12, border: `2px solid ${roles[activeRole].color}`, background: "transparent", color: roles[activeRole].color, fontSize: 13, fontWeight: 700, cursor: "pointer", transition: "all 0.2s", ...B }}
                        onMouseEnter={e => { e.currentTarget.style.background = roles[activeRole].light; }}
                        onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}
                      >Login →</button>
                    </>
                  ) : (
                    <button onClick={() => navigate("/login")} style={{ padding: "12px 28px", borderRadius: 12, border: "none", background: roles[activeRole].color, color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer", boxShadow: `0 6px 20px ${roles[activeRole].color}45`, transition: "all 0.2s", ...B }}
                      onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; }}
                      onMouseLeave={e => { e.currentTarget.style.transform = "none"; }}
                    >Super Admin Login →</button>
                  )}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 12, letterSpacing: 2, color: "#a8a29e", fontWeight: 700, marginBottom: 18, ...B }}>PERMISSIONS & FEATURES</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {roles[activeRole].perms.map((p, j) => (
                    <div key={j} style={{ display: "flex", alignItems: "center", gap: 12, padding: "13px 16px", borderRadius: 14, background: "#fff", border: `1.5px solid ${roles[activeRole].border}`, fontSize: 13, color: "#44403c", fontWeight: 500, transition: "transform 0.2s", ...B }}
                      onMouseEnter={e => e.currentTarget.style.transform = "translateX(5px)"}
                      onMouseLeave={e => e.currentTarget.style.transform = "none"}
                    >{p}</div>
                  ))}
                </div>
              </div>
            </div>
          </Slide>
        </div>
      </section>

      {/* ── CLASSES ── */}
      <section id="classes" style={{ padding: "100px 60px", background: "#fff", position: "relative", zIndex: 1 }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <Slide from="bottom">
            <div style={{ textAlign: "center", marginBottom: 60 }}>
              <div style={{ fontSize: 11, letterSpacing: 3, color: "#059669", fontWeight: 700, marginBottom: 12, ...B }}>SCHEDULE</div>
              <h2 style={{ fontSize: 42, fontWeight: 900, color: "#1c1917", ...G }}>Today's Classes</h2>
              <div style={{ width: 60, height: 4, background: "linear-gradient(90deg,#059669,#a3e635)", borderRadius: 2, margin: "16px auto 0" }} />
            </div>
          </Slide>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 20 }}>
            {classes.map((c, i) => (
              <Slide key={i} from="bottom" delay={i * 90}>
                <div style={{ padding: "30px 22px", borderRadius: 22, border: `2px solid ${c.color}33`, background: `linear-gradient(160deg,${c.color}12,#fff)`, transition: "all 0.28s", cursor: "pointer" }}
                  onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-8px)"; e.currentTarget.style.boxShadow = `0 18px 48px ${c.color}25`; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none"; }}
                >
                  <div style={{ fontSize: 42, marginBottom: 16 }}>{c.emoji}</div>
                  <h3 style={{ fontSize: 17, fontWeight: 700, color: "#1c1917", marginBottom: 8, ...G }}>{c.name}</h3>
                  <div style={{ fontSize: 13, color: "#78716c", marginBottom: 6, ...B }}>🕐 {c.time}</div>
                  <div style={{ fontSize: 12, padding: "3px 10px", borderRadius: 20, background: c.color + "22", color: c.color, display: "inline-block", fontWeight: 700, marginBottom: 16, ...B }}>{c.level}</div>
                  <div style={{ fontSize: 12, color: "#a8a29e", marginBottom: 18, ...B }}>{c.spots} spots left</div>
                  <button onClick={goSignup} style={{ width: "100%", padding: "10px", borderRadius: 10, border: `2px solid ${c.color}`, background: "transparent", color: c.color, fontSize: 13, fontWeight: 700, cursor: "pointer", transition: "all 0.2s", ...B }}
                    onMouseEnter={e => { e.currentTarget.style.background = c.color; e.currentTarget.style.color = "#fff"; }}
                    onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = c.color; }}
                  >Book Now</button>
                </div>
              </Slide>
            ))}
          </div>
        </div>
      </section>

      {/* ── SHOP ── */}
      <section id="shop" style={{ padding: "100px 60px", background: "linear-gradient(135deg,#fffbeb,#fefcf7 60%,#f0fdf4)", position: "relative", zIndex: 1 }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 70, alignItems: "center" }}>
          <Slide from="left">
            <div>
              <div style={{ fontSize: 11, letterSpacing: 3, color: "#d97706", fontWeight: 700, marginBottom: 14, ...B }}>YOGA ESSENTIALS SHOP</div>
              <h2 style={{ fontSize: 40, fontWeight: 900, color: "#1c1917", lineHeight: 1.15, marginBottom: 18, ...G }}>Everything for<br /><span style={{ color: "#d97706", fontStyle: "italic" }}>Your Practice</span></h2>
              <p style={{ fontSize: 15, color: "#57534e", lineHeight: 1.85, marginBottom: 32, ...B }}>Browse our curated collection of yoga mats, blocks, straps, and apparel. Fast delivery, quality guaranteed.</p>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {shopItems.map((item, i) => (
                  <div key={i} onClick={goSignup} style={{ display: "flex", alignItems: "center", gap: 16, padding: "14px 18px", borderRadius: 16, background: i === shopIdx ? "#fff" : "rgba(255,255,255,0.5)", border: `2px solid ${i === shopIdx ? "#fcd34d" : "#f5f5f4"}`, transition: "all 0.4s", boxShadow: i === shopIdx ? "0 8px 28px rgba(217,119,6,0.14)" : "none", cursor: "pointer" }}
                    onMouseEnter={e => { e.currentTarget.style.transform = "translateX(5px)"; }}
                    onMouseLeave={e => { e.currentTarget.style.transform = "none"; }}
                  >
                    <div style={{ fontSize: 30, width: 48, textAlign: "center" }}>{item.emoji}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 700, color: "#1c1917", ...B }}>{item.name}</div>
                      <div style={{ fontSize: 12, color: "#a8a29e", ...B }}>{item.tag}</div>
                    </div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: "#d97706", ...G }}>{item.price}</div>
                  </div>
                ))}
              </div>
              <button onClick={goSignup} style={{ marginTop: 28, padding: "13px 30px", borderRadius: 12, border: "none", background: "linear-gradient(135deg,#fbbf24,#d97706)", color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer", boxShadow: "0 6px 20px rgba(217,119,6,0.38)", transition: "all 0.2s", ...B }}
                onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; }}
                onMouseLeave={e => { e.currentTarget.style.transform = "none"; }}
              >Shop All Products 🛒</button>
            </div>
          </Slide>
          <Slide from="right" delay={100}>
            <div onClick={goSignup} style={{ borderRadius: 28, overflow: "hidden", boxShadow: "0 24px 70px rgba(217,119,6,0.18)", border: "3px solid rgba(255,255,255,0.90)", cursor: "pointer" }}>
              <img src="https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=520&h=380&fit=crop" alt="Yoga Shop" style={{ width: "100%", height: 360, objectFit: "cover", display: "block" }} />
            </div>
          </Slide>
        </div>
      </section>

      {/* ── WEATHER ── */}
      <section id="weather" style={{ padding: "100px 60px", background: "#fff", position: "relative", zIndex: 1 }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <Slide from="bottom">
            <div style={{ textAlign: "center", marginBottom: 60 }}>
              <div style={{ fontSize: 11, letterSpacing: 3, color: "#0ea5e9", fontWeight: 700, marginBottom: 12, ...B }}>SMART WEATHER SYSTEM</div>
              <h2 style={{ fontSize: 42, fontWeight: 900, color: "#1c1917", ...G }}>Weather-Aware Classes</h2>
              <div style={{ width: 60, height: 4, background: "linear-gradient(90deg,#0ea5e9,#059669)", borderRadius: 2, margin: "16px auto 0" }} />
              <p style={{ fontSize: 15, color: "#78716c", marginTop: 16, maxWidth: 560, margin: "16px auto 0", lineHeight: 1.8, ...B }}>When heavy rain or extreme heat is detected, admins can cancel classes and instantly notify all registered users.</p>
            </div>
          </Slide>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 24 }}>
            {[
              { icon: "☀️", title: "Clear Day", status: "Class Active", desc: "Perfect conditions. All sessions running as scheduled.", color: "#d97706", bg: "#fffbeb", border: "#fcd34d", badge: "GO" },
              { icon: "🌧️", title: "Heavy Rain", status: "Class Cancelled", desc: "Storm detected. Admin cancelled sessions and notified all members.", color: "#ef4444", bg: "#fef2f2", border: "#fca5a5", badge: "CANCELLED" },
              { icon: "🌡️", title: "Extreme Heat", status: "Class Cancelled", desc: "Unsafe temperatures. Outdoor sessions cancelled for member safety.", color: "#f59e0b", bg: "#fffbeb", border: "#fcd34d", badge: "ALERT" },
            ].map((w, i) => (
              <Slide key={i} from={i === 0 ? "left" : i === 2 ? "right" : "bottom"} delay={i * 100}>
                <div style={{ padding: "36px 28px", borderRadius: 24, border: `2px solid ${w.border}`, background: w.bg, transition: "all 0.28s" }}
                  onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-7px)"; e.currentTarget.style.boxShadow = `0 18px 48px ${w.color}20`; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none"; }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                    <div style={{ fontSize: 48 }}>{w.icon}</div>
                    <div style={{ padding: "4px 12px", borderRadius: 20, background: w.color, color: "#fff", fontSize: 10, fontWeight: 800, letterSpacing: 1.2, ...B }}>{w.badge}</div>
                  </div>
                  <h3 style={{ fontSize: 20, fontWeight: 800, color: "#1c1917", marginBottom: 8, ...G }}>{w.title}</h3>
                  <div style={{ fontSize: 12, color: w.color, fontWeight: 700, marginBottom: 12, letterSpacing: 0.5, ...B }}>{w.status}</div>
                  <p style={{ fontSize: 13, color: "#78716c", lineHeight: 1.8, ...B }}>{w.desc}</p>
                </div>
              </Slide>
            ))}
          </div>
          <Slide from="bottom" delay={80}>
            <div style={{ marginTop: 36, padding: "28px 36px", borderRadius: 20, background: "linear-gradient(135deg,#ecfdf5,#dbeafe)", border: "2px solid #93c5fd", display: "flex", alignItems: "center", gap: 24, flexWrap: "wrap" }}>
              <div style={{ fontSize: 40 }}>🔔</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 17, fontWeight: 800, color: "#1c1917", marginBottom: 6, ...G }}>Automatic User Notifications</div>
                <div style={{ fontSize: 14, color: "#57534e", lineHeight: 1.7, ...B }}>When an admin cancels a class due to weather, every registered user instantly receives a notification — no one is left uninformed.</div>
              </div>
              <button onClick={goSignup} style={{ padding: "12px 26px", borderRadius: 12, border: "none", background: "linear-gradient(135deg,#3b82f6,#0ea5e9)", color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap", boxShadow: "0 6px 18px rgba(14,165,233,0.38)", transition: "all 0.2s", ...B }}
                onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; }}
                onMouseLeave={e => { e.currentTarget.style.transform = "none"; }}
              >Enable Alerts 📲</button>
            </div>
          </Slide>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ background: "linear-gradient(135deg,#1c1917,#292524)", borderTop: "1px solid rgba(255,255,255,0.06)", position: "relative", zIndex: 1 }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "60px 60px 0" }}>
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: 48, paddingBottom: 48, borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
                <div style={{ width: 38, height: 38, borderRadius: 12, background: "linear-gradient(135deg,#a3e635,#059669)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>🧘</div>
                <span style={{ fontSize: 18, fontWeight: 900, color: "#e7e5e0", ...G }}>Yoga<span style={{ color: "#a3e635" }}>Flow</span></span>
              </div>
              <p style={{ fontSize: 13, color: "#78716c", lineHeight: 1.85, maxWidth: 250, ...B }}>The smarter way to book yoga classes, shop essentials, and stay informed with real-time weather alerts.</p>
              <div style={{ marginTop: 20, display: "inline-flex", alignItems: "center", gap: 8, padding: "8px 14px", borderRadius: 10, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.10)" }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#22c55e", animation: "pulse 2s infinite" }} />
                <span style={{ fontSize: 10, color: "#a8a29e", letterSpacing: 1.5, fontWeight: 600, ...B }}>SYSTEM ONLINE</span>
              </div>
            </div>
            {[
              { title: "NAVIGATE", items: navLinks.map(n => n.label) },
              { title: "ROLES", items: ["Super Admin", "Studio Admin", "User / Member"] },
              { title: "FEATURES", items: ["Class Booking", "Weather Alerts", "Yoga Shop", "Notifications"] },
            ].map((col, i) => (
              <div key={i}>
                <h4 style={{ fontSize: 10, letterSpacing: 2, color: "#a8a29e", marginBottom: 18, fontWeight: 700, ...B }}>{col.title}</h4>
                <ul style={{ listStyle: "none", padding: 0 }}>
                  {col.items.map((item, j) => (
                    <li key={j} style={{ marginBottom: 12 }}>
                      <span style={{ fontSize: 13, color: "#78716c", cursor: "pointer", transition: "color 0.2s", ...B }}
                        onMouseEnter={e => e.currentTarget.style.color = "#a3e635"}
                        onMouseLeave={e => e.currentTarget.style.color = "#78716c"}
                      >{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div style={{ padding: "22px 60px", display: "flex", justifyContent: "space-between", alignItems: "center", maxWidth: 1100, margin: "0 auto" }}>
          <span style={{ fontSize: 12, color: "#57534e", ...B }}>© 2026 YogaFlow — Yoga Class Registration System. All rights reserved.</span>
          <div style={{ display: "flex", gap: 20 }}>
            {["Privacy", "Terms", "Contact"].map((s, i) => (
              <span key={i} style={{ fontSize: 12, color: "#57534e", cursor: "pointer", transition: "color 0.2s", ...B }}
                onMouseEnter={e => e.currentTarget.style.color = "#a3e635"}
                onMouseLeave={e => e.currentTarget.style.color = "#57534e"}
              >{s}</span>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}