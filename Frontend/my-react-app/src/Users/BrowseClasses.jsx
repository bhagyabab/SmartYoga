import { useState, useEffect } from "react";
import axios from "axios";

const G   = { fontFamily: "'Cormorant Garamond', Georgia, serif" };
const B   = { fontFamily: "'Plus Jakarta Sans', 'Segoe UI', sans-serif" };
const API = "http://localhost:8080";

const LEVEL_COLOR  = { BEGINNER: { bg: "#ecfdf5", color: "#059669", border: "#6ee7b7" }, INTERMEDIATE: { bg: "#fffbeb", color: "#d97706", border: "#fcd34d" }, ADVANCED: { bg: "#fef2f2", color: "#ef4444", border: "#fca5a5" }, ALL_LEVELS: { bg: "#f5f3ff", color: "#7c3aed", border: "#c4b5fd" } };
const PRICING_COLOR = { PER_CLASS: { bg: "#fffbeb", color: "#d97706", border: "#fcd34d" }, WEEKLY: { bg: "#e0f2fe", color: "#0ea5e9", border: "#7dd3fc" }, MONTHLY: { bg: "#ecfdf5", color: "#059669", border: "#6ee7b7" } };

function BrowseClasses() {
  const userId   = sessionStorage.getItem("id");
  const district = sessionStorage.getItem("district") || "";

  const [classes,      setClasses]      = useState([]);
  const [myBookings,   setMyBookings]   = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [search,       setSearch]       = useState("");
  const [filterType,   setFilterType]   = useState("ALL");
  const [filterLevel,  setFilterLevel]  = useState("ALL");
  const [filterPricing,setFilterPricing]= useState("ALL");
  const [filterDistrict,setFilterDistrict] = useState("MY");
  const [booking,      setBooking]      = useState(null);
  const [toast,        setToast]        = useState(null);
  const [modal,        setModal]        = useState(null);

  useEffect(() => { fetchData(); }, [filterDistrict]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [cRes, bRes] = await Promise.all([
        filterDistrict === "MY" && district
          ? axios.get(`${API}/api/classes/district/${district}`)
          : axios.get(`${API}/api/classes`),
        axios.get(`${API}/api/bookings/my/${userId}`).catch(() => ({ data: [] })),
      ]);
      setClasses(Array.isArray(cRes.data) ? cRes.data : []);
      setMyBookings(Array.isArray(bRes.data) ? bRes.data : []);
    } catch { showToast("Failed to load classes", "error"); }
    finally { setLoading(false); }
  };

  const isBooked = (classId) => myBookings.some(b => b.yogaClass?.id === classId && b.status === "CONFIRMED");

  const handleBook = async () => {
    if (!modal) return;
    setBooking(modal.id);
    try {
      const res = await axios.post(`${API}/api/bookings`, { userId: parseInt(userId), classId: modal.id });
      if (res.data.success) {
        showToast(`✅ Booked! Ref: ${res.data.bookingReference}`);
        setMyBookings(prev => [...prev, { yogaClass: { id: modal.id }, status: "CONFIRMED" }]);
        setClasses(prev => prev.map(c => c.id === modal.id ? { ...c, availableSpots: c.availableSpots - 1 } : c));
      } else { showToast(res.data.message || "Booking failed", "error"); }
    } catch (err) { showToast(err?.response?.data?.message || "Booking failed", "error"); }
    finally { setBooking(null); setModal(null); }
  };

  const showToast = (msg, type = "success") => { setToast({ msg, type }); setTimeout(() => setToast(null), 4000); };

  const filtered = classes.filter(c => {
    const matchSearch  = c.className?.toLowerCase().includes(search.toLowerCase()) || c.instructorName?.toLowerCase().includes(search.toLowerCase());
    const matchType    = filterType === "ALL"    || c.classType === filterType;
    const matchLevel   = filterLevel === "ALL"   || c.level === filterLevel;
    const matchPricing = filterPricing === "ALL" || c.pricingType === filterPricing;
    return matchSearch && matchType && matchLevel && matchPricing;
  });

  return (
    <div style={{ background: "linear-gradient(160deg,#fffbeb,#fefce8,#fff7ed)", minHeight: "100vh" }}>
      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }
        @keyframes popIn  { from{opacity:0;transform:scale(0.92)} to{opacity:1;transform:scale(1)} }
        @keyframes toastIn{ from{opacity:0;transform:translateX(40px)} to{opacity:1;transform:translateX(0)} }
        .cls-card:hover { transform:translateY(-4px) !important; box-shadow:0 14px 36px rgba(217,119,6,0.15) !important; }
        .flt-btn:hover  { background:#fffbeb !important; }
      `}</style>

      {toast && (
        <div style={{ position: "fixed", top: 80, right: 28, zIndex: 999, padding: "13px 20px", borderRadius: 14, background: toast.type === "error" ? "#fef2f2" : "#ecfdf5", border: `2px solid ${toast.type === "error" ? "#fca5a5" : "#6ee7b7"}`, color: toast.type === "error" ? "#ef4444" : "#059669", fontSize: 13, fontWeight: 700, boxShadow: "0 8px 28px rgba(0,0,0,0.13)", animation: "toastIn 0.3s ease both", ...B }}>
          {toast.msg}
        </div>
      )}

      {/* BOOK CONFIRM MODAL */}
      {modal && (
        <div style={{ position: "fixed", inset: 0, zIndex: 500, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ padding: "36px 40px", borderRadius: 24, background: "#fff", maxWidth: 420, width: "90%", textAlign: "center", boxShadow: "0 24px 60px rgba(0,0,0,0.20)", animation: "popIn 0.25s ease both" }}>
            <div style={{ fontSize: 52, marginBottom: 14 }}>🧘‍♀️</div>
            <h3 style={{ fontSize: 22, fontWeight: 700, color: "#1c1917", marginBottom: 8, ...G }}>Confirm Booking</h3>
            <p style={{ fontSize: 14, color: "#57534e", marginBottom: 6, ...B }}><strong>{modal.className}</strong></p>
            <p style={{ fontSize: 13, color: "#78716c", marginBottom: 4, ...B }}>Instructor: {modal.instructorName}</p>
            {modal.classDate && <p style={{ fontSize: 13, color: "#78716c", marginBottom: 4, ...B }}>📅 {new Date(modal.classDate).toLocaleDateString("en-IN")}</p>}
            {modal.startTime && <p style={{ fontSize: 13, color: "#78716c", marginBottom: 4, ...B }}>⏰ {modal.startTime} – {modal.endTime}</p>}
            <div style={{ padding: "12px 20px", borderRadius: 14, background: "#fffbeb", border: "2px solid #fcd34d", margin: "18px 0" }}>
              <span style={{ fontSize: 24, fontWeight: 700, color: "#d97706", ...G }}>₹{modal.fee}</span>
              <span style={{ fontSize: 12, color: "#92400e", marginLeft: 8, ...B }}>{modal.pricingType}</span>
            </div>
            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              <button onClick={() => setModal(null)} style={{ padding: "11px 28px", borderRadius: 12, border: "2px solid #e7e5e0", background: "#fff", color: "#78716c", fontSize: 14, fontWeight: 700, cursor: "pointer", ...B }}>Cancel</button>
              <button onClick={handleBook} disabled={!!booking} style={{ padding: "11px 28px", borderRadius: 12, border: "none", background: booking ? "#e7e5e0" : "linear-gradient(135deg,#d97706,#b45309)", color: "#fff", fontSize: 14, fontWeight: 700, cursor: booking ? "not-allowed" : "pointer", ...B }}>
                {booking ? "Booking…" : "Confirm Booking ✅"}
              </button>
            </div>
          </div>
        </div>
      )}

      <div style={{ padding: "36px 48px", maxWidth: 1300, margin: "0 auto" }}>

        {/* Header */}
        <div style={{ marginBottom: 28, animation: "fadeUp 0.6s ease both" }}>
          <div style={{ fontSize: 10, letterSpacing: 3, color: "#d97706", fontWeight: 700, marginBottom: 6, ...B }}>DISCOVER</div>
          <h1 style={{ fontSize: 34, fontWeight: 700, color: "#1c1917", ...G }}>Browse Yoga Classes</h1>
          <p style={{ fontSize: 14, color: "#78716c", marginTop: 4, ...B }}>Find and book classes in your area. {filtered.length} classes available.</p>
        </div>

        {/* District Toggle */}
        <div style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap", alignItems: "center" }}>
          {[{ k: "MY", l: `📍 ${district || "My District"}` }, { k: "ALL", l: "🌐 All Districts" }].map(d => (
            <button key={d.k} onClick={() => setFilterDistrict(d.k)} style={{ padding: "9px 20px", borderRadius: 12, fontSize: 13, fontWeight: 700, cursor: "pointer", transition: "all 0.2s", border: `2px solid ${filterDistrict === d.k ? "#d97706" : "#e7e5e0"}`, background: filterDistrict === d.k ? "#d97706" : "#fff", color: filterDistrict === d.k ? "#fff" : "#78716c", ...B }}>{d.l}</button>
          ))}
          <div style={{ position: "relative", marginLeft: "auto" }}>
            <span style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", fontSize: 14 }}>🔍</span>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search class or instructor…"
              style={{ padding: "10px 16px 10px 40px", borderRadius: 12, border: "2px solid #fde68a", fontSize: 13, width: 270, color: "#1c1917", outline: "none", ...B }}
              onFocus={e => e.target.style.borderColor = "#d97706"}
              onBlur={e  => e.target.style.borderColor = "#fde68a"} />
          </div>
        </div>

        {/* Filters */}
        <div style={{ display: "flex", gap: 16, marginBottom: 28, flexWrap: "wrap" }}>
          <div>
            <div style={{ fontSize: 10, letterSpacing: 1.5, color: "#a8a29e", fontWeight: 700, marginBottom: 8, ...B }}>CLASS TYPE</div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {["ALL", "HATHA", "VINYASA", "YIN", "ASHTANGA", "POWER", "RESTORATIVE", "KUNDALINI"].map(t => (
                <button key={t} onClick={() => setFilterType(t)} className="flt-btn" style={{ padding: "6px 13px", borderRadius: 20, fontSize: 11, fontWeight: 700, cursor: "pointer", transition: "all 0.2s", border: `2px solid ${filterType === t ? "#d97706" : "#e7e5e0"}`, background: filterType === t ? "#d97706" : "#fff", color: filterType === t ? "#fff" : "#78716c", ...B }}>{t}</button>
              ))}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 10, letterSpacing: 1.5, color: "#a8a29e", fontWeight: 700, marginBottom: 8, ...B }}>LEVEL</div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {["ALL", "BEGINNER", "INTERMEDIATE", "ADVANCED", "ALL_LEVELS"].map(l => (
                <button key={l} onClick={() => setFilterLevel(l)} className="flt-btn" style={{ padding: "6px 13px", borderRadius: 20, fontSize: 11, fontWeight: 700, cursor: "pointer", transition: "all 0.2s", border: `2px solid ${filterLevel === l ? "#d97706" : "#e7e5e0"}`, background: filterLevel === l ? "#d97706" : "#fff", color: filterLevel === l ? "#fff" : "#78716c", ...B }}>{l.replace("_", " ")}</button>
              ))}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 10, letterSpacing: 1.5, color: "#a8a29e", fontWeight: 700, marginBottom: 8, ...B }}>PRICING</div>
            <div style={{ display: "flex", gap: 6 }}>
              {["ALL", "PER_CLASS", "WEEKLY", "MONTHLY"].map(p => (
                <button key={p} onClick={() => setFilterPricing(p)} className="flt-btn" style={{ padding: "6px 13px", borderRadius: 20, fontSize: 11, fontWeight: 700, cursor: "pointer", transition: "all 0.2s", border: `2px solid ${filterPricing === p ? "#d97706" : "#e7e5e0"}`, background: filterPricing === p ? "#d97706" : "#fff", color: filterPricing === p ? "#fff" : "#78716c", ...B }}>{p.replace("_", " ")}</button>
              ))}
            </div>
          </div>
        </div>

        {/* Class Grid */}
        {loading ? (
          <div style={{ padding: 60, textAlign: "center", color: "#a8a29e", fontSize: 15, ...B }}>Loading classes…</div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: 48, borderRadius: 22, background: "#fffbeb", border: "2px solid #fde68a", textAlign: "center" }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🧘</div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#d97706", ...B }}>No classes found</div>
            <div style={{ fontSize: 13, color: "#a8a29e", marginTop: 6, ...B }}>Try changing your filters or district</div>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(320px,1fr))", gap: 20 }}>
            {filtered.map((c, i) => {
              const lc = LEVEL_COLOR[c.level]   || LEVEL_COLOR.ALL_LEVELS;
              const pc = PRICING_COLOR[c.pricingType] || PRICING_COLOR.PER_CLASS;
              const booked = isBooked(c.id);
              const full   = c.availableSpots === 0;
              return (
                <div key={i} className="cls-card" style={{ borderRadius: 20, background: "#fff", border: "2px solid #fde68a", overflow: "hidden", transition: "all 0.25s", boxShadow: "0 4px 18px rgba(217,119,6,0.08)", animation: `fadeUp 0.5s ease ${i * 40}ms both` }}>
                  {/* Card header */}
                  <div style={{ padding: "20px 22px 16px", background: "linear-gradient(135deg,#fffbeb,#fef3c7)", borderBottom: "1.5px solid #fde68a" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                      <div style={{ fontSize: 32 }}>🧘‍♀️</div>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "flex-end" }}>
                        {booked && <span style={{ padding: "3px 10px", borderRadius: 20, fontSize: 10, fontWeight: 800, background: "#ecfdf5", color: "#059669", border: "1.5px solid #6ee7b7", ...B }}>✅ Booked</span>}
                        <span style={{ padding: "3px 10px", borderRadius: 20, fontSize: 10, fontWeight: 700, background: lc.bg, color: lc.color, border: `1.5px solid ${lc.border}`, ...B }}>{c.level?.replace("_", " ")}</span>
                      </div>
                    </div>
                    <h3 style={{ fontSize: 18, fontWeight: 700, color: "#1c1917", marginBottom: 4, ...G }}>{c.className}</h3>
                    <div style={{ fontSize: 12, color: "#92400e", fontWeight: 600, ...B }}>👤 {c.instructorName}</div>
                  </div>

                  {/* Card body */}
                  <div style={{ padding: "16px 22px" }}>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 }}>
                      {[
                        { icon: "🏷️", label: c.classType },
                        { icon: "📍", label: c.district },
                        c.classDate ? { icon: "📅", label: new Date(c.classDate).toLocaleDateString("en-IN") } : null,
                        c.startTime  ? { icon: "⏰", label: `${c.startTime}` } : null,
                      ].filter(Boolean).map((item, j) => (
                        <div key={j} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <span style={{ fontSize: 13 }}>{item.icon}</span>
                          <span style={{ fontSize: 12, color: "#78716c", ...B }}>{item.label}</span>
                        </div>
                      ))}
                    </div>

                    {c.description && c.description !== "No description" && (
                      <div style={{ fontSize: 12, color: "#a8a29e", lineHeight: 1.6, marginBottom: 14, ...B }}>{c.description.substring(0, 80)}{c.description.length > 80 ? "…" : ""}</div>
                    )}

                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <div>
                        <div style={{ fontSize: 22, fontWeight: 700, color: "#d97706", ...G }}>₹{c.fee}</div>
                        <span style={{ padding: "2px 9px", borderRadius: 20, fontSize: 10, fontWeight: 700, background: pc.bg, color: pc.color, border: `1px solid ${pc.border}`, ...B }}>{c.pricingType?.replace("_", " ")}</span>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <div style={{ fontSize: 11, color: c.availableSpots <= 3 ? "#ef4444" : "#78716c", fontWeight: 600, marginBottom: 6, ...B }}>
                          {full ? "🔴 Full" : c.availableSpots <= 3 ? `⚠️ ${c.availableSpots} left` : `${c.availableSpots} spots`}
                        </div>
                        <button
                          disabled={booked || full}
                          onClick={() => !booked && !full && setModal(c)}
                          style={{
                            padding: "9px 20px", borderRadius: 11, border: "none",
                            background: booked ? "#ecfdf5" : full ? "#f5f5f4" : "linear-gradient(135deg,#d97706,#b45309)",
                            color: booked ? "#059669" : full ? "#78716c" : "#fff",
                            fontSize: 12, fontWeight: 800, cursor: booked || full ? "not-allowed" : "pointer",
                            transition: "all 0.22s", ...B,
                          }}
                        >{booked ? "✅ Booked" : full ? "Full" : "Book Now"}</button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default BrowseClasses;