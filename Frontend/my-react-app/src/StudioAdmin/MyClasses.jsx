import { useState, useEffect } from "react";
import axios from "axios";

// ─────────────────────────────────────────────────────────────────────────────
//  MyClasses — Studio Admin class management
//
//  ══ BUG ANALYSIS: WHY POST /api/admin/classes → 500 ══════════════════════
//  YogaClassController.createClass() line 48:
//    yogaClass.setDescription(request.get("description").toString());
//                                                        ↑
//    If "description" key is missing OR its value is null in the JSON body,
//    request.get("description") returns null → .toString() throws
//    NullPointerException → Spring returns HTTP 500.
//
//  SAME risk on lines 47 and 49:
//    request.get("className").toString()       ← NullPointerException if missing
//    request.get("instructorName").toString()  ← NullPointerException if missing
//
//  THE FIX (frontend side, no backend change needed):
//    1. Always include "description" in POST body — never omit it
//    2. If description is empty, send "No description" (a non-null string)
//    3. Always send className and instructorName as trimmed non-empty strings
//    4. Validate all required fields BEFORE calling axios.post()
//
//  API endpoints:
//    GET    http://localhost:8080/api/admin/classes/{adminId}   → YogaClassController.getAdminClasses()
//    POST   http://localhost:8080/api/admin/classes             → YogaClassController.createClass()
//    PUT    http://localhost:8080/api/admin/classes/{id}        → YogaClassController.updateClass()
//    DELETE http://localhost:8080/api/admin/classes/{id}        → YogaClassController.deleteClass()
//    PUT    http://localhost:8080/api/admin/classes/{id}/cancel → YogaClassController.cancelClass()
// ─────────────────────────────────────────────────────────────────────────────

const G = { fontFamily: "'Cormorant Garamond', Georgia, serif" };
const B = { fontFamily: "'Plus Jakarta Sans', 'Segoe UI', sans-serif" };

const CLASS_TYPES   = ["HATHA","VINYASA","YIN","ASHTANGA","PRENATAL","POWER","RESTORATIVE","KUNDALINI"];
const LEVELS        = ["BEGINNER","INTERMEDIATE","ADVANCED","ALL_LEVELS"];
const PRICING_TYPES = ["PER_CLASS","WEEKLY","MONTHLY"];

const STATUS_STYLE = {
  SCHEDULED: { bg:"#ecfdf5", color:"#059669", border:"#6ee7b7" },
  ONGOING:   { bg:"#e0f2fe", color:"#0ea5e9", border:"#7dd3fc" },
  COMPLETED: { bg:"#f5f5f4", color:"#78716c", border:"#e7e5e0" },
  CANCELLED: { bg:"#fef2f2", color:"#ef4444", border:"#fca5a5" },
};

const EMPTY = {
  className:"", description:"", instructorName:"",
  classType:"HATHA", level:"BEGINNER", pricingType:"PER_CLASS",
  fee:"", totalCapacity:"", classDate:"", startTime:"", endTime:"",
};

function MyClasses() {
  const adminId = sessionStorage.getItem("id");

  const [classes,    setClasses]    = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [showForm,   setShowForm]   = useState(false);
  const [editId,     setEditId]     = useState(null);
  const [form,       setForm]       = useState(EMPTY);
  const [saving,     setSaving]     = useState(false);
  const [toast,      setToast]      = useState(null);
  const [confirmDel, setConfirmDel] = useState(null);
  const [cancelForm, setCancelForm] = useState(null);
  const [filter,     setFilter]     = useState("ALL");
  const [search,     setSearch]     = useState("");

  useEffect(() => { load(); }, []);

  // ── FETCH OWN CLASSES ──────────────────────────────────────────────────────
  const load = async () => {
    setLoading(true);
    try {
      // GET http://localhost:8080/api/admin/classes/{adminId}
      const res = await axios.get(`http://localhost:8080/api/admin/classes/${adminId}`);
      setClasses(Array.isArray(res.data) ? res.data : []);
    } catch {
      msg("Cannot connect to backend. Is Spring Boot running on port 8080?", "error");
    } finally { setLoading(false); }
  };

  const msg = (text, type = "success") => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 3500);
  };

  const openCreate = () => { setForm(EMPTY); setEditId(null); setShowForm(true); };
  const openEdit   = c  => {
    setForm({
      className:      c.className      || "",
      description:    c.description    || "",
      instructorName: c.instructorName || "",
      classType:      c.classType      || "HATHA",
      level:          c.level          || "BEGINNER",
      pricingType:    c.pricingType    || "PER_CLASS",
      fee:            c.fee      != null ? String(c.fee)          : "",
      totalCapacity:  c.totalCapacity != null ? String(c.totalCapacity) : "",
      classDate:      c.classDate  || "",
      startTime:      c.startTime  || "",
      endTime:        c.endTime    || "",
    });
    setEditId(c.id); setShowForm(true);
  };

  // ── CREATE / UPDATE ────────────────────────────────────────────────────────
const save = async () => {
    // ── Validate all required fields ──
    if (!form.className.trim())       return msg("Class name is required", "error");
    if (!form.instructorName.trim())  return msg("Instructor name is required", "error");
    if (!form.fee || Number(form.fee) <= 0)
      return msg("Enter a valid fee (must be > 0)", "error");
    if (!form.totalCapacity || Number(form.totalCapacity) <= 0)
      return msg("Enter a valid total capacity (must be > 0)", "error");
    if (!form.classDate)  return msg("Class date is required", "error");
    if (!form.startTime)  return msg("Start time is required", "error");
    if (!form.endTime)    return msg("End time is required", "error");

    // description null-safe
    const safeDescription = form.description.trim() || "No description";

    setSaving(true);
    try {
      if (editId) {
        // PUT — update existing class
        await axios.put(`http://localhost:8080/api/admin/classes/${editId}`, {
          className:     form.className.trim(),
          description:   safeDescription,
          fee:           Number(form.fee),
          totalCapacity: Number(form.totalCapacity),
          classDate:     form.classDate,
          startTime:     form.startTime,
          endTime:       form.endTime,
        });
        msg("Class updated ✅");
      } else {
        // POST — create new class
        await axios.post(`http://localhost:8080/api/admin/classes`, {
          studioAdminId:  Number(adminId),
          className:      form.className.trim(),
          description:    safeDescription,
          instructorName: form.instructorName.trim(),
          classType:      form.classType,
          level:          form.level,
          pricingType:    form.pricingType,
          fee:            Number(form.fee),
          totalCapacity:  Number(form.totalCapacity),
          classDate:      form.classDate,   // ← added
          startTime:      form.startTime,   // ← added
          endTime:        form.endTime,     // ← added
        });
        msg("Class created ✅");
      }
      setShowForm(false);
      load();
    } catch (err) {
      const status = err.response?.status;
      const detail = err.response?.data?.message;
      if (status === 500)
        msg("Backend error 500 — check Spring Boot console", "error");
      else if (status === 404)
        msg("Admin not found — please log out and log in again", "error");
      else
        msg(detail || `Error ${status || "network"} — check backend is running`, "error");
    } finally { setSaving(false); }
  };


  // ── DELETE ─────────────────────────────────────────────────────────────────
  const del = async id => {
    try {
      // DELETE http://localhost:8080/api/admin/classes/{id}
      await axios.delete(`http://localhost:8080/api/admin/classes/${id}`);
      msg("Class deleted");
      load();
    } catch { msg("Failed to delete", "error"); }
    setConfirmDel(null);
  };

  // ── CANCEL CLASS ───────────────────────────────────────────────────────────
  const cancelClass = async () => {
    if (!cancelForm.reason.trim())
      return msg("Cancellation reason is required", "error");
    try {
      // PUT http://localhost:8080/api/admin/classes/{id}/cancel
      // cancellationReason is required: backend calls request.get("cancellationReason").toString()
      await axios.put(`http://localhost:8080/api/admin/classes/${cancelForm.id}/cancel`, {
        cancellationReason: cancelForm.reason.trim(), // required — never null
        weatherCancelled:   cancelForm.isWeather,
        ...(cancelForm.isWeather && {
          alertType:          cancelForm.alertType,
          weatherSeverity:    cancelForm.severity,
          weatherDescription: cancelForm.reason.trim(),
          temperature:  cancelForm.temp ? Number(cancelForm.temp) : undefined,
          rainfallMm:   cancelForm.rain ? Number(cancelForm.rain) : undefined,
        }),
      });
      msg("Class cancelled — students notified ✅");
      setCancelForm(null); load();
    } catch { msg("Failed to cancel class", "error"); }
  };

  const filtered = classes.filter(c => {
    const mf = filter === "ALL" || c.status === filter;
    const ms = (c.className||"").toLowerCase().includes(search.toLowerCase()) ||
               (c.instructorName||"").toLowerCase().includes(search.toLowerCase());
    return mf && ms;
  });

  // ── SHARED INPUT STYLES ────────────────────────────────────────────────────
  const IS = { padding:"10px 13px", borderRadius:10, border:"2px solid #d1fae5", fontSize:13, color:"#1c1917", background:"#fff", outline:"none", width:"100%", ...B };
  const fo = e => e.target.style.borderColor = "#059669";
  const bl = e => e.target.style.borderColor = "#d1fae5";

  const F = (label, key, type="text", req=false) => (
    <div style={{ display:"flex", flexDirection:"column", gap:5 }}>
      <label style={{ fontSize:11, fontWeight:700, color:"#374151", ...B }}>
        {label}{req && <span style={{ color:"#ef4444" }}> *</span>}
      </label>
      <input type={type} value={form[key]}
        onChange={e => setForm(f=>({...f,[key]:e.target.value}))}
        style={IS} onFocus={fo} onBlur={bl} />
    </div>
  );
  const S = (label, key, opts) => (
    <div style={{ display:"flex", flexDirection:"column", gap:5 }}>
      <label style={{ fontSize:11, fontWeight:700, color:"#374151", ...B }}>
        {label} <span style={{ color:"#ef4444" }}>*</span>
      </label>
      <select value={form[key]}
        onChange={e => setForm(f=>({...f,[key]:e.target.value}))}
        style={{ ...IS, cursor:"pointer" }} onFocus={fo} onBlur={bl}>
        {opts.map(o=><option key={o} value={o}>{o.replace(/_/g," ")}</option>)}
      </select>
    </div>
  );

  return (
    <div style={{ background:"linear-gradient(160deg,#f0fdf4,#ecfdf5)", minHeight:"100vh" }}>
      <style>{`
        @keyframes fadeUp  { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }
        @keyframes toastIn { from{opacity:0;transform:translateX(40px)} to{opacity:1;transform:translateX(0)} }
        @keyframes modalIn { from{opacity:0;transform:scale(0.93)}      to{opacity:1;transform:scale(1)} }
      `}</style>

      {/* ── TOAST ──────────────────────────────────────────────────────────── */}
      {toast && (
        <div style={{ position:"fixed", top:80, right:28, zIndex:9999, padding:"13px 22px", borderRadius:14, background:toast.type==="error"?"#fef2f2":"#ecfdf5", border:`2px solid ${toast.type==="error"?"#fca5a5":"#6ee7b7"}`, color:toast.type==="error"?"#ef4444":"#059669", fontSize:13, fontWeight:700, boxShadow:"0 8px 28px rgba(0,0,0,0.14)", animation:"toastIn 0.3s ease both", maxWidth:400, lineHeight:1.55, ...B }}>
          {toast.type==="error"?"⚠️":"✅"} {toast.text}
        </div>
      )}

      {/* ── DELETE CONFIRM ─────────────────────────────────────────────────── */}
      {confirmDel && (
        <div style={{ position:"fixed", inset:0, zIndex:998, background:"rgba(0,0,0,0.45)", display:"flex", alignItems:"center", justifyContent:"center" }}>
          <div style={{ padding:"36px 40px", borderRadius:24, background:"#fff", maxWidth:400, width:"90%", textAlign:"center", boxShadow:"0 24px 60px rgba(0,0,0,0.22)", animation:"modalIn 0.3s ease both" }}>
            <div style={{ fontSize:48, marginBottom:16 }}>🗑️</div>
            <h3 style={{ fontSize:20, fontWeight:700, color:"#1c1917", marginBottom:10, ...G }}>Delete Class?</h3>
            <p style={{ fontSize:14, color:"#78716c", marginBottom:28, ...B }}>Permanently delete <strong>"{confirmDel.name}"</strong>?</p>
            <div style={{ display:"flex", gap:12, justifyContent:"center" }}>
              <button onClick={()=>setConfirmDel(null)} style={{ padding:"11px 28px", borderRadius:12, border:"2px solid #e7e5e0", background:"#fff", color:"#78716c", fontSize:14, fontWeight:700, cursor:"pointer", ...B }}>Cancel</button>
              <button onClick={()=>del(confirmDel.id)} style={{ padding:"11px 28px", borderRadius:12, border:"none", background:"#ef4444", color:"#fff", fontSize:14, fontWeight:700, cursor:"pointer", ...B }}>Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* ── CANCEL CLASS MODAL ─────────────────────────────────────────────── */}
      {cancelForm && (
        <div style={{ position:"fixed", inset:0, zIndex:998, background:"rgba(0,0,0,0.45)", display:"flex", alignItems:"center", justifyContent:"center", padding:16 }}>
          <div style={{ padding:"32px 36px", borderRadius:24, background:"#fff", maxWidth:480, width:"100%", boxShadow:"0 24px 60px rgba(0,0,0,0.22)", animation:"modalIn 0.3s ease both" }}>
            <h3 style={{ fontSize:20, fontWeight:700, color:"#1c1917", marginBottom:5, ...G }}>❌ Cancel Class</h3>
            <p style={{ fontSize:13, color:"#78716c", marginBottom:20, ...B }}>All booked students will be notified automatically.</p>
            <div style={{ display:"flex", gap:10, marginBottom:16 }}>
              {[{label:"📝 General Reason",val:false},{label:"🌦️ Weather",val:true}].map(o=>(
                <button key={String(o.val)} onClick={()=>setCancelForm(f=>({...f,isWeather:o.val}))} style={{ flex:1, padding:"10px", borderRadius:10, fontSize:13, fontWeight:700, cursor:"pointer", border:`2px solid ${cancelForm.isWeather===o.val?(o.val?"#0ea5e9":"#059669"):"#e7e5e0"}`, background:cancelForm.isWeather===o.val?(o.val?"#e0f2fe":"#ecfdf5"):"#fff", color:cancelForm.isWeather===o.val?(o.val?"#0ea5e9":"#059669"):"#78716c", ...B }}>{o.label}</button>
              ))}
            </div>
            <div style={{ display:"flex", flexDirection:"column", gap:6, marginBottom:16 }}>
              <label style={{ fontSize:11, fontWeight:700, color:"#374151", ...B }}>Reason <span style={{ color:"#ef4444" }}>*</span></label>
              <textarea value={cancelForm.reason} onChange={e=>setCancelForm(f=>({...f,reason:e.target.value}))} rows={3} placeholder="Enter cancellation reason…" style={{ padding:"10px 13px", borderRadius:10, border:"2px solid #d1fae5", fontSize:13, resize:"vertical", outline:"none", ...B }} />
            </div>
            {cancelForm.isWeather && (
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:16 }}>
                {[{label:"Alert Type",key:"alertType",opts:["HEAVY_RAIN","EXTREME_HEAT","THUNDERSTORM","FLOOD_WARNING","STRONG_WIND","GENERAL_WEATHER"]},{label:"Severity",key:"severity",opts:["LOW","MODERATE","HIGH","EXTREME"]}].map(s=>(
                  <div key={s.key} style={{ display:"flex", flexDirection:"column", gap:5 }}>
                    <label style={{ fontSize:11, fontWeight:700, color:"#374151", ...B }}>{s.label}</label>
                    <select value={cancelForm[s.key]} onChange={e=>setCancelForm(f=>({...f,[s.key]:e.target.value}))} style={{ padding:"10px 13px", borderRadius:10, border:"2px solid #d1fae5", fontSize:13, ...B, outline:"none" }}>
                      {s.opts.map(o=><option key={o}>{o}</option>)}
                    </select>
                  </div>
                ))}
                {[{label:"Temp (°C)",key:"temp"},{label:"Rainfall (mm)",key:"rain"}].map(f=>(
                  <div key={f.key} style={{ display:"flex", flexDirection:"column", gap:5 }}>
                    <label style={{ fontSize:11, fontWeight:700, color:"#374151", ...B }}>{f.label}</label>
                    <input type="number" value={cancelForm[f.key]} onChange={e=>setCancelForm(p=>({...p,[f.key]:e.target.value}))} style={{ padding:"10px 13px", borderRadius:10, border:"2px solid #d1fae5", fontSize:13, ...B, outline:"none" }} />
                  </div>
                ))}
              </div>
            )}
            <div style={{ display:"flex", gap:10 }}>
              <button onClick={()=>setCancelForm(null)} style={{ flex:1, padding:"11px", borderRadius:12, border:"2px solid #e7e5e0", background:"#fff", color:"#78716c", fontSize:14, fontWeight:700, cursor:"pointer", ...B }}>Back</button>
              <button onClick={cancelClass} style={{ flex:2, padding:"11px", borderRadius:12, border:"none", background:"#ef4444", color:"#fff", fontSize:14, fontWeight:700, cursor:"pointer", ...B }}>Cancel Class & Notify</button>
            </div>
          </div>
        </div>
      )}

      {/* ── CREATE / EDIT MODAL ────────────────────────────────────────────── */}
      {showForm && (
        <div style={{ position:"fixed", inset:0, zIndex:998, background:"rgba(0,0,0,0.45)", display:"flex", alignItems:"center", justifyContent:"center", padding:20 }}>
          <div style={{ padding:"32px 36px", borderRadius:24, background:"#fff", maxWidth:660, width:"100%", boxShadow:"0 24px 60px rgba(0,0,0,0.22)", animation:"modalIn 0.3s ease both", maxHeight:"92vh", overflowY:"auto" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:18 }}>
              <div>
                <h3 style={{ fontSize:22, fontWeight:700, color:"#1c1917", ...G }}>{editId?"✏️ Edit Class":"🧘 Create New Class"}</h3>
                <p style={{ fontSize:12, color:"#78716c", marginTop:4, ...B }}>
                  District is auto-filled from your account. <span style={{ color:"#ef4444" }}>*</span> fields are required.
                </p>
              </div>
              <button onClick={()=>setShowForm(false)} style={{ background:"none", border:"none", fontSize:22, cursor:"pointer", color:"#a8a29e", lineHeight:1 }}>✕</button>
            </div>

            {/* Warning banner — explains the 500 fix visually */}
            {!editId && (
              <div style={{ padding:"10px 14px", borderRadius:10, background:"#fffbeb", border:"1.5px solid #fcd34d", fontSize:12, color:"#92400e", marginBottom:18, lineHeight:1.65, ...B }}>
                💡 <strong>Note:</strong> If <em>Description</em> is left blank, "No description" is sent automatically 
              </div>
            )}

            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
              <div style={{ gridColumn:"1/-1" }}>{F("Class Name","className","text",true)}</div>
              <div style={{ gridColumn:"1/-1" }}>
                <div style={{ display:"flex", flexDirection:"column", gap:5 }}>
                  <label style={{ fontSize:11, fontWeight:700, color:"#374151", ...B }}>Description <span style={{ color:"#a8a29e", fontWeight:400 }}>(optional — blank → "No description")</span></label>
                  <textarea value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))} rows={3}
                    placeholder="Describe the class style, level, what to bring…"
                    style={{ padding:"10px 13px", borderRadius:10, border:"2px solid #d1fae5", fontSize:13, color:"#1c1917", resize:"vertical", outline:"none", ...B }}
                    onFocus={fo} onBlur={bl} />
                </div>
              </div>
              {F("Instructor Name","instructorName","text",true)}
              {S("Class Type","classType",CLASS_TYPES)}
              {S("Level","level",LEVELS)}
              {S("Pricing Type","pricingType",PRICING_TYPES)}
              {F("Fee (₹)","fee","number",true)}
              {F("Total Capacity","totalCapacity","number",true)}
              {F("Class Date","classDate","date")}
              {F("Start Time","startTime","time")}
              {F("End Time","endTime","time")}
            </div>

            <div style={{ display:"flex", gap:12, marginTop:26 }}>
              <button onClick={()=>setShowForm(false)} style={{ flex:1, padding:"12px", borderRadius:12, border:"2px solid #e7e5e0", background:"#fff", color:"#78716c", fontSize:14, fontWeight:700, cursor:"pointer", ...B }}>Cancel</button>
              <button onClick={save} disabled={saving} style={{ flex:2, padding:"12px", borderRadius:12, border:"none", background:saving?"#6ee7b7":"linear-gradient(135deg,#059669,#047857)", color:"#fff", fontSize:14, fontWeight:700, cursor:saving?"not-allowed":"pointer", boxShadow:saving?"none":"0 6px 20px rgba(5,150,105,0.28)", transition:"all 0.2s", ...B }}>
                {saving?"Saving…":editId?"Update Class":"Create Class"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MAIN PAGE ──────────────────────────────────────────────────────── */}
      <div style={{ padding:"36px 48px", maxWidth:1320, margin:"0 auto" }}>

        {/* Header */}
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:28, animation:"fadeUp 0.6s ease both" }}>
          <div>
            <div style={{ fontSize:10, letterSpacing:3.5, color:"#059669", fontWeight:700, marginBottom:7, ...B }}>STUDIO ADMIN</div>
            <h1 style={{ fontSize:32, fontWeight:700, color:"#1c1917", ...G }}>My Classes</h1>
            <p style={{ fontSize:14, color:"#78716c", marginTop:4, ...B }}>Create, edit and manage your yoga class schedule.</p>
          </div>
          <button onClick={openCreate} style={{ padding:"12px 26px", borderRadius:14, border:"none", background:"linear-gradient(135deg,#059669,#047857)", color:"#fff", fontSize:14, fontWeight:700, cursor:"pointer", boxShadow:"0 6px 20px rgba(5,150,105,0.30)", ...B, transition:"transform 0.2s" }}
            onMouseEnter={e=>e.currentTarget.style.transform="translateY(-2px)"}
            onMouseLeave={e=>e.currentTarget.style.transform="none"}
          >+ Create Class</button>
        </div>

        {/* Stats */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:16, marginBottom:28 }}>
          {[
            { label:"Total",     value:classes.length,                                       color:"#059669", bg:"#ecfdf5", border:"#6ee7b7", icon:"🧘" },
            { label:"Scheduled", value:classes.filter(c=>c.status==="SCHEDULED").length,     color:"#0ea5e9", bg:"#e0f2fe", border:"#7dd3fc", icon:"📅" },
            { label:"Completed", value:classes.filter(c=>c.status==="COMPLETED").length,     color:"#78716c", bg:"#f5f5f4", border:"#e7e5e0", icon:"✅" },
            { label:"Cancelled", value:classes.filter(c=>c.status==="CANCELLED").length,     color:"#ef4444", bg:"#fef2f2", border:"#fca5a5", icon:"❌" },
          ].map((s,i)=>(
            <div key={i} style={{ padding:"22px", borderRadius:18, background:s.bg, border:`2px solid ${s.border}`, animation:`fadeUp 0.5s ease ${i*70}ms both`, transition:"transform 0.2s" }}
              onMouseEnter={e=>e.currentTarget.style.transform="translateY(-3px)"}
              onMouseLeave={e=>e.currentTarget.style.transform="none"}
            >
              <div style={{ fontSize:26, marginBottom:8 }}>{s.icon}</div>
              <div style={{ fontSize:28, fontWeight:700, color:s.color, ...G }}>{loading?"…":s.value}</div>
              <div style={{ fontSize:11, color:"#78716c", fontWeight:600, marginTop:4, ...B }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Filter + Search */}
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:24, flexWrap:"wrap", gap:12 }}>
          <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
            {["ALL","SCHEDULED","ONGOING","COMPLETED","CANCELLED"].map(f=>(
              <button key={f} onClick={()=>setFilter(f)} style={{ padding:"8px 16px", borderRadius:20, fontSize:12, fontWeight:700, cursor:"pointer", transition:"all 0.2s", border:`2px solid ${filter===f?"#059669":"#e7e5e0"}`, background:filter===f?"#059669":"#fff", color:filter===f?"#fff":"#78716c", ...B }}>{f}</button>
            ))}
          </div>
          <div style={{ position:"relative" }}>
            <span style={{ position:"absolute", left:13, top:"50%", transform:"translateY(-50%)", fontSize:13 }}>🔍</span>
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search class or instructor…"
              style={{ padding:"10px 16px 10px 38px", borderRadius:12, border:"2px solid #d1fae5", fontSize:13, color:"#1c1917", width:260, outline:"none", ...B }}
              onFocus={fo} onBlur={bl} />
          </div>
        </div>

        {/* Classes Grid */}
        {loading ? (
          <div style={{ padding:60, textAlign:"center", color:"#a8a29e", fontSize:15, ...B }}>
            <div style={{ fontSize:36, marginBottom:12 }}>🧘‍♀️</div>Loading classes…
          </div>
        ) : filtered.length===0 ? (
          <div style={{ padding:40, borderRadius:20, background:"#ecfdf5", border:"2px solid #6ee7b7", textAlign:"center" }}>
            <div style={{ fontSize:32, marginBottom:10 }}>🧘</div>
            <div style={{ fontSize:15, color:"#059669", fontWeight:700, marginBottom:6, ...B }}>No classes found</div>
            <span onClick={openCreate} style={{ cursor:"pointer", textDecoration:"underline", color:"#059669", fontSize:13, ...B }}>Create your first class →</span>
          </div>
        ) : (
          <div style={{ display:"grid", gridTemplateColumns:"repeat(2,1fr)", gap:18 }}>
            {filtered.map((c,i)=>{
              const ss = STATUS_STYLE[c.status]||STATUS_STYLE.CANCELLED;
              return (
                <div key={c.id||i} style={{ padding:"24px 26px", borderRadius:22, background:"#fff", border:"2px solid #d1fae5", borderLeft:"5px solid #059669", transition:"all 0.24s", animation:`fadeUp 0.5s ease ${i*55}ms both`, boxShadow:"0 2px 12px rgba(5,150,105,0.06)" }}
                  onMouseEnter={e=>{e.currentTarget.style.boxShadow="0 10px 32px rgba(5,150,105,0.14)";e.currentTarget.style.transform="translateY(-4px)";}}
                  onMouseLeave={e=>{e.currentTarget.style.boxShadow="0 2px 12px rgba(5,150,105,0.06)";e.currentTarget.style.transform="none";}}
                >
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:12 }}>
                    <div style={{ flex:1, paddingRight:12 }}>
                      <div style={{ fontSize:17, fontWeight:700, color:"#1c1917", marginBottom:3, ...G }}>{c.className}</div>
                      <div style={{ fontSize:12, color:"#78716c", ...B }}>👤 {c.instructorName||"—"}</div>
                    </div>
                    <span style={{ padding:"4px 12px", borderRadius:20, fontSize:11, fontWeight:700, background:ss.bg, color:ss.color, border:`1px solid ${ss.border}`, flexShrink:0, ...B }}>{c.status||"UNKNOWN"}</span>
                  </div>
                  <p style={{ fontSize:13, color:"#57534e", marginBottom:14, lineHeight:1.65, ...B }}>
                    {c.description&&c.description!=="No description"?c.description:<em style={{ color:"#a8a29e" }}>No description</em>}
                  </p>
                  <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:7, marginBottom:14 }}>
                    {[
                      {icon:"🧘",val:(c.classType||"—").replace(/_/g," ")},
                      {icon:"📶",val:(c.level||"—").replace(/_/g," ")},
                      {icon:"💰",val:c.fee!=null?`₹${c.fee}`:"—"},
                      {icon:"👥",val:`${c.availableSpots??"?"}/${c.totalCapacity??"?"} spots`},
                      {icon:"📍",val:c.district||"—"},
                      {icon:"📅",val:c.classDate||"TBD"},
                    ].map((info,j)=>(
                      <div key={j} style={{ padding:"7px 10px", borderRadius:10, background:"#f0fdf4", display:"flex", alignItems:"center", gap:6 }}>
                        <span style={{ fontSize:12 }}>{info.icon}</span>
                        <span style={{ fontSize:11, color:"#374151", fontWeight:600, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", ...B }}>{info.val}</span>
                      </div>
                    ))}
                  </div>
                  <div style={{ display:"flex", gap:8 }}>
                    <button onClick={()=>openEdit(c)} style={{ flex:1, padding:"9px", borderRadius:10, border:"2px solid #6ee7b7", background:"#ecfdf5", color:"#059669", fontSize:12, fontWeight:700, cursor:"pointer", ...B }}>✏️ Edit</button>
                    {c.status==="SCHEDULED"&&(
                      <button onClick={()=>setCancelForm({id:c.id,name:c.className,reason:"",isWeather:false,alertType:"HEAVY_RAIN",severity:"MODERATE",temp:"",rain:""})}
                        style={{ flex:1, padding:"9px", borderRadius:10, border:"2px solid #fcd34d", background:"#fffbeb", color:"#d97706", fontSize:12, fontWeight:700, cursor:"pointer", ...B }}>❌ Cancel</button>
                    )}
                    <button onClick={()=>setConfirmDel({id:c.id,name:c.className})}
                      style={{ flex:1, padding:"9px", borderRadius:10, border:"2px solid #fca5a5", background:"#fef2f2", color:"#ef4444", fontSize:12, fontWeight:700, cursor:"pointer", ...B }}>🗑️ Delete</button>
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

export default MyClasses;