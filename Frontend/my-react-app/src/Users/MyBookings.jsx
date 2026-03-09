import { useState, useEffect } from "react";
import axios from "axios";

const G   = { fontFamily: "'Cormorant Garamond', Georgia, serif" };
const B   = { fontFamily: "'Plus Jakarta Sans', 'Segoe UI', sans-serif" };
const API = "http://localhost:8080";

const STATUS_STYLE = {
  CONFIRMED:  { bg: "#fffbeb", color: "#d97706", border: "#fcd34d", icon: "✅" },
  CANCELLED:  { bg: "#fef2f2", color: "#ef4444", border: "#fca5a5", icon: "❌" },
  WAITLISTED: { bg: "#f5f3ff", color: "#7c3aed", border: "#c4b5fd", icon: "⏳" },
  ATTENDED:   { bg: "#e0f2fe", color: "#0ea5e9", border: "#7dd3fc", icon: "🎯" },
  NO_SHOW:    { bg: "#f5f5f4", color: "#78716c", border: "#e7e5e0", icon: "👻" },
};

function MyBookings() {
  const userId = sessionStorage.getItem("id");
  const [bookings, setBookings] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [filter,   setFilter]   = useState("ALL");
  const [search,   setSearch]   = useState("");
  const [toast,    setToast]    = useState(null);
  const [confirm,  setConfirm]  = useState(null);

  useEffect(() => { fetchBookings(); }, []);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/api/bookings/my/${userId}`);
      setBookings(Array.isArray(res.data) ? res.data.sort((a, b) => new Date(b.bookedAt) - new Date(a.bookedAt)) : []);
    } catch { showToast("Failed to load bookings", "error"); }
    finally { setLoading(false); }
  };

  const cancelBooking = async (id) => {
    try {
      await axios.put(`${API}/api/bookings/${id}/cancel`);
      setBookings(prev => prev.map(b => b.id === id ? { ...b, status: "CANCELLED" } : b));
      showToast("Booking cancelled successfully");
    } catch { showToast("Failed to cancel booking", "error"); }
    setConfirm(null);
  };

  const showToast = (msg, type = "success") => { setToast({ msg, type }); setTimeout(() => setToast(null), 3500); };

  const filtered = bookings.filter(b => {
    const matchFilter = filter === "ALL" || b.status === filter;
    const matchSearch = b.yogaClass?.className?.toLowerCase().includes(search.toLowerCase()) || b.bookingReference?.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const totalSpent = bookings.filter(b => b.status === "CONFIRMED" || b.status === "ATTENDED").reduce((s, b) => s + (b.amount || 0), 0);

  const STATS = [
    { label: "Total",      value: bookings.length,                                          icon: "📋", color: "#d97706", bg: "#fffbeb",  border: "#fcd34d" },
    { label: "Confirmed",  value: bookings.filter(b => b.status === "CONFIRMED").length,    icon: "✅", color: "#059669", bg: "#ecfdf5",  border: "#6ee7b7" },
    { label: "Attended",   value: bookings.filter(b => b.status === "ATTENDED").length,     icon: "🎯", color: "#0ea5e9", bg: "#e0f2fe",  border: "#7dd3fc" },
    { label: "Total Spent",value: `₹${totalSpent.toLocaleString()}`,                        icon: "💰", color: "#7c3aed", bg: "#f5f3ff",  border: "#c4b5fd" },
  ];

  return (
    <div style={{ background: "linear-gradient(160deg,#fffbeb,#fefce8,#fff7ed)", minHeight: "100vh" }}>
      <style>{`
        @keyframes fadeUp  { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }
        @keyframes toastIn { from{opacity:0;transform:translateX(40px)} to{opacity:1;transform:translateX(0)} }
        @keyframes popIn   { from{opacity:0;transform:scale(0.92)} to{opacity:1;transform:scale(1)} }
        .brow:hover { background:#fffbeb !important; }
      `}</style>

      {toast && <div style={{ position: "fixed", top: 80, right: 28, zIndex: 999, padding: "13px 20px", borderRadius: 14, background: toast.type === "error" ? "#fef2f2" : "#ecfdf5", border: `2px solid ${toast.type === "error" ? "#fca5a5" : "#6ee7b7"}`, color: toast.type === "error" ? "#ef4444" : "#059669", fontSize: 13, fontWeight: 700, boxShadow: "0 8px 28px rgba(0,0,0,0.13)", animation: "toastIn 0.3s ease both", ...B }}>{toast.msg}</div>}

      {confirm && (
        <div style={{ position: "fixed", inset: 0, zIndex: 500, background: "rgba(0,0,0,0.40)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ padding: "36px 40px", borderRadius: 24, background: "#fff", maxWidth: 400, width: "90%", textAlign: "center", boxShadow: "0 24px 60px rgba(0,0,0,0.20)", animation: "popIn 0.25s ease both" }}>
            <div style={{ fontSize: 48, marginBottom: 14 }}>❌</div>
            <h3 style={{ fontSize: 20, fontWeight: 700, color: "#1c1917", marginBottom: 10, ...G }}>Cancel Booking?</h3>
            <p style={{ fontSize: 14, color: "#78716c", marginBottom: 24, lineHeight: 1.6, ...B }}>Cancel your booking for <strong>{confirm.className}</strong>? This action cannot be undone.</p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              <button onClick={() => setConfirm(null)} style={{ padding: "11px 28px", borderRadius: 12, border: "2px solid #e7e5e0", background: "#fff", color: "#78716c", fontSize: 14, fontWeight: 700, cursor: "pointer", ...B }}>Keep It</button>
              <button onClick={() => cancelBooking(confirm.id)} style={{ padding: "11px 28px", borderRadius: 12, border: "none", background: "#ef4444", color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer", ...B }}>Cancel Booking</button>
            </div>
          </div>
        </div>
      )}

      <div style={{ padding: "36px 48px", maxWidth: 1200, margin: "0 auto" }}>
        {/* Header */}
        <div style={{ marginBottom: 28, animation: "fadeUp 0.6s ease both" }}>
          <div style={{ fontSize: 10, letterSpacing: 3, color: "#d97706", fontWeight: 700, marginBottom: 6, ...B }}>USER</div>
          <h1 style={{ fontSize: 34, fontWeight: 700, color: "#1c1917", ...G }}>My Bookings</h1>
          <p style={{ fontSize: 14, color: "#78716c", marginTop: 4, ...B }}>All your yoga class bookings in one place.</p>
        </div>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 18, marginBottom: 28 }}>
          {STATS.map((s, i) => (
            <div key={i} style={{ padding: "22px", borderRadius: 20, background: s.bg, border: `2px solid ${s.border}`, animation: `fadeUp 0.5s ease ${i * 70}ms both` }}>
              <div style={{ fontSize: 28, marginBottom: 10 }}>{s.icon}</div>
              <div style={{ fontSize: 28, fontWeight: 700, color: s.color, ...G }}>{loading ? "…" : s.value}</div>
              <div style={{ fontSize: 11, color: "#78716c", fontWeight: 600, marginTop: 4, ...B }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Filter + Search */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22, flexWrap: "wrap", gap: 12 }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {["ALL", "CONFIRMED", "ATTENDED", "CANCELLED", "WAITLISTED"].map(f => (
              <button key={f} onClick={() => setFilter(f)} style={{ padding: "8px 16px", borderRadius: 20, fontSize: 12, fontWeight: 700, cursor: "pointer", transition: "all 0.2s", border: `2px solid ${filter === f ? "#d97706" : "#e7e5e0"}`, background: filter === f ? "#d97706" : "#fff", color: filter === f ? "#fff" : "#78716c", ...B }}>{f}</button>
            ))}
          </div>
          <div style={{ position: "relative" }}>
            <span style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", fontSize: 14 }}>🔍</span>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search class or reference…"
              style={{ padding: "10px 16px 10px 40px", borderRadius: 12, border: "2px solid #fde68a", fontSize: 13, width: 260, color: "#1c1917", outline: "none", ...B }}
              onFocus={e => e.target.style.borderColor = "#d97706"}
              onBlur={e  => e.target.style.borderColor = "#fde68a"} />
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div style={{ padding: 60, textAlign: "center", color: "#a8a29e", ...B }}>Loading bookings…</div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: 48, borderRadius: 22, background: "#fffbeb", border: "2px solid #fde68a", textAlign: "center" }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>📋</div>
            <div style={{ fontSize: 15, fontWeight: 700, color: "#d97706", ...B }}>No bookings found</div>
          </div>
        ) : (
          <div style={{ borderRadius: 22, overflow: "hidden", background: "#fff", border: "2px solid #fde68a", boxShadow: "0 4px 24px rgba(217,119,6,0.08)" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "linear-gradient(135deg,#d97706,#b45309)" }}>
                  {["Class", "Instructor", "Date", "Time", "Reference", "Pricing", "Amount", "Status", "Action"].map((h, i) => (
                    <th key={i} style={{ padding: "13px 16px", textAlign: "left", fontSize: 10, fontWeight: 700, color: "#fff", letterSpacing: 1.2, whiteSpace: "nowrap", ...B }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((b, i) => {
                  const sc = STATUS_STYLE[b.status] || STATUS_STYLE.NO_SHOW;
                  return (
                    <tr key={i} className="brow" style={{ borderBottom: "1px solid #fffbeb", transition: "background 0.2s" }}>
                      <td style={{ padding: "14px 16px", fontSize: 13, fontWeight: 700, color: "#1c1917", ...B }}>{b.yogaClass?.className || "—"}</td>
                      <td style={{ padding: "14px 16px", fontSize: 12, color: "#78716c", ...B }}>{b.yogaClass?.instructorName || "—"}</td>
                      <td style={{ padding: "14px 16px", fontSize: 12, color: "#78716c", ...B }}>{b.yogaClass?.classDate ? new Date(b.yogaClass.classDate).toLocaleDateString("en-IN") : "—"}</td>
                      <td style={{ padding: "14px 16px", fontSize: 12, color: "#78716c", ...B }}>{b.yogaClass?.startTime || "—"}</td>
                      <td style={{ padding: "14px 16px", fontSize: 11, fontWeight: 700, color: "#d97706", fontFamily: "monospace" }}>{b.bookingReference}</td>
                      <td style={{ padding: "14px 16px" }}><span style={{ padding: "3px 10px", borderRadius: 20, fontSize: 10, fontWeight: 700, background: "#fffbeb", color: "#d97706", border: "1px solid #fcd34d", ...B }}>{b.pricingType}</span></td>
                      <td style={{ padding: "14px 16px", fontSize: 14, fontWeight: 700, color: "#d97706", ...G }}>₹{b.amount}</td>
                      <td style={{ padding: "14px 16px" }}>
                        <span style={{ padding: "4px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, background: sc.bg, color: sc.color, border: `1px solid ${sc.border}`, ...B }}>{sc.icon} {b.status}</span>
                      </td>
                      <td style={{ padding: "14px 16px" }}>
                        {b.status === "CONFIRMED" && (
                          <button onClick={() => setConfirm({ id: b.id, className: b.yogaClass?.className })} style={{ padding: "5px 12px", borderRadius: 8, border: "none", background: "#fef2f2", color: "#ef4444", fontSize: 11, fontWeight: 700, cursor: "pointer", ...B }}>Cancel</button>
                        )}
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

export default MyBookings;