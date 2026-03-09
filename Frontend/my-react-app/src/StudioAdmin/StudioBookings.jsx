import { useState, useEffect } from "react";
import axios from "axios";


const G = { fontFamily: "'Cormorant Garamond', Georgia, serif" };
const B = { fontFamily: "'Plus Jakarta Sans', 'Segoe UI', sans-serif" };

const STATUS_STYLE = {
  CONFIRMED:  { bg: "#ecfdf5", color: "#059669", border: "#6ee7b7" },
  CANCELLED:  { bg: "#fef2f2", color: "#ef4444", border: "#fca5a5" },
  WAITLISTED: { bg: "#fffbeb", color: "#d97706", border: "#fcd34d" },
  ATTENDED:   { bg: "#e0f2fe", color: "#0ea5e9", border: "#7dd3fc" },
  NO_SHOW:    { bg: "#f5f5f4", color: "#78716c", border: "#e7e5e0" },
};

function StudioBookings() {
  const adminId = sessionStorage.getItem("id");

  const [bookings, setBookings] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [filter,   setFilter]   = useState("ALL");
  const [search,   setSearch]   = useState("");
  const [error,    setError]    = useState("");

  useEffect(() => { fetchBookings(); }, []);

  const fetchBookings = async () => {
    setLoading(true); setError("");
    try {
      // GET http://localhost:8080/api/bookings/admin/{adminId}
      const res = await axios.get(`http://localhost:8080/api/bookings/admin/${adminId}`);
      setBookings(Array.isArray(res.data) ? res.data : []);
    } catch { setError("Failed to load bookings."); }
    finally   { setLoading(false); }
  };

  const filtered = bookings.filter(b => {
    const matchFilter = filter === "ALL" || b.status === filter;
    const matchSearch =
      b.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
      b.yogaClass?.className?.toLowerCase().includes(search.toLowerCase()) ||
      b.bookingReference?.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const revenue = bookings.filter(b => b.status === "CONFIRMED").reduce((s, b) => s + (b.amount || 0), 0);

  const STATS = [
    { label: "Total",     value: bookings.length,                                       color: "#059669", bg: "#ecfdf5", border: "#6ee7b7", icon: "📋" },
    { label: "Confirmed", value: bookings.filter(b => b.status === "CONFIRMED").length, color: "#0ea5e9", bg: "#e0f2fe", border: "#7dd3fc", icon: "✅" },
    { label: "Cancelled", value: bookings.filter(b => b.status === "CANCELLED").length, color: "#ef4444", bg: "#fef2f2", border: "#fca5a5", icon: "❌" },
    { label: "Revenue",   value: `₹${revenue.toLocaleString()}`,                        color: "#d97706", bg: "#fffbeb", border: "#fcd34d", icon: "💰" },
  ];

  return (
    <div style={{ background: "linear-gradient(160deg,#f0fdf4,#ecfdf5)", minHeight: "100vh" }}>
      <style>{`@keyframes fadeUp{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}`}</style>

      <div style={{ padding: "36px 48px", maxWidth: 1320, margin: "0 auto" }}>

        {/* Header */}
        <div style={{ marginBottom: 28, animation: "fadeUp 0.6s ease both" }}>
          <div style={{ fontSize: 10, letterSpacing: 3.5, color: "#059669", fontWeight: 700, marginBottom: 7, ...B }}>STUDIO ADMIN</div>
          <h1 style={{ fontSize: 32, fontWeight: 700, color: "#1c1917", ...G }}>Bookings</h1>
          <p style={{ fontSize: 14, color: "#78716c", marginTop: 4, ...B }}>All bookings for your yoga classes.</p>
        </div>

        {error && (
          <div style={{ padding: "13px 18px", borderRadius: 12, background: "#fef2f2", border: "2px solid #fca5a5", color: "#ef4444", fontSize: 13, fontWeight: 600, marginBottom: 20, display: "flex", alignItems: "center", gap: 12, ...B }}>
            ⚠️ {error}
            <button onClick={fetchBookings} style={{ marginLeft: "auto", padding: "6px 14px", borderRadius: 8, border: "none", background: "#ef4444", color: "#fff", fontSize: 12, fontWeight: 700, cursor: "pointer", ...B }}>Retry</button>
          </div>
        )}

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 28 }}>
          {STATS.map((s, i) => (
            <div key={i} style={{ padding: "22px", borderRadius: 18, background: s.bg, border: `2px solid ${s.border}`, animation: `fadeUp 0.5s ease ${i * 70}ms both`, transition: "transform 0.2s" }}
              onMouseEnter={e => e.currentTarget.style.transform = "translateY(-3px)"}
              onMouseLeave={e => e.currentTarget.style.transform = "none"}
            >
              <div style={{ fontSize: 26, marginBottom: 10 }}>{s.icon}</div>
              <div style={{ fontSize: 28, fontWeight: 700, color: s.color, ...G }}>{loading ? "…" : s.value}</div>
              <div style={{ fontSize: 11, color: "#78716c", fontWeight: 600, marginTop: 4, ...B }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Filter + Search */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22, flexWrap: "wrap", gap: 12 }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {["ALL", "CONFIRMED", "CANCELLED", "WAITLISTED", "ATTENDED"].map(f => (
              <button key={f} onClick={() => setFilter(f)} style={{
                padding: "8px 16px", borderRadius: 20, fontSize: 12, fontWeight: 700, cursor: "pointer", transition: "all 0.2s",
                border: `2px solid ${filter === f ? "#059669" : "#e7e5e0"}`,
                background: filter === f ? "#059669" : "#fff",
                color: filter === f ? "#fff" : "#78716c", ...B,
              }}>{f}</button>
            ))}
          </div>
          <div style={{ position: "relative" }}>
            <span style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", fontSize: 13 }}>🔍</span>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search student, class, reference…"
              style={{ padding: "10px 16px 10px 38px", borderRadius: 12, border: "2px solid #d1fae5", fontSize: 13, width: 280, color: "#1c1917", outline: "none", ...B }}
              onFocus={e => e.target.style.borderColor = "#059669"}
              onBlur={e  => e.target.style.borderColor = "#d1fae5"}
            />
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div style={{ padding: 48, textAlign: "center", color: "#a8a29e", fontSize: 15, ...B }}>Loading bookings…</div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: 40, borderRadius: 20, background: "#ecfdf5", border: "2px solid #6ee7b7", textAlign: "center", color: "#059669", fontWeight: 600, ...B }}>No bookings found</div>
        ) : (
          <div style={{ borderRadius: 20, overflow: "hidden", border: "2px solid #d1fae5", background: "#fff", boxShadow: "0 4px 24px rgba(5,150,105,0.08)" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "linear-gradient(135deg,#059669,#047857)" }}>
                  {["Student", "Email", "Class", "Reference", "Pricing", "Amount", "Status", "Booked At"].map((h, i) => (
                    <th key={i} style={{ padding: "13px 16px", textAlign: "left", fontSize: 10, fontWeight: 700, color: "#fff", letterSpacing: 1.2, whiteSpace: "nowrap", ...B }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((b, i) => {
                  const sc = STATUS_STYLE[b.status] || STATUS_STYLE.NO_SHOW;
                  return (
                    <tr key={i} style={{ borderBottom: "1px solid #f0fdf4", transition: "background 0.2s" }}
                      onMouseEnter={e => e.currentTarget.style.background = "#f0fdf4"}
                      onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                    >
                      <td style={{ padding: "13px 16px", fontSize: 13, fontWeight: 700, color: "#1c1917", ...B }}>{b.user?.name || "—"}</td>
                      <td style={{ padding: "13px 16px", fontSize: 12, color: "#78716c", ...B }}>{b.user?.email || "—"}</td>
                      <td style={{ padding: "13px 16px", fontSize: 13, color: "#57534e", ...B }}>{b.yogaClass?.className || "—"}</td>
                      <td style={{ padding: "13px 16px", fontSize: 11, fontWeight: 700, color: "#059669", fontFamily: "monospace" }}>{b.bookingReference}</td>
                      <td style={{ padding: "13px 16px" }}>
                        <span style={{ padding: "3px 10px", borderRadius: 20, fontSize: 10, fontWeight: 700, background: "#ecfdf5", color: "#059669", ...B }}>{b.pricingType}</span>
                      </td>
                      <td style={{ padding: "13px 16px", fontSize: 13, fontWeight: 700, color: "#059669", ...G }}>₹{b.amount}</td>
                      <td style={{ padding: "13px 16px" }}>
                        <span style={{ padding: "4px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, background: sc.bg, color: sc.color, border: `1px solid ${sc.border}`, ...B }}>{b.status}</span>
                      </td>
                      <td style={{ padding: "13px 16px", fontSize: 12, color: "#a8a29e", whiteSpace: "nowrap", ...B }}>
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
  );
}

export default StudioBookings;