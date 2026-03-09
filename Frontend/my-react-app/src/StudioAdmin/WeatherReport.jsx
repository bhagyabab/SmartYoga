import { useState } from "react";
import axios from "axios";

// ─────────────────────────────────────────────────────────────────────────────
//  WeatherReport
//  API endpoints:
//    POST http://localhost:8080/api/notifications/admin/report → NotificationController.createReport()
//      Body: { adminId, title, message, isWeatherAlert, alertType, weatherSeverity,
//              temperature, rainfallMm, humidityPercent, windSpeedKmph,
//              weatherDescription, weatherSource }
//      → Sends notification to all users in admin's district
//      → If isWeatherAlert=true, also notifies Super Admin
// ─────────────────────────────────────────────────────────────────────────────

const G = { fontFamily: "'Cormorant Garamond', Georgia, serif" };
const B = { fontFamily: "'Plus Jakarta Sans', 'Segoe UI', sans-serif" };

const ALERT_TYPES = ["HEAVY_RAIN", "EXTREME_HEAT", "THUNDERSTORM", "FLOOD_WARNING", "STRONG_WIND", "GENERAL_WEATHER"];
const SEVERITIES  = ["LOW", "MODERATE", "HIGH", "EXTREME"];

const ALERT_INFO = {
  HEAVY_RAIN:      { icon: "🌧️", desc: "Heavy rainfall expected. Classes may need to be cancelled."       },
  EXTREME_HEAT:    { icon: "🌡️", desc: "Extreme heat advisory. Outdoor classes not recommended."          },
  THUNDERSTORM:    { icon: "⛈️", desc: "Thunderstorm warning. All outdoor sessions must be cancelled."    },
  FLOOD_WARNING:   { icon: "🌊", desc: "Flood warning issued. Avoid travel to studio."                    },
  STRONG_WIND:     { icon: "💨", desc: "Strong wind conditions. Outdoor yoga not safe."                   },
  GENERAL_WEATHER: { icon: "🌦️", desc: "General weather advisory for your district."                      },
};

const SEV_STYLE = {
  LOW:      { bg: "#ecfdf5", color: "#059669", border: "#6ee7b7", label: "Safe"    },
  MODERATE: { bg: "#fffbeb", color: "#d97706", border: "#fcd34d", label: "Caution" },
  HIGH:     { bg: "#fef2f2", color: "#ef4444", border: "#fca5a5", label: "Alert"   },
  EXTREME:  { bg: "#fdf4ff", color: "#7c3aed", border: "#e9d5ff", label: "Danger"  },
};

function WeatherReport() {
  const adminId  = sessionStorage.getItem("id");
  const district = sessionStorage.getItem("district") || "Your District";

  const [form, setForm] = useState({
    title: "", message: "",
    alertType: "HEAVY_RAIN", severity: "MODERATE",
    temperature: "", rainfallMm: "", humidity: "", windSpeed: "",
    isWeather: true,
  });
  const [sending,  setSending]  = useState(false);
  const [toast,    setToast]    = useState(null);
  const [lastSent, setLastSent] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleSend = async () => {
    if (!form.title.trim())   return showToast("Title is required", "error");
    if (!form.message.trim()) return showToast("Message is required", "error");
    setSending(true);
    try {
      const payload = {
        adminId:        Number(adminId),
        title:          form.title,
        message:        form.message,
        isWeatherAlert: form.isWeather,
        ...(form.isWeather && {
          alertType:          form.alertType,
          weatherSeverity:    form.severity,
          temperature:        form.temperature  ? Number(form.temperature)  : undefined,
          rainfallMm:         form.rainfallMm   ? Number(form.rainfallMm)   : undefined,
          humidityPercent:    form.humidity     ? Number(form.humidity)     : undefined,
          windSpeedKmph:      form.windSpeed    ? Number(form.windSpeed)    : undefined,
          weatherDescription: form.message,
          weatherSource:      "Studio Admin Manual Report",
        }),
      };
      // POST http://localhost:8080/api/notifications/admin/report
      const res = await axios.post(`http://localhost:8080/api/notifications/admin/report`, payload);
      showToast(res.data?.message || "Alert sent successfully ✅");
      setLastSent({ ...form, sentAt: new Date(), district });
      setForm({ title: "", message: "", alertType: "HEAVY_RAIN", severity: "MODERATE", temperature: "", rainfallMm: "", humidity: "", windSpeed: "", isWeather: true });
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to send alert. Try again.";
      showToast(msg, "error");
    } finally { setSending(false); }
  };

  const ai = ALERT_INFO[form.alertType];
  const sv = SEV_STYLE[form.severity];

  const inp = (label, key, type = "text", placeholder = "") => (
    <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
      <label style={{ fontSize: 11, fontWeight: 700, color: "#374151", letterSpacing: 0.5, ...B }}>{label}</label>
      <input type={type} value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
        placeholder={placeholder}
        style={{ padding: "10px 13px", borderRadius: 10, border: "2px solid #d1fae5", fontSize: 13, color: "#1c1917", background: "#fff", outline: "none", ...B, transition: "border-color 0.2s" }}
        onFocus={e => e.target.style.borderColor = "#059669"}
        onBlur={e  => e.target.style.borderColor = "#d1fae5"}
      />
    </div>
  );

  return (
    <div style={{ background: "linear-gradient(160deg,#f0fdf4,#ecfdf5)", minHeight: "100vh" }}>
      <style>{`
        @keyframes fadeUp  { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }
        @keyframes toastIn { from{opacity:0;transform:translateX(40px)} to{opacity:1;transform:translateX(0)} }
      `}</style>

      {/* Toast */}
      {toast && (
        <div style={{
          position: "fixed", top: 80, right: 28, zIndex: 999,
          padding: "13px 20px", borderRadius: 14,
          background: toast.type === "error" ? "#fef2f2" : "#ecfdf5",
          border: `2px solid ${toast.type === "error" ? "#fca5a5" : "#6ee7b7"}`,
          color: toast.type === "error" ? "#ef4444" : "#059669",
          fontSize: 13, fontWeight: 700, boxShadow: "0 8px 28px rgba(0,0,0,0.13)",
          animation: "toastIn 0.3s ease both", ...B,
        }}>
          {toast.type === "error" ? "⚠️" : "✅"} {toast.msg}
        </div>
      )}

      <div style={{ padding: "36px 48px", maxWidth: 1100, margin: "0 auto" }}>

        {/* Header */}
        <div style={{ marginBottom: 32, animation: "fadeUp 0.6s ease both" }}>
          <div style={{ fontSize: 10, letterSpacing: 3.5, color: "#059669", fontWeight: 700, marginBottom: 7, ...B }}>STUDIO ADMIN</div>
          <h1 style={{ fontSize: 32, fontWeight: 700, color: "#1c1917", ...G }}>Weather Report</h1>
          <p style={{ fontSize: 14, color: "#78716c", marginTop: 4, ...B }}>
            Send weather alerts to all yoga users in <strong style={{ color: "#059669" }}>📍 {district}</strong>. They receive notifications instantly.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 28 }}>

          {/* ── LEFT: FORM ── */}
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>

            {/* Report type toggle */}
            <div style={{ padding: "22px 24px", borderRadius: 20, background: "#fff", border: "2px solid #d1fae5", animation: "fadeUp 0.5s ease 0.05s both", boxShadow: "0 4px 16px rgba(5,150,105,0.07)" }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: "#374151", marginBottom: 14, letterSpacing: 0.5, ...B }}>Report Type</div>
              <div style={{ display: "flex", gap: 12 }}>
                {[
                  { label: "🌦️ Weather Alert", val: true,  active: form.isWeather, ac: "#0ea5e9", ab: "#e0f2fe" },
                  { label: "📢 General Report", val: false, active: !form.isWeather, ac: "#059669", ab: "#ecfdf5" },
                ].map(o => (
                  <button key={String(o.val)} onClick={() => setForm(f => ({ ...f, isWeather: o.val }))} style={{
                    flex: 1, padding: "11px", borderRadius: 12, fontSize: 13, fontWeight: 700, cursor: "pointer", transition: "all 0.2s",
                    border: `2px solid ${o.active ? o.ac : "#e7e5e0"}`,
                    background: o.active ? o.ab : "#fff",
                    color: o.active ? o.ac : "#78716c", ...B,
                  }}>{o.label}</button>
                ))}
              </div>
            </div>

            {/* Message details */}
            <div style={{ padding: "22px 24px", borderRadius: 20, background: "#fff", border: "2px solid #d1fae5", display: "flex", flexDirection: "column", gap: 16, animation: "fadeUp 0.5s ease 0.1s both", boxShadow: "0 4px 16px rgba(5,150,105,0.07)" }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: "#374151", letterSpacing: 0.5, ...B }}>📝 Message Details</div>
              {inp("Alert Title *", "title", "text", "e.g. Heavy Rain Warning — Class Cancelled")}
              <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                <label style={{ fontSize: 11, fontWeight: 700, color: "#374151", letterSpacing: 0.5, ...B }}>Message *</label>
                <textarea value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} rows={4}
                  placeholder="Describe the weather condition and what Users should do…"
                  style={{ padding: "10px 13px", borderRadius: 10, border: "2px solid #d1fae5", fontSize: 13, color: "#1c1917", resize: "vertical", outline: "none", ...B }}
                  onFocus={e => e.target.style.borderColor = "#059669"}
                  onBlur={e  => e.target.style.borderColor = "#d1fae5"}
                />
              </div>
            </div>
            {/* Weather-specific fields */}
            {form.isWeather && (
              <div style={{ padding: "22px 24px", borderRadius: 20, background: "#fff", border: "2px solid #d1fae5", display: "flex", flexDirection: "column", gap: 16, animation: "fadeUp 0.4s ease both", boxShadow: "0 4px 16px rgba(5,150,105,0.07)" }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: "#374151", letterSpacing: 0.5, ...B }}>🌡️ Weather Details</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                  {[
                    { label: "Alert Type", key: "alertType", opts: ALERT_TYPES },
                    { label: "Severity",   key: "severity",  opts: SEVERITIES  },
                  ].map(s => (
                    <div key={s.key} style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                      <label style={{ fontSize: 11, fontWeight: 700, color: "#374151", letterSpacing: 0.5, ...B }}>{s.label}</label>
                      <select value={form[s.key]} onChange={e => setForm(f => ({ ...f, [s.key]: e.target.value }))}
                        style={{ padding: "10px 13px", borderRadius: 10, border: "2px solid #d1fae5", fontSize: 13, color: "#1c1917", background: "#fff", outline: "none", ...B }}
                        onFocus={e => e.target.style.borderColor = "#059669"}
                        onBlur={e  => e.target.style.borderColor = "#d1fae5"}
                      >
                        {s.opts.map(o => <option key={o} value={o}>{o.replace(/_/g, " ")}</option>)}
                      </select>
                    </div>
                  ))}
                  {inp("Temperature (°C)", "temperature", "number", "e.g. 38")}
                  {inp("Rainfall (mm)",    "rainfallMm",  "number", "e.g. 42.5")}
                  {inp("Humidity (%)",     "humidity",    "number", "e.g. 85")}
                  {inp("Wind Speed (km/h)","windSpeed",   "number", "e.g. 35")}
                </div>
              </div>
            )}

            {/* Send button */}
            <button onClick={handleSend} disabled={sending} style={{
              padding: "14px", borderRadius: 14, border: "none",
              background: sending ? "#6ee7b7" : "linear-gradient(135deg,#059669,#047857)",
              color: "#fff", fontSize: 15, fontWeight: 700,
              cursor: sending ? "not-allowed" : "pointer",
              boxShadow: sending ? "none" : "0 8px 24px rgba(5,150,105,0.28)",
              transition: "all 0.2s", ...B,
            }}>
              {sending ? "Sending…" : `📤 Send Alert to ${district} Users`}
            </button>
          </div>

          {/* ── RIGHT: PREVIEW + LAST SENT ── */}
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>

            {/* Live Preview */}
            <div style={{ padding: "22px", borderRadius: 20, background: "#fff", border: "2px solid #d1fae5", animation: "fadeUp 0.5s ease 0.15s both", boxShadow: "0 4px 16px rgba(5,150,105,0.07)" }}>
              <div style={{ fontSize: 10, letterSpacing: 2.5, color: "#059669", fontWeight: 700, marginBottom: 16, ...B }}>LIVE PREVIEW</div>
              <div style={{ padding: "18px", borderRadius: 16, background: form.isWeather ? sv.bg : "#f0fdf4", border: `2px solid ${form.isWeather ? sv.border : "#6ee7b7"}` }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
                  <div style={{ width: 42, height: 42, borderRadius: 13, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}>
                    {form.isWeather ? ai.icon : "📢"}
                  </div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: "#1c1917", ...B }}>{form.title || "Alert title…"}</div>
                    <div style={{ fontSize: 11, color: form.isWeather ? sv.color : "#059669", fontWeight: 700, ...B }}>
                      {form.isWeather ? `${form.alertType.replace(/_/g, " ")} · ${form.severity}` : "General Report"}
                    </div>
                  </div>
                </div>
                <p style={{ fontSize: 13, color: "#57534e", lineHeight: 1.7, marginBottom: 12, ...B }}>{form.message || "Your message will appear here…"}</p>
                {form.isWeather && (form.temperature || form.rainfallMm || form.humidity || form.windSpeed) && (
                  <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                    {form.temperature && <span style={{ fontSize: 11, fontWeight: 700, color: sv.color, ...B }}>🌡️ {form.temperature}°C</span>}
                    {form.rainfallMm  && <span style={{ fontSize: 11, fontWeight: 700, color: sv.color, ...B }}>🌧️ {form.rainfallMm}mm</span>}
                    {form.humidity    && <span style={{ fontSize: 11, fontWeight: 700, color: sv.color, ...B }}>💧 {form.humidity}%</span>}
                    {form.windSpeed   && <span style={{ fontSize: 11, fontWeight: 700, color: sv.color, ...B }}>💨 {form.windSpeed}km/h</span>}
                  </div>
                )}
                <div style={{ marginTop: 12, fontSize: 11, color: "#a8a29e", ...B }}>📍 {district} · {new Date().toLocaleTimeString("en-IN")}</div>
              </div>
            </div>

            {/* Alert info */}
            {form.isWeather && (
              <div style={{ padding: "20px 22px", borderRadius: 18, background: sv.bg, border: `2px solid ${sv.border}`, animation: "fadeUp 0.4s ease both" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
                  <span style={{ fontSize: 28 }}>{ai.icon}</span>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: sv.color, ...B }}>{form.alertType.replace(/_/g, " ")}</div>
                    <span style={{ padding: "2px 9px", borderRadius: 20, background: "rgba(255,255,255,0.60)", color: sv.color, fontSize: 10, fontWeight: 700, display: "inline-block", marginTop: 3, ...B }}>{sv.label}</span>
                  </div>
                </div>
                <p style={{ fontSize: 12, color: "#57534e", lineHeight: 1.65, ...B }}>{ai.desc}</p>
              </div>
            )}

            {/* Recipients */}
            <div style={{ padding: "18px 20px", borderRadius: 18, background: "#f0fdf4", border: "2px solid #6ee7b7" }}>
              <div style={{ fontSize: 10, letterSpacing: 2, color: "#059669", fontWeight: 700, marginBottom: 10, ...B }}>📣 WHO RECEIVES THIS</div>
              <div style={{ fontSize: 13, color: "#374151", lineHeight: 1.8, ...B }}>
                All registered users in <strong style={{ color: "#059669" }}>📍 {district}</strong> will receive a notification.{" "}
                {form.isWeather && "Super Admin will also be alerted."}
              </div>
            </div>

            {/* Last sent */}
            {lastSent && (
              <div style={{ padding: "18px 20px", borderRadius: 18, background: "#ecfdf5", border: "2px solid #6ee7b7", animation: "fadeUp 0.4s ease both" }}>
                <div style={{ fontSize: 10, letterSpacing: 2, color: "#059669", fontWeight: 700, marginBottom: 10, ...B }}>✅ LAST SENT</div>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#1c1917", marginBottom: 4, ...B }}>{lastSent.title}</div>
                <div style={{ fontSize: 12, color: "#78716c", marginBottom: 6, ...B }}>{lastSent.message}</div>
                <div style={{ fontSize: 11, color: "#a8a29e", ...B }}>Sent at {lastSent.sentAt?.toLocaleTimeString("en-IN")} to {lastSent.district}</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default WeatherReport;