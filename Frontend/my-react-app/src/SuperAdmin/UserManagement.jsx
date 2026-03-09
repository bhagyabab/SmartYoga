import { useState, useEffect } from "react";
import axios from "axios";

const G   = { fontFamily: "'Playfair Display', Georgia, serif" };
const B   = { fontFamily: "'DM Sans', 'Segoe UI', sans-serif" };
const API = "http://localhost:8080";

const statusColor = {
  ACTIVE:    { bg: "#ecfdf5", color: "#059669", border: "#6ee7b7" },
  INACTIVE:  { bg: "#f5f5f4", color: "#78716c", border: "#e7e5e0" },
  SUSPENDED: { bg: "#fef2f2", color: "#ef4444", border: "#fca5a5" },
};

function UserManagement() {
  const [tab,     setTab]     = useState("users");
  const [users,   setUsers]   = useState([]);
  const [admins,  setAdmins]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [search,  setSearch]  = useState("");
  const [toast,   setToast]   = useState(null);
  const [confirm, setConfirm] = useState(null);

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [u, a] = await Promise.all([
        axios.get(`${API}/api/superadmin/users`),
        axios.get(`${API}/api/superadmin/admins`),
      ]);
      setUsers(u.data  || []);
      setAdmins(a.data || []);
    } catch {
      showToast("Failed to load data", "error");
    } finally {
      setLoading(false);
    }
  };

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const updateStatus = async (id, status, isAdmin) => {
    try {
      const url = isAdmin
        ? `${API}/api/superadmin/admins/${id}/status`
        : `${API}/api/superadmin/users/${id}/status`;
      await axios.put(url, { status });
      showToast(`Status updated to ${status}`);
      fetchAll();
    } catch {
      showToast("Failed to update status", "error");
    }
    setConfirm(null);
  };

  const deleteRecord = async (id, isAdmin) => {
    try {
      const url = isAdmin
        ? `${API}/api/superadmin/admins/${id}`
        : `${API}/api/superadmin/users/${id}`;
      await axios.delete(url);
      showToast("Deleted successfully");
      fetchAll();
    } catch {
      showToast("Failed to delete", "error");
    }
    setConfirm(null);
  };

  const list = (tab === "users" ? users : admins).filter(r =>
    r.name?.toLowerCase().includes(search.toLowerCase()) ||
    r.email?.toLowerCase().includes(search.toLowerCase()) ||
    r.district?.toLowerCase().includes(search.toLowerCase())
  );

  const isAdmin = tab === "admins";

  return (
    <div style={{ padding: "36px 44px", maxWidth: 1200, margin: "0 auto" }}>
      <style>{`
        @keyframes fadeUp  { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }
        @keyframes toastIn { from{opacity:0;transform:translateX(40px)} to{opacity:1;transform:translateX(0)} }
        @keyframes modalIn { from{opacity:0;transform:scale(0.93)}       to{opacity:1;transform:scale(1)} }
      `}</style>

      {/* ── TOAST ── */}
      {toast && (
        <div style={{ position: "fixed", top: 80, right: 32, zIndex: 999, padding: "14px 22px", borderRadius: 14, background: toast.type === "error" ? "#fef2f2" : "#ecfdf5", border: `2px solid ${toast.type === "error" ? "#fca5a5" : "#6ee7b7"}`, color: toast.type === "error" ? "#ef4444" : "#059669", fontSize: 13, fontWeight: 700, boxShadow: "0 8px 28px rgba(0,0,0,0.12)", animation: "toastIn 0.3s ease both", ...B }}>
          {toast.type === "error" ? "⚠️" : "✅"} {toast.msg}
        </div>
      )}

      {/* ── CONFIRM MODAL ── */}
      {confirm && (
        <div style={{ position: "fixed", inset: 0, zIndex: 998, background: "rgba(0,0,0,0.40)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ padding: "36px 40px", borderRadius: 24, background: "#fff", maxWidth: 420, width: "90%", textAlign: "center", boxShadow: "0 24px 60px rgba(0,0,0,0.20)", animation: "modalIn 0.3s ease both" }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>{confirm.type === "delete" ? "🗑️" : "⚡"}</div>
            <h3 style={{ fontSize: 20, fontWeight: 800, color: "#1c1917", marginBottom: 10, ...G }}>{confirm.title}</h3>
            <p style={{ fontSize: 14, color: "#78716c", marginBottom: 28, lineHeight: 1.7, ...B }}>{confirm.message}</p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              <button onClick={() => setConfirm(null)} style={{ padding: "11px 28px", borderRadius: 12, border: "2px solid #e7e5e0", background: "#fff", color: "#78716c", fontSize: 14, fontWeight: 700, cursor: "pointer", ...B }}>Cancel</button>
              <button onClick={confirm.action} style={{ padding: "11px 28px", borderRadius: 12, border: "none", background: confirm.type === "delete" ? "#ef4444" : "#7c3aed", color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer", ...B }}>
                {confirm.type === "delete" ? "Delete" : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── HEADER ── */}
      <div style={{ marginBottom: 28, animation: "fadeUp 0.6s ease both" }}>
        <div style={{ fontSize: 11, letterSpacing: 2.5, color: "#7c3aed", fontWeight: 700, marginBottom: 6, ...B }}>SUPER ADMIN</div>
        <h1 style={{ fontSize: 30, fontWeight: 900, color: "#1c1917", ...G }}>User Management</h1>
        <p style={{ fontSize: 14, color: "#78716c", marginTop: 4, ...B }}>View, activate, suspend or delete users and studio admins.</p>
      </div>

      {/* ── STATS ROW ── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 28 }}>
        {[
          { label: "Total Users",    value: users.length,                                    color: "#7c3aed", bg: "#f5f3ff",  border: "#c4b5fd", icon: "🌿" },
          { label: "Active Users",   value: users.filter(u => u.status === "ACTIVE").length, color: "#059669", bg: "#ecfdf5",  border: "#6ee7b7", icon: "✅" },
          { label: "Studio Admins",  value: admins.length,                                   color: "#0ea5e9", bg: "#e0f2fe",  border: "#7dd3fc", icon: "🧘‍♀️" },
          { label: "Suspended",      value: [...users, ...admins].filter(x => x.status === "SUSPENDED").length, color: "#ef4444", bg: "#fef2f2", border: "#fca5a5", icon: "⛔" },
        ].map((s, i) => (
          <div key={i} style={{ padding: "20px 22px", borderRadius: 18, background: s.bg, border: `2px solid ${s.border}`, animation: `fadeUp 0.5s ease ${i * 70}ms both` }}>
            <div style={{ fontSize: 26, marginBottom: 10 }}>{s.icon}</div>
            <div style={{ fontSize: 28, fontWeight: 900, color: s.color, ...G }}>{loading ? "..." : s.value}</div>
            <div style={{ fontSize: 11, color: "#78716c", fontWeight: 600, marginTop: 4, ...B }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* ── TABS + SEARCH ── */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
        <div style={{ display: "flex", gap: 8 }}>
          {[
            { key: "users",  label: `🌿 Users (${users.length})` },
            { key: "admins", label: `🧘‍♀️ Studio Admins (${admins.length})` },
          ].map(t => (
            <button key={t.key} onClick={() => { setTab(t.key); setSearch(""); }} style={{
              padding: "10px 22px", borderRadius: 12,
              border: `2px solid ${tab === t.key ? "#7c3aed" : "#e7e5e0"}`,
              background: tab === t.key ? "#7c3aed" : "#fff",
              color: tab === t.key ? "#fff" : "#78716c",
              fontSize: 13, fontWeight: 700, cursor: "pointer", transition: "all 0.2s", ...B,
            }}>{t.label}</button>
          ))}
        </div>
        <div style={{ position: "relative" }}>
          <span style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", fontSize: 15 }}>🔍</span>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name, email, district..."
            style={{ padding: "10px 16px 10px 42px", borderRadius: 12, border: "2px solid #e7e5e0", fontSize: 13, color: "#1c1917", width: 280, outline: "none", ...B }}
            onFocus={e => e.target.style.borderColor = "#7c3aed"}
            onBlur={e => e.target.style.borderColor = "#e7e5e0"}
          />
        </div>
      </div>

      {/* ── TABLE ── */}
      {loading ? (
        <div style={{ padding: 48, textAlign: "center", color: "#a8a29e", fontSize: 15, ...B }}>Loading...</div>
      ) : list.length === 0 ? (
        <div style={{ padding: "40px", borderRadius: 20, background: "#f5f3ff", border: "2px solid #c4b5fd", textAlign: "center", color: "#7c3aed", fontWeight: 600, fontSize: 14, ...B }}>No records found</div>
      ) : (
        <div style={{ borderRadius: 20, overflow: "hidden", border: "2px solid #ede9fe", background: "#fff", animation: "fadeUp 0.5s ease both" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "linear-gradient(135deg,#7c3aed,#6d28d9)" }}>
                {(isAdmin
                  ? ["#", "Name", "Email", "Studio", "District", "Status", "Joined", "Actions"]
                  : ["#", "Name", "Email", "Phone",  "District", "Status", "Joined", "Actions"]
                ).map((h, i) => (
                  <th key={i} style={{ padding: "14px 16px", textAlign: "left", fontSize: 11, fontWeight: 700, color: "#fff", letterSpacing: 1.2, ...B }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {list.map((r, i) => {
                const sc = statusColor[r.status] || statusColor.INACTIVE;
                return (
                  <tr key={i} style={{ borderBottom: "1px solid #f5f3ff", transition: "background 0.2s" }}
                    onMouseEnter={e => e.currentTarget.style.background = "#faf8ff"}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                  >
                    <td style={{ padding: "13px 16px", fontSize: 12, color: "#a8a29e", fontWeight: 600, ...B }}>#{r.id}</td>
                    <td style={{ padding: "13px 16px", fontSize: 13, fontWeight: 700, color: "#1c1917", ...B }}>{r.name}</td>
                    <td style={{ padding: "13px 16px", fontSize: 13, color: "#57534e", ...B }}>{r.email}</td>
                    <td style={{ padding: "13px 16px", fontSize: 13, color: "#78716c", ...B }}>{isAdmin ? (r.studioName || "—") : (r.phone || "—")}</td>
                    <td style={{ padding: "13px 16px", fontSize: 13, color: "#57534e", ...B }}>📍 {r.district}</td>
                    <td style={{ padding: "13px 16px" }}>
                      <span style={{ padding: "4px 12px", borderRadius: 20, fontSize: 11, fontWeight: 700, background: sc.bg, color: sc.color, border: `1px solid ${sc.border}`, ...B }}>{r.status}</span>
                    </td>
                    <td style={{ padding: "13px 16px", fontSize: 12, color: "#a8a29e", ...B }}>
                      {r.createdAt ? new Date(r.createdAt).toLocaleDateString() : "—"}
                    </td>
                    <td style={{ padding: "13px 16px" }}>
                      <div style={{ display: "flex", gap: 6 }}>
                        {r.status !== "ACTIVE" && (
                          <button onClick={() => setConfirm({ title: "Activate Account", message: `Activate "${r.name}"?`, type: "status", action: () => updateStatus(r.id, "ACTIVE", isAdmin) })}
                            style={{ padding: "5px 12px", borderRadius: 8, border: "none", background: "#ecfdf5", color: "#059669", fontSize: 11, fontWeight: 700, cursor: "pointer", ...B }}>Activate</button>
                        )}
                        {r.status !== "SUSPENDED" && (
                          <button onClick={() => setConfirm({ title: "Suspend Account", message: `Suspend "${r.name}"? They won't be able to login.`, type: "status", action: () => updateStatus(r.id, "SUSPENDED", isAdmin) })}
                            style={{ padding: "5px 12px", borderRadius: 8, border: "none", background: "#fffbeb", color: "#d97706", fontSize: 11, fontWeight: 700, cursor: "pointer", ...B }}>Suspend</button>
                        )}
                        <button onClick={() => setConfirm({ title: "Delete Account", message: `Permanently delete "${r.name}"? This cannot be undone.`, type: "delete", action: () => deleteRecord(r.id, isAdmin) })}
                          style={{ padding: "5px 12px", borderRadius: 8, border: "none", background: "#fef2f2", color: "#ef4444", fontSize: 11, fontWeight: 700, cursor: "pointer", ...B }}>Delete</button>
                      </div>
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

export default UserManagement;