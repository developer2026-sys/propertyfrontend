import { useState, useEffect } from "react";
import TenantLayout from "./tenantlayout";
import { useToast, ToastContainer } from "../components/Toast";
import { BASE_URL } from "../baseurl";

export default function TenantProfile() {
  const { toasts, toast, removeToast } = useToast();

  const [profile,   setProfile]   = useState(null);
  const [tenant,    setTenant]    = useState(null);
  const [loading,   setLoading]   = useState(true);
  const [saving,    setSaving]    = useState(false);
  const [openCount, setOpenCount] = useState(0);

  const [phone,   setPhone]   = useState("");
  const [email,   setEmail]   = useState("");
  const [contact, setContact] = useState("");

  // ── Load profile ─────────────────────────────────────────────────
  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const token    = localStorage.getItem("token");
        const stored   = JSON.parse(localStorage.getItem("user") || "{}");
        const userId   = stored._id || "";
        const prof     = JSON.parse(localStorage.getItem("profile"));
        const tenantId = prof._id || stored.profile?._id || "";

        const [userRes, tenantRes] = await Promise.all([
          fetch(`${BASE_URL}/users/${userId}`,     { headers: { Authorization: `Bearer ${token}` } }),
          fetch(`${BASE_URL}/tenants/${tenantId}`, { headers: { Authorization: `Bearer ${token}` } }),
        ]);

        if (!userRes.ok)   throw new Error("Failed to load user profile");
        if (!tenantRes.ok) throw new Error("Failed to load tenant details");

        const userData   = await userRes.json();
        const tenantData = await tenantRes.json();

        setProfile(userData);
        setTenant(tenantData);
        setEmail(userData.email || "");
        setPhone(userData.phone || "");
        setContact(userData.preferred_contact_method || "email");

        const ticketRes = await fetch(`${BASE_URL}/tickets/tenant/${tenantId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (ticketRes.ok) {
          const tickets = await ticketRes.json();
          setOpenCount(tickets.filter(t => !["completed","closed"].includes(t.status)).length);
        }
      } catch (err) {
        toast(err.message || "Could not load profile", "error");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  // ── Save changes ─────────────────────────────────────────────────
  const handleSave = async () => {
    try {
      setSaving(true);
      const token  = localStorage.getItem("token");
      const stored = JSON.parse(localStorage.getItem("user") || "{}");
      const userId = stored._id || "";

      const res = await fetch(`${BASE_URL}/users/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ email, phone }),
      });

      if (!res.ok) throw new Error("Failed to save changes");
      const updated = await res.json();
      localStorage.setItem("user", JSON.stringify({ ...stored, email: updated.email, phone: updated.phone }));
      toast("Profile updated successfully", "success");
    } catch (err) {
      toast(err.message || "Could not save changes", "error");
    } finally {
      setSaving(false);
    }
  };

  // ── Helpers ──────────────────────────────────────────────────────
  const initials     = profile?.name
    ? profile.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()
    : "—";
  const propertyName = tenant?.property_id?.property_name || "—";
  const unitNumber   = tenant?.unit_id?.unit_number        || "—";

  const fields = [
    { label: "Email",             value: email,   onChange: setEmail,   type: "email" },
    { label: "Phone",             value: phone,   onChange: setPhone,   type: "tel"   },
    { label: "Preferred Contact", value: contact, onChange: setContact, type: "text", readOnly: true },
  ];

  return (
    <TenantLayout openCount={openCount}>
      <div className="animate-fade-up">

        {/* Page header */}
        <div style={{ marginBottom: 22 }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: "#1a2236", margin: 0 }}>My Profile</h1>
          <p style={{ fontSize: 13, color: "#94a3b8", marginTop: 4 }}>Your account and contact information</p>
        </div>

        <div style={{ maxWidth: 480 }}>
          <div style={{
            background: "#fff",
            border: "1.5px solid #e2e8f0",
            borderRadius: 18,
            overflow: "hidden",
            boxShadow: "0 4px 24px rgba(26,58,107,0.07)",
          }}>

            {/* Avatar header — navy gradient strip */}
            <div style={{
              padding: "24px 20px",
              background: "linear-gradient(135deg, #1a3a6b, #2d5a9e)",
              display: "flex", alignItems: "center", gap: 16,
            }}>
              <div style={{
                width: 56, height: 56, borderRadius: "50%", flexShrink: 0,
                background: "rgba(255,255,255,0.2)",
                border: "2px solid rgba(255,255,255,0.3)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 18, fontWeight: 700, color: "#fff",
              }}>
                {loading ? "…" : initials}
              </div>
              <div>
                <div style={{ fontSize: 17, fontWeight: 600, color: "#fff" }}>
                  {loading ? "Loading…" : profile?.name || "—"}
                </div>
                <div style={{ fontSize: 12, color: "rgba(255,255,255,0.6)", marginTop: 2 }}>
                  Unit {unitNumber} · {propertyName}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 6 }}>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#34d399", display: "inline-block" }} />
                  <span style={{ fontSize: 11, color: "#a7f3d0", textTransform: "capitalize" }}>
                    {tenant?.lease_status || "Active"} Tenant
                  </span>
                </div>
              </div>
            </div>

            {/* Info strip */}
            <div style={{ display: "flex", borderBottom: "1.5px solid #f1f5f9" }}>
              {[
                { label: "Property", value: loading ? "—" : propertyName },
                { label: "Unit",     value: loading ? "—" : unitNumber   },
                { label: "Status",   value: loading ? "—" : (tenant?.lease_status || "Active") },
              ].map((item, i, arr) => (
                <div key={i} style={{
                  flex: 1, padding: "12px 16px", textAlign: "center",
                  borderRight: i < arr.length - 1 ? "1.5px solid #f1f5f9" : "none",
                  background: "#fafbfc",
                }}>
                  <div style={{ fontSize: 10, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>{item.label}</div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "#1a2236", textTransform: "capitalize" }}>{item.value}</div>
                </div>
              ))}
            </div>

            {/* Form fields */}
            <div style={{ padding: "20px 20px 24px" }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 16 }}>
                Contact Information
              </div>

              {fields.map((f, i) => (
                <div key={i} style={{ marginBottom: 16 }}>
                  <label style={{
                    display: "block", fontSize: 10, fontWeight: 500,
                    color: "#475569", textTransform: "uppercase",
                    letterSpacing: "0.07em", marginBottom: 6,
                  }}>
                    {f.label}
                  </label>
                  <input
                    type={f.type}
                    value={f.value}
                    readOnly={f.readOnly}
                    onChange={e => f.onChange(e.target.value)}
                    disabled={loading}
                    style={{
                      width: "100%",
                      background: f.readOnly ? "#f1f5f9" : "#f8f9fb",
                      border: "1.5px solid #e2e8f0",
                      borderRadius: 10,
                      padding: "10px 14px",
                      fontSize: 13,
                      color: f.readOnly ? "#94a3b8" : "#1a2236",
                      outline: "none",
                      fontFamily: "Outfit, sans-serif",
                      transition: "border-color .2s, box-shadow .2s",
                      boxSizing: "border-box",
                      cursor: f.readOnly ? "not-allowed" : "text",
                    }}
                    onFocus={e => {
                      if (!f.readOnly) {
                        e.target.style.borderColor = "#4a90d9";
                        e.target.style.boxShadow = "0 0 0 3px rgba(74,144,217,0.12)";
                        e.target.style.background = "#fff";
                      }
                    }}
                    onBlur={e => {
                      e.target.style.borderColor = "#e2e8f0";
                      e.target.style.boxShadow = "none";
                      if (!f.readOnly) e.target.style.background = "#f8f9fb";
                    }}
                  />
                  {f.readOnly && (
                    <p style={{ fontSize: 11, color: "#94a3b8", marginTop: 4 }}>Contact your property manager to update this field.</p>
                  )}
                </div>
              ))}

              <button
                onClick={handleSave}
                disabled={saving || loading}
                style={{
                  width: "100%",
                  padding: "11px 0",
                  borderRadius: 10,
                  marginTop: 4,
                  background: saving || loading ? "#e2e8f0" : "linear-gradient(135deg, #1a3a6b, #2d5a9e)",
                  color: saving || loading ? "#94a3b8" : "#fff",
                  fontSize: 13,
                  fontWeight: 600,
                  border: "none",
                  cursor: saving || loading ? "not-allowed" : "pointer",
                  boxShadow: saving || loading ? "none" : "0 4px 14px rgba(26,58,107,0.2)",
                  transition: "background .2s, box-shadow .2s",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                }}
                onMouseEnter={e => { if (!saving && !loading) e.currentTarget.style.background = "linear-gradient(135deg,#22497f,#3567b5)"; }}
                onMouseLeave={e => { if (!saving && !loading) e.currentTarget.style.background = "linear-gradient(135deg,#1a3a6b,#2d5a9e)"; }}
              >
                {saving ? (
                  <>
                    <svg style={{ animation: "spin .8s linear infinite" }} width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
                      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                    </svg>
                    Saving…
                  </>
                ) : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      </div>

      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </TenantLayout>
  );
}