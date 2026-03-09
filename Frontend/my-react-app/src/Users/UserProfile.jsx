import { useState, useEffect } from "react";
import axios from "axios";

const G   = { fontFamily: "'Cormorant Garamond', Georgia, serif" };
const B   = { fontFamily: "'Plus Jakarta Sans', 'Segoe UI', sans-serif" };
const API = "http://localhost:8080";

function UserProfile() {
  const userId  = sessionStorage.getItem("id");
  const [profile,  setProfile]  = useState(null);
  const [edit,     setEdit]     = useState(false);
  const [form,     setForm]     = useState({ name: "", phone: "" });
  const [loading,  setLoading]  = useState(true);
  const [saving,   setSaving]   = useState(false);
  const [toast,    setToast]    = useState(null);

  useEffect(() => { fetchProfile(); }, []);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/api/user/profile/${userId}`);
      setProfile(res.data);
      setForm({ name: res.data.name || "", phone: res.data.phone || "" });
      sessionStorage.setItem("name", res.data.name || "");
    } catch { showToast("Failed to load profile", "error"); }
    finally { setLoading(false); }
  };

  const saveProfile = async () => {
    if (!form.name.trim()) { showToast("Name is required", "error"); return; }
    if (form.phone && !/^[0-9]{10}$/.test(form.phone)) { showToast("Phone must be 10 digits", "error"); return; }
    setSaving(true);
    try {
      await axios.put(`${API}/api/user/profile/${userId}`, form);
      setProfile(prev => ({ ...prev, ...form }));
      sessionStorage.setItem("name", form.name);
      setEdit(false);
      showToast("Profile updated successfully ✅");
    } catch { showToast("Failed to update profile", "error"); }
    finally { setSaving(false); }
  };

  const showToast = (msg, type = "success") => { setToast({ msg, type }); setTimeout(() => setToast(null), 3500); };

  const initial = (profile?.name || "U").charAt(0).toUpperCase();

  return (
    <div style={{ background: "linear-gradient(160deg,#fffbeb,#fefce8,#fff7ed)", minHeight: "100vh" }}>
      <style>{`
        @keyframes fadeUp  { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }
        @keyframes toastIn { from{opacity:0;transform:translateX(40px)} to{opacity:1;transform:translateX(0)} }
        @keyframes avatarPop { from{opacity:0;transform:scale(0.7)} to{opacity:1;transform:scale(1)} }
        input:focus { outline:none; }
        input::placeholder { color:#a8a29e; }
      `}</style>

      {toast && <div style={{ position: "fixed", top: 80, right: 28, zIndex: 999, padding: "13px 20px", borderRadius: 14, background: toast.type === "error" ? "#fef2f2" : "#ecfdf5", border: `2px solid ${toast.type === "error" ? "#fca5a5" : "#6ee7b7"}`, color: toast.type === "error" ? "#ef4444" : "#059669", fontSize: 13, fontWeight: 700, boxShadow: "0 8px 28px rgba(0,0,0,0.13)", animation: "toastIn 0.3s ease both", ...B }}>{toast.msg}</div>}

      <div style={{ padding: "48px", maxWidth: 700, margin: "0 auto" }}>

        {loading ? (
          <div style={{ padding: 80, textAlign: "center", color: "#a8a29e", ...B }}>Loading profile…</div>
        ) : (
          <>
            {/* Profile Card */}
            <div style={{ borderRadius: 28, overflow: "hidden", background: "#fff", border: "2px solid #fde68a", boxShadow: "0 12px 40px rgba(217,119,6,0.12)", animation: "fadeUp 0.6s ease both" }}>

              {/* Hero Banner */}
              <div style={{ height: 140, background: "linear-gradient(135deg,#b45309 0%,#d97706 50%,#f59e0b 100%)", position: "relative", overflow: "hidden" }}>
                <div style={{ position: "absolute", top: -20, right: -20, fontSize: 160, opacity: 0.07 }}>🌿</div>
                <div style={{ position: "absolute", bottom: -20, left: 20, fontSize: 100, opacity: 0.06 }}>🧘</div>
              </div>

              {/* Avatar — overlapping banner */}
              <div style={{ padding: "0 40px", position: "relative" }}>
                <div style={{ position: "absolute", top: -52, left: 40, width: 104, height: 104, borderRadius: "50%", background: "linear-gradient(135deg,#fbbf24,#d97706)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, fontWeight: 800, color: "#fff", border: "4px solid #fff", boxShadow: "0 8px 28px rgba(217,119,6,0.40)", animation: "avatarPop 0.5s cubic-bezier(.22,1,.36,1) 0.2s both" }}>
                  {initial}
                </div>

                {/* Status Badge */}
                <div style={{ position: "absolute", top: -20, right: 40 }}>
                  <span style={{ padding: "5px 14px", borderRadius: 20, fontSize: 11, fontWeight: 800, background: profile?.status === "ACTIVE" ? "#ecfdf5" : "#fef2f2", color: profile?.status === "ACTIVE" ? "#059669" : "#ef4444", border: `1.5px solid ${profile?.status === "ACTIVE" ? "#6ee7b7" : "#fca5a5"}`, ...B }}>
                    {profile?.status === "ACTIVE" ? "✅ Active" : profile?.status}
                  </span>
                </div>

                {/* Name & Info */}
                <div style={{ paddingTop: 62, paddingBottom: 28 }}>
                  <h1 style={{ fontSize: 30, fontWeight: 700, color: "#1c1917", marginBottom: 4, ...G }}>{profile?.name}</h1>
                  <div style={{ fontSize: 14, color: "#92400e", fontWeight: 600, marginBottom: 8, ...B }}>{profile?.email}</div>
                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                    {profile?.district && <span style={{ padding: "4px 12px", borderRadius: 20, background: "#fffbeb", border: "1.5px solid #fcd34d", fontSize: 12, color: "#d97706", fontWeight: 700, ...B }}>📍 {profile.district}</span>}
                    {profile?.phone    && <span style={{ padding: "4px 12px", borderRadius: 20, background: "#f5f5f4", border: "1.5px solid #e7e5e0", fontSize: 12, color: "#78716c", fontWeight: 600, ...B }}>📞 {profile.phone}</span>}
                    {profile?.createdAt && <span style={{ padding: "4px 12px", borderRadius: 20, background: "#f5f5f4", border: "1.5px solid #e7e5e0", fontSize: 12, color: "#78716c", fontWeight: 600, ...B }}>🗓️ Joined {new Date(profile.createdAt).toLocaleDateString("en-IN")}</span>}
                  </div>
                </div>
              </div>

              {/* Divider */}
              <div style={{ height: 1, background: "#fde68a", margin: "0 40px" }} />

              {/* Info Grid */}
              <div style={{ padding: "28px 40px" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, marginBottom: 28 }}>
                  {[
                    { label: "Full Name",  value: profile?.name,     icon: "👤" },
                    { label: "Email",      value: profile?.email,    icon: "📧" },
                    { label: "Phone",      value: profile?.phone || "Not set", icon: "📞" },
                    { label: "District",   value: profile?.district, icon: "📍" },
                    { label: "Status",     value: profile?.status,   icon: "✅" },
                    { label: "Member Since", value: profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString("en-IN") : "—", icon: "🗓️" },
                  ].map((item, i) => (
                    <div key={i} style={{ padding: "16px 18px", borderRadius: 14, background: "#fafaf9", border: "1.5px solid #fef3c7" }}>
                      <div style={{ fontSize: 10, letterSpacing: 1.5, color: "#a8a29e", fontWeight: 700, marginBottom: 6, ...B }}>{item.icon} {item.label.toUpperCase()}</div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: "#1c1917", ...B }}>{item.value || "—"}</div>
                    </div>
                  ))}
                </div>

                {/* Edit Button */}
                {!edit ? (
                  <button onClick={() => setEdit(true)} style={{ padding: "13px 32px", borderRadius: 14, border: "none", background: "linear-gradient(135deg,#d97706,#b45309)", color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer", boxShadow: "0 6px 20px rgba(217,119,6,0.30)", transition: "all 0.22s", ...B }}
                    onMouseEnter={e => e.currentTarget.style.transform = "translateY(-2px)"}
                    onMouseLeave={e => e.currentTarget.style.transform = "none"}>
                    ✏️ Edit Profile
                  </button>
                ) : (
                  <div style={{ padding: "24px", borderRadius: 18, background: "linear-gradient(135deg,#fffbeb,#fef3c7)", border: "2px solid #fde68a" }}>
                    <div style={{ fontSize: 13, fontWeight: 800, color: "#d97706", marginBottom: 18, ...B }}>✏️ EDIT PROFILE</div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 700, color: "#92400e", letterSpacing: 1, marginBottom: 7, display: "block", ...B }}>FULL NAME *</label>
                        <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                          style={{ width: "100%", padding: "12px 16px", borderRadius: 12, border: "2px solid #fcd34d", background: "#fff", fontSize: 14, color: "#1c1917", transition: "border 0.2s", ...B }}
                          onFocus={e => e.target.style.borderColor = "#d97706"}
                          onBlur={e  => e.target.style.borderColor = "#fcd34d"} />
                      </div>
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 700, color: "#92400e", letterSpacing: 1, marginBottom: 7, display: "block", ...B }}>PHONE NUMBER</label>
                        <input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="10-digit phone number"
                          style={{ width: "100%", padding: "12px 16px", borderRadius: 12, border: "2px solid #fcd34d", background: "#fff", fontSize: 14, color: "#1c1917", transition: "border 0.2s", ...B }}
                          onFocus={e => e.target.style.borderColor = "#d97706"}
                          onBlur={e  => e.target.style.borderColor = "#fcd34d"} />
                      </div>
                      <div style={{ display: "flex", gap: 12, marginTop: 6 }}>
                        <button onClick={() => setEdit(false)} style={{ flex: 1, padding: "12px", borderRadius: 12, border: "2px solid #e7e5e0", background: "#fff", color: "#78716c", fontSize: 14, fontWeight: 700, cursor: "pointer", ...B }}>Cancel</button>
                        <button onClick={saveProfile} disabled={saving} style={{ flex: 2, padding: "12px", borderRadius: 12, border: "none", background: saving ? "#e7e5e0" : "linear-gradient(135deg,#d97706,#b45309)", color: saving ? "#a8a29e" : "#fff", fontSize: 14, fontWeight: 700, cursor: saving ? "not-allowed" : "pointer", ...B }}>
                          {saving ? "Saving…" : "Save Changes ✅"}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default UserProfile;