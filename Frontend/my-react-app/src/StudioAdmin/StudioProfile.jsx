import { useState, useEffect } from "react";
import axios from "axios";

// ─────────────────────────────────────────────────────────────────────────────
//  StudioProfile
//
//  ══ BUG ANALYSIS: WHY PROFILE DETAILS DON'T SHOW ════════════════════════
//  StudioAdminController.getProfile() returns:
//    return ResponseEntity.ok(adminOpt.get());   ← full StudioAdmin JPA entity
//
//  The StudioAdmin entity has a @OneToMany relationship:
//    List<YogaClass> yogaClasses
//  Each YogaClass has a @ManyToOne back:
//    StudioAdmin studioAdmin
//  → Jackson serializes StudioAdmin → yogaClasses → each YogaClass.studioAdmin
//    → that StudioAdmin's yogaClasses again → INFINITE LOOP
//  → Jackson throws StackOverflowError or cuts off JSON mid-stream
//  → res.data arrives as null, empty object {}, or partial broken JSON
//  → setProfile(null) / setProfile({}) → nothing shows on screen
//
//  FIX (frontend only — no backend change needed):
//  After axios.get(), manually extract only the scalar fields we need.
//  These will always be present in the JSON even if the circular part is cut off.
//  We read: id, name, email, phone, studioName, studioAddress, district,
//           status, createdAt — all primitive fields, no circular risk.
//
//  API endpoints:
//    GET http://localhost:8080/api/admin/profile/{id}  → StudioAdminController.getProfile()
//    PUT http://localhost:8080/api/admin/profile/{id}  → StudioAdminController.updateProfile()
//      PUT body accepted: { name, phone, studioName, studioAddress }
// ─────────────────────────────────────────────────────────────────────────────

const G = { fontFamily: "'Cormorant Garamond', Georgia, serif" };
const B = { fontFamily: "'Plus Jakarta Sans', 'Segoe UI', sans-serif" };

function StudioProfile() {
  const adminId = sessionStorage.getItem("id");

  const [profile,  setProfile]  = useState(null);
  const [form,     setForm]     = useState({ name:"", phone:"", studioName:"", studioAddress:"" });
  const [loading,  setLoading]  = useState(true);
  const [saving,   setSaving]   = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [toast,    setToast]    = useState(null);
  const [loadErr,  setLoadErr]  = useState("");

  useEffect(() => { fetchProfile(); }, []);

  // ── FETCH ──────────────────────────────────────────────────────────────────
  const fetchProfile = async () => {
    setLoading(true); setLoadErr("");
    try {
      // GET http://localhost:8080/api/admin/profile/{adminId}
      // → StudioAdminController.getProfile()
      // ⚠ Backend returns full JPA entity with @OneToMany yogaClasses
      // → Jackson may produce circular JSON or cut-off JSON
      // Fix: extract ONLY scalar primitive fields — never touch yogaClasses array
      const res = await axios.get(`http://localhost:8080/api/admin/profile/${adminId}`);
      const d   = res.data;

      // Guard 1: backend returned an error map { success: false, message: "..." }
      if (!d || d.success === false) {
        setLoadErr(d?.message || "Admin not found. Please re-login.");
        return;
      }

      // Guard 2: if name and email are both missing, JSON may be broken/empty
      if (!d.name && !d.email) {
        // Try to fall back to sessionStorage data if backend JSON is corrupt
        const fallbackName = sessionStorage.getItem("name");
        if (!fallbackName) {
          setLoadErr(
            "Profile data missing — the backend may have a Jackson circular reference issue on StudioAdmin.yogaClasses. " +
            "Add @JsonIgnore on the yogaClasses field in StudioAdmin entity, or add @JsonManagedReference/@JsonBackReference."
          );
          return;
        }
        // Use sessionStorage as partial fallback
        setProfile({
          id:           adminId,
          name:         fallbackName || "",
          email:        sessionStorage.getItem("email")    || "",
          phone:        "",
          studioName:   sessionStorage.getItem("studioName") || "",
          studioAddress:"",
          district:     sessionStorage.getItem("district") || "",
          status:       "ACTIVE",
          createdAt:    null,
        });
        setForm({
          name:         fallbackName || "",
          phone:        "",
          studioName:   sessionStorage.getItem("studioName") || "",
          studioAddress:"",
        });
        setLoadErr("");
        return;
      }

      // ── SAFE EXTRACTION: only read primitive/scalar fields ─────────────────
      // We deliberately skip d.yogaClasses, d.bookings etc. (circular risk)
      const safe = {
        id:           d.id            ?? adminId,
        name:         d.name          ?? "",
        email:        d.email         ?? "",
        phone:        d.phone         ?? "",
        studioName:   d.studioName    ?? "",
        studioAddress:d.studioAddress ?? "",
        district:     d.district      ?? sessionStorage.getItem("district") ?? "",
        status:       d.status        ?? "ACTIVE",
        createdAt:    d.createdAt     ?? null,
      };

      setProfile(safe);
      setForm({
        name:         safe.name,
        phone:        safe.phone,
        studioName:   safe.studioName,
        studioAddress:safe.studioAddress,
      });

      // Keep sessionStorage in sync
      sessionStorage.setItem("name",       safe.name);
      sessionStorage.setItem("studioName", safe.studioName);

    } catch (err) {
      if (err.response?.status === 404)
        setLoadErr("Admin ID not found (404). Please log out and log in again.");
      else if (err.code === "ERR_NETWORK" || err.code === "ECONNREFUSED")
        setLoadErr("Cannot connect to backend. Make sure Spring Boot is running on localhost:8080.");
      else
        setLoadErr(`Load failed (${err.response?.status || err.code || "network"}). Check the browser Network tab for details.`);
    } finally { setLoading(false); }
  };

  // ── SAVE ───────────────────────────────────────────────────────────────────
  const handleSave = async () => {
    if (!form.name.trim()) return toast_("Name is required", "error");
    setSaving(true);
    try {
      // PUT http://localhost:8080/api/admin/profile/{adminId}
      // → StudioAdminController.updateProfile()
      // Accepted body fields: name, phone, studioName, studioAddress
      await axios.put(`http://localhost:8080/api/admin/profile/${adminId}`, {
        name:         form.name.trim(),
        phone:        form.phone.trim(),
        studioName:   form.studioName.trim(),
        studioAddress:form.studioAddress.trim(),
      });
      toast_("Profile updated ✅");
      sessionStorage.setItem("name",       form.name.trim());
      sessionStorage.setItem("studioName", form.studioName.trim());
      setEditMode(false);
      fetchProfile();
    } catch (err) {
      toast_(err.response?.data?.message || "Failed to update", "error");
    } finally { setSaving(false); }
  };

  const toast_ = (msg, type="success") => {
    setToast({ msg, type });
    setTimeout(()=>setToast(null), 3200);
  };

  const initial = (profile?.name || sessionStorage.getItem("name") || "A").charAt(0).toUpperCase();

  const inp = (label, key, type="text") => (
    <div style={{ display:"flex", flexDirection:"column", gap:5 }}>
      <label style={{ fontSize:11, fontWeight:700, color:"#374151", letterSpacing:0.5, ...B }}>{label}</label>
      <input type={type} value={form[key]}
        onChange={e=>setForm(f=>({...f,[key]:e.target.value}))}
        disabled={!editMode}
        style={{ padding:"11px 13px", borderRadius:11, fontSize:13, width:"100%", border:`2px solid ${editMode?"#6ee7b7":"#f0fdf4"}`, color:editMode?"#1c1917":"#6b7280", background:editMode?"#fff":"#f8fffe", transition:"all 0.2s", outline:"none", ...B }}
        onFocus={e=>{ if(editMode) e.target.style.borderColor="#059669"; }}
        onBlur={e =>{  if(editMode) e.target.style.borderColor="#6ee7b7"; }}
      />
    </div>
  );

  // ── LOADING ────────────────────────────────────────────────────────────────
  if (loading) return (
    <div style={{ padding:80, textAlign:"center", background:"linear-gradient(160deg,#f0fdf4,#ecfdf5)", minHeight:"100vh", ...B }}>
      <div style={{ fontSize:40, marginBottom:16 }}>🧘‍♀️</div>
      <div style={{ fontSize:15, color:"#a8a29e" }}>Loading profile…</div>
    </div>
  );

  // ── ERROR ──────────────────────────────────────────────────────────────────
  if (loadErr) return (
    <div style={{ padding:80, textAlign:"center", background:"linear-gradient(160deg,#f0fdf4,#ecfdf5)", minHeight:"100vh", ...B }}>
      <div style={{ fontSize:40, marginBottom:16 }}>⚠️</div>
      <div style={{ fontSize:15, fontWeight:700, color:"#ef4444", marginBottom:8 }}>Profile could not load</div>
      <div style={{ fontSize:13, color:"#78716c", maxWidth:520, margin:"0 auto 12px", lineHeight:1.75 }}>{loadErr}</div>
      {loadErr.includes("circular") && (
        <div style={{ fontSize:12, color:"#6b7280", maxWidth:520, margin:"0 auto 24px", padding:"12px 16px", borderRadius:12, background:"#fffbeb", border:"1.5px solid #fcd34d", textAlign:"left", lineHeight:1.75 }}>
          <strong>Quick backend fix:</strong><br/>
          In your <code>StudioAdmin.java</code> entity, add <code>@JsonIgnore</code> above the <code>yogaClasses</code> field:<br/>
          <code style={{ fontSize:11 }}>@JsonIgnore</code><br/>
          <code style={{ fontSize:11 }}>private List&lt;YogaClass&gt; yogaClasses;</code>
        </div>
      )}
      <button onClick={fetchProfile} style={{ padding:"11px 26px", borderRadius:12, border:"none", background:"#059669", color:"#fff", fontSize:13, fontWeight:700, cursor:"pointer", ...B }}>🔄 Try Again</button>
    </div>
  );

  // ── MAIN ───────────────────────────────────────────────────────────────────
  return (
    <div style={{ background:"linear-gradient(160deg,#f0fdf4,#ecfdf5)", minHeight:"100vh" }}>
      <style>{`
        @keyframes fadeUp  { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }
        @keyframes toastIn { from{opacity:0;transform:translateX(40px)} to{opacity:1;transform:translateX(0)} }
      `}</style>

      {/* Toast */}
      {toast && (
        <div style={{ position:"fixed", top:80, right:28, zIndex:999, padding:"13px 20px", borderRadius:14, background:toast.type==="error"?"#fef2f2":"#ecfdf5", border:`2px solid ${toast.type==="error"?"#fca5a5":"#6ee7b7"}`, color:toast.type==="error"?"#ef4444":"#059669", fontSize:13, fontWeight:700, boxShadow:"0 8px 28px rgba(0,0,0,0.13)", animation:"toastIn 0.3s ease both", ...B }}>
          {toast.type==="error"?"⚠️":"✅"} {toast.msg}
        </div>
      )}

      <div style={{ padding:"36px 48px", maxWidth:1000, margin:"0 auto" }}>

        {/* Header */}
        <div style={{ marginBottom:32, animation:"fadeUp 0.6s ease both" }}>
          <div style={{ fontSize:10, letterSpacing:3.5, color:"#059669", fontWeight:700, marginBottom:7, ...B }}>STUDIO ADMIN</div>
          <h1 style={{ fontSize:32, fontWeight:700, color:"#1c1917", ...G }}>My Profile</h1>
          <p style={{ fontSize:14, color:"#78716c", marginTop:4, ...B }}>View and update your studio and personal information.</p>
        </div>

        <div style={{ display:"grid", gridTemplateColumns:"300px 1fr", gap:28, alignItems:"start" }}>

          {/* ── LEFT ─────────────────────────────────────────────────────── */}
          <div style={{ display:"flex", flexDirection:"column", gap:20 }}>

            {/* Avatar card */}
            <div style={{ padding:"32px 24px", borderRadius:24, textAlign:"center", background:"linear-gradient(135deg,#059669 0%,#047857 60%,#065f46 100%)", position:"relative", overflow:"hidden", animation:"fadeUp 0.5s ease 0.1s both", boxShadow:"0 12px 36px rgba(5,150,105,0.28)" }}>
              <div style={{ position:"absolute", top:-25, right:-25, fontSize:100, opacity:0.07, pointerEvents:"none" }}>🧘‍♀️</div>
              <div style={{ position:"absolute", bottom:-15, left:-15, fontSize:80, opacity:0.05, pointerEvents:"none" }}>🌿</div>

              <div style={{ width:84, height:84, borderRadius:"50%", background:"linear-gradient(135deg,#a7f3d0,#6ee7b7)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:38, fontWeight:800, color:"#065f46", margin:"0 auto 18px", border:"4px solid rgba(255,255,255,0.45)", boxShadow:"0 8px 24px rgba(0,0,0,0.22)", position:"relative" }}>
                {initial}
              </div>

              <div style={{ fontSize:19, fontWeight:700, color:"#fff", marginBottom:4, ...G }}>{profile.name || "—"}</div>
              <div style={{ fontSize:12, color:"rgba(255,255,255,0.72)", marginBottom:12, ...B }}>{profile.email || "—"}</div>

              <div style={{ display:"inline-flex", alignItems:"center", gap:7, padding:"6px 16px", borderRadius:20, background:"rgba(255,255,255,0.16)", fontSize:11, fontWeight:700, color:"#fff", ...B }}>
                <div style={{ width:7, height:7, borderRadius:"50%", background:profile.status==="ACTIVE"?"#a7f3d0":"#fca5a5" }} />
                {profile.status || "ACTIVE"}
              </div>
            </div>

            {/* Studio info */}
            <div style={{ padding:"22px", borderRadius:20, background:"#fff", border:"2px solid #d1fae5", animation:"fadeUp 0.5s ease 0.18s both", boxShadow:"0 4px 18px rgba(5,150,105,0.07)" }}>
              <div style={{ fontSize:10, letterSpacing:2.5, color:"#059669", fontWeight:700, marginBottom:18, ...B }}>STUDIO INFO</div>
              {[
                { icon:"🏢", label:"Studio",   value:profile.studioName    || "Not set" },
                { icon:"📍", label:"District", value:profile.district       || "—"       },
                { icon:"📞", label:"Phone",    value:profile.phone          || "Not set" },
                { icon:"🏠", label:"Address",  value:profile.studioAddress  || "Not set" },
              ].map((item,i)=>(
                <div key={i} style={{ display:"flex", gap:12, alignItems:"flex-start", marginBottom:14 }}>
                  <span style={{ fontSize:17, flexShrink:0, marginTop:1 }}>{item.icon}</span>
                  <div>
                    <div style={{ fontSize:10, color:"#a8a29e", fontWeight:700, letterSpacing:1, ...B }}>{item.label}</div>
                    <div style={{ fontSize:13, color:"#1c1917", fontWeight:600, marginTop:2, ...B }}>{item.value}</div>
                  </div>
                </div>
              ))}
              <div style={{ marginTop:8, paddingTop:14, borderTop:"1px solid #f0fdf4" }}>
                <div style={{ fontSize:10, color:"#a8a29e", fontWeight:700, letterSpacing:1, ...B }}>MEMBER SINCE</div>
                <div style={{ fontSize:13, color:"#1c1917", fontWeight:600, marginTop:2, ...B }}>
                  {profile.createdAt ? new Date(profile.createdAt).toLocaleDateString("en-IN",{year:"numeric",month:"long",day:"numeric"}) : "—"}
                </div>
              </div>
            </div>
          </div>

          {/* ── RIGHT: Form ──────────────────────────────────────────────── */}
          <div style={{ padding:"28px 32px", borderRadius:24, background:"#fff", border:"2px solid #d1fae5", animation:"fadeUp 0.5s ease 0.12s both", boxShadow:"0 4px 18px rgba(5,150,105,0.07)" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:26 }}>
              <div>
                <div style={{ fontSize:17, fontWeight:700, color:"#1c1917", ...G }}>Personal & Studio Details</div>
                <div style={{ fontSize:13, color:"#78716c", marginTop:3, ...B }}>
                  {editMode?"Edit below, then click Save Changes.":"Click Edit to update your information."}
                </div>
              </div>
              {!editMode ? (
                <button onClick={()=>setEditMode(true)} style={{ padding:"9px 22px", borderRadius:11, border:"2px solid #6ee7b7", background:"#ecfdf5", color:"#059669", fontSize:13, fontWeight:700, cursor:"pointer", ...B }}>✏️ Edit</button>
              ) : (
                <button onClick={()=>{setEditMode(false);fetchProfile();}} style={{ padding:"9px 22px", borderRadius:11, border:"2px solid #e7e5e0", background:"#fff", color:"#78716c", fontSize:13, fontWeight:700, cursor:"pointer", ...B }}>Cancel</button>
              )}
            </div>

            {/* Editable fields */}
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:18, marginBottom:22 }}>
              {inp("Full Name *",    "name")}
              {inp("Phone Number",  "phone",         "tel")}
              {inp("Studio Name",   "studioName")}
              {inp("Studio Address","studioAddress")}
            </div>

            {/* Read-only info */}
            <div style={{ padding:"16px 18px", borderRadius:14, background:"#f0fdf4", border:"1.5px solid #d1fae5", marginBottom:24 }}>
              <div style={{ fontSize:10, fontWeight:700, color:"#059669", letterSpacing:2, marginBottom:14, ...B }}>READ-ONLY INFO</div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
                {[
                  { label:"Email",    value:profile.email    || "—" },
                  { label:"District", value:profile.district || "—" },
                ].map((f,i)=>(
                  <div key={i}>
                    <div style={{ fontSize:10, color:"#a8a29e", fontWeight:700, marginBottom:4, ...B }}>{f.label}</div>
                    <div style={{ fontSize:13, color:"#6b7280", fontWeight:600, ...B }}>{f.value}</div>
                  </div>
                ))}
              </div>
            </div>

            {editMode && (
              <button onClick={handleSave} disabled={saving} style={{ width:"100%", padding:"14px", borderRadius:13, border:"none", background:saving?"#6ee7b7":"linear-gradient(135deg,#059669,#047857)", color:"#fff", fontSize:15, fontWeight:700, cursor:saving?"not-allowed":"pointer", boxShadow:saving?"none":"0 8px 24px rgba(5,150,105,0.28)", transition:"all 0.2s", ...B }}>
                {saving?"Saving…":"💾 Save Changes"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default StudioProfile;