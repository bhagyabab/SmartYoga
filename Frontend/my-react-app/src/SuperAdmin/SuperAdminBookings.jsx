import { useState, useEffect } from "react";
import axios from "axios";

const G = { fontFamily: "'Playfair Display', Georgia, serif" };
const B = { fontFamily: "'DM Sans', 'Segoe UI', sans-serif" };
const API = "http://localhost:8080";

const statusColor = {
  CONFIRMED:  { bg: "#ecfdf5", color: "#059669", border: "#6ee7b7" },
  CANCELLED:  { bg: "#fef2f2", color: "#ef4444", border: "#fca5a5" },
  WAITLISTED: { bg: "#fffbeb", color: "#d97706", border: "#fcd34d" },
  ATTENDED:   { bg: "#e0f2fe", color: "#0ea5e9", border: "#7dd3fc" },
  NO_SHOW:    { bg: "#f5f5f4", color: "#78716c", border: "#e7e5e0" },
};

export default function SuperAdminBookings() {
  const [admins,   setAdmins]   = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState("");
  const [filter,   setFilter]   = useState("ALL");
  const [error,    setError]    = useState("");

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch all studio admins first, then fetch bookings per admin
      const adminsRes = await axios.get(`${API}/api/superadmin/admins`);
      const adminList = adminsRes.data || [];
      setAdmins(adminList);

      // Fetch bookings for each admin and combine
      const allBookings = await Promise.all(
        adminList.map(a =>
          axios.get(`${API}/api/bookings/admin/${a.id}`)
            .then(r => (r.data || []).map(b => ({ ...b, adminName: a.name, studioName: a.studioName })))
            .catch(() => [])
        )
      );
      setBookings(allBookings.flat().sort((a, b) => new Date(b.bookedAt) - new Date(a.bookedAt)));
    } catch (err) {
      setError("Failed to load bookings data.");
    } finally {
      setLoading(false);
    }
  };

  const filtered = bookings.filter(b => {
    const matchFilter = filter === "ALL" || b.status === filter;
    const matchSearch =
      b.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
      b.yogaClass?.className?.toLowerCase().includes(search.toLowerCase()) ||
      b.bookingReference?.toLowerCase().includes(search.toLowerCase()) ||
      b.yogaClass?.district?.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const stats = [
    { label: "Total Bookings",  value: bookings.length,                                    color: "#7c3aed", bg: "#f5f3ff", border: "#c4b5fd", icon: "📋" },
    { label: "Confirmed",       value: bookings.filter(b => b.status === "CONFIRMED").length,  color: "#059669", bg: "#ecfdf5", border: "#6ee7b7", icon: "✅" },
    { label: "Cancelled",       value: bookings.filter(b => b.status === "CANCELLED").length,  color: "#ef4444", bg: "#fef2f2", border: "#fca5a5", icon: "❌" },
    { label: "Total Revenue",   value: "₹" + bookings.filter(b => b.status === "CONFIRMED").reduce((s, b) => s + (b.amount || 0), 0).toLocaleString(), color: "#d97706", bg: "#fffbeb", border: "#fcd34d", icon: "💰" },
  ];

  return (
    <div style={{ padding: "36px 44px", maxWidth: 1200, margin: "0 auto" }}>
      <style>{`@keyframes fadeUp{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}`}</style>

      {/* ── HEADER ── */}
      <div style={{ marginBottom: 28, animation: "fadeUp 0.6s ease both" }}>
        <div style={{ fontSize: 11, letterSpacing: 2.5, color: "#7c3aed", fontWeight: 700, marginBottom: 6, ...B }}>SUPER ADMIN</div>
        <h1 style={{ fontSize: 30, fontWeight: 900, color: "#1c1917", ...G }}>All Bookings</h1>
        <p style={{ fontSize: 14, color: "#78716c", marginTop: 4, ...B }}>Platform-wide booking overview across all studios.</p>
      </div>

      {error && (
        <div style={{ padding: "12px 16px", borderRadius: 12, background: "#fef2f2", border: "1.5px solid #fca5a5", color: "#ef4444", fontSize: 13, fontWeight: 600, marginBottom: 20, ...B }}>⚠️ {error}</div>
      )}

      {/* ── STATS ── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 28 }}>
        {stats.map((s, i) => (
          <div key={i} style={{ padding: "20px 22px", borderRadius: 18, background: s.bg, border: `2px solid ${s.border}`, animation: `fadeUp 0.5s ease ${i * 70}ms both` }}>
            <div style={{ fontSize: 28, marginBottom: 10 }}>{s.icon}</div>
            <div style={{ fontSize: 26, fontWeight: 900, color: s.color, ...G }}>{loading ? "..." : s.value}</div>
            <div style={{ fontSize: 11, color: "#78716c", fontWeight: 600, letterSpacing: 0.5, marginTop: 4, ...B }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* ── FILTER + SEARCH ── */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, flexWrap: "wrap", gap: 12 }}>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {["ALL", "CONFIRMED", "CANCELLED", "WAITLISTED", "ATTENDED"].map(f => (
            <button key={f} onClick={() => setFilter(f)} style={{
              padding: "8px 16px", borderRadius: 20, border: `2px solid ${filter === f ? "#7c3aed" : "#e7e5e0"}`,
              background: filter === f ? "#7c3aed" : "#fff", color: filter === f ? "#fff" : "#78716c",
              fontSize: 12, fontWeight: 700, cursor: "pointer", transition: "all 0.2s", ...B,
            }}>{f}</button>
          ))}
        </div>
        <div style={{ position: "relative" }}>
          <span style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", fontSize: 14 }}>🔍</span>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search user, class, reference..."
            style={{ padding: "10px 16px 10px 40px", borderRadius: 12, border: "2px solid #e7e5e0", fontSize: 13, color: "#1c1917", width: 270, ...B }}
            onFocus={e => e.target.style.borderColor = "#7c3aed"}
            onBlur={e => e.target.style.borderColor = "#e7e5e0"}
          />
        </div>
      </div>

      {/* ── TABLE ── */}
      {loading ? (
        <div style={{ padding: 48, textAlign: "center", color: "#a8a29e", fontSize: 15, ...B }}>Loading bookings...</div>
      ) : filtered.length === 0 ? (
        <div style={{ padding: "40px", borderRadius: 20, background: "#f5f3ff", border: "2px solid #c4b5fd", textAlign: "center", color: "#7c3aed", fontWeight: 600, fontSize: 14, ...B }}>No bookings found</div>
      ) : (
        <div style={{ borderRadius: 20, overflow: "hidden", border: "2px solid #ede9fe", background: "#fff" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "linear-gradient(135deg,#7c3aed,#6d28d9)" }}>
                {["Reference", "User", "Class", "District", "Studio", "Pricing", "Amount", "Status", "Booked At"].map((h, i) => (
                  <th key={i} style={{ padding: "14px 14px", textAlign: "left", fontSize: 11, fontWeight: 700, color: "#fff", letterSpacing: 1.1, whiteSpace: "nowrap", ...B }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((b, i) => {
                const sc = statusColor[b.status] || statusColor.NO_SHOW;
                return (
                  <tr key={i} style={{ borderBottom: "1px solid #f5f3ff", transition: "background 0.2s" }}
                    onMouseEnter={e => e.currentTarget.style.background = "#faf8ff"}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                  >
                    <td style={{ padding: "13px 14px", fontSize: 11, fontWeight: 700, color: "#7c3aed", fontFamily: "monospace" }}>{b.bookingReference}</td>
                    <td style={{ padding: "13px 14px", fontSize: 13, fontWeight: 600, color: "#1c1917", ...B }}>{b.user?.name || "—"}</td>
                    <td style={{ padding: "13px 14px", fontSize: 13, color: "#57534e", ...B }}>{b.yogaClass?.className || "—"}</td>
                    <td style={{ padding: "13px 14px", fontSize: 12, color: "#57534e", ...B }}>📍 {b.yogaClass?.district || "—"}</td>
                    <td style={{ padding: "13px 14px", fontSize: 12, color: "#78716c", ...B }}>{b.studioName || "—"}</td>
                    <td style={{ padding: "13px 14px" }}>
                      <span style={{ padding: "3px 10px", borderRadius: 20, fontSize: 10, fontWeight: 700, background: "#f5f3ff", color: "#7c3aed", ...B }}>{b.pricingType}</span>
                    </td>
                    <td style={{ padding: "13px 14px", fontSize: 13, fontWeight: 700, color: "#059669", ...G }}>₹{b.amount}</td>
                    <td style={{ padding: "13px 14px" }}>
                      <span style={{ padding: "4px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, background: sc.bg, color: sc.color, border: `1px solid ${sc.border}`, ...B }}>{b.status}</span>
                    </td>
                    <td style={{ padding: "13px 14px", fontSize: 12, color: "#a8a29e", whiteSpace: "nowrap", ...B }}>
                      {b.bookedAt ? new Date(b.bookedAt).toLocaleDateString() : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}