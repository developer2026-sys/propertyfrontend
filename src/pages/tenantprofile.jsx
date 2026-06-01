import { useState, useEffect } from "react";
import TenantLayout from "./tenantlayout";
import { useToast, ToastContainer } from "../components/Toast";
import { BASE_URL } from "../baseurl";

export default function TenantProfile() {
    const { toasts, toast, removeToast } = useToast();

    const [profile,   setProfile]   = useState(null);   // user doc
    const [tenant,    setTenant]    = useState(null);    // tenant doc (property + unit)
    const [loading,   setLoading]   = useState(true);
    const [saving,    setSaving]    = useState(false);
    const [openCount, setOpenCount] = useState(0);
  
    // controlled field values
    const [phone,    setPhone]    = useState("");
    const [email,    setEmail]    = useState("");
    const [contact,  setContact]  = useState("");
  
    // ── Load profile on mount ────────────────────────────────────────
    useEffect(() => {
      const load = async () => {
        try {
          setLoading(true);
          const token = localStorage.getItem("token");
          const stored = JSON.parse(localStorage.getItem("user") || "{}");
          const userId   = stored._id        || "";
          const profile = JSON.parse(localStorage.getItem("profile"));
       
          const tenantId = profile._id  || stored.profile?._id || "";
  
          // fetch user + tenant profile in parallel
          const [userRes, tenantRes] = await Promise.all([
            fetch(`${BASE_URL}/users/${userId}`,   { headers: { Authorization: `Bearer ${token}` } }),
            fetch(`${BASE_URL}/tenants/${tenantId}`, { headers: { Authorization: `Bearer ${token}` } }),
          ]);
  
          if (!userRes.ok)   throw new Error("Failed to load user profile");
          if (!tenantRes.ok) throw new Error("Failed to load tenant details");
  
          const userData   = await userRes.json();
          const tenantData = await tenantRes.json();
  
          setProfile(userData);
          setTenant(tenantData);
          setEmail(userData.email      || "");
          setPhone(userData.phone      || "");
          setContact(userData.preferred_contact_method || "email");
  
          // open ticket count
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
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ email, phone }),
        });
  
        if (!res.ok) throw new Error("Failed to save changes");
  
        const updated = await res.json();
        // keep localStorage in sync
        localStorage.setItem("user", JSON.stringify({ ...stored, email: updated.email, phone: updated.phone }));
        toast("Profile updated successfully", "success");
      } catch (err) {
        toast(err.message || "Could not save changes", "error");
      } finally {
        setSaving(false);
      }
    };
  
    // ── Helpers ──────────────────────────────────────────────────────
    const initials = profile?.name
      ? profile.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()
      : "—";
  
    const propertyName = tenant?.property_id?.property_name || "—";
    const unitNumber   = tenant?.unit_id?.unit_number        || "—";
  

  return (
    <TenantLayout openCount={openCount}>
    <div className="animate-fade-up">
      <div style={{ marginBottom: 22 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: "#f1f5f9", margin: 0 }}>My Profile</h1>
        <p style={{ fontSize: 13, color: "#475569", marginTop: 4 }}>Your account and contact information</p>
      </div>

      <div style={{
        background: "rgba(19,29,46,0.85)", border: "1px solid rgba(201,168,92,0.15)",
        borderRadius: 18, overflow: "hidden", backdropFilter: "blur(20px)", width: "100%"
      }}>

        {/* Avatar header */}
        <div style={{ padding: "24px 20px", borderBottom: "1px solid rgba(255,255,255,0.06)", display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{
            width: 56, height: 56, borderRadius: "50%", flexShrink: 0,
            background: "linear-gradient(135deg, #C9A85C, #8a7740)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 18, fontWeight: 700, color: "#fff",
            boxShadow: "0 0 24px rgba(201,168,92,0.4)"
          }}>
            {loading ? "…" : initials}
          </div>
          <div>
            <div style={{ fontSize: 17, fontWeight: 600, color: "#f1f5f9" }}>
              {loading ? "Loading…" : profile?.name || "—"}
            </div>
            <div style={{ fontSize: 12, color: "#475569", marginTop: 2 }}>
              Unit {unitNumber} · {propertyName}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 5 }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#34d399", display: "inline-block" }} />
              <span style={{ fontSize: 11, color: "#34d399", textTransform: "capitalize" }}>
                {tenant?.lease_status || "Active"} Tenant
              </span>
            </div>
          </div>
        </div>

        {/* Fields */}
        <div style={{ padding: "20px 20px 24px" }}>
          {[
            { label: "Email",             value: email,   onChange: setEmail,   type: "email" },
            { label: "Phone",             value: phone,   onChange: setPhone,   type: "tel"   },
            { label: "Preferred Contact", value: contact, onChange: setContact, type: "text", readOnly: true },
          ].map((f, i) => (
            <div key={i} style={{ marginBottom: 16 }}>
              <label style={{ display: "block", fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 6 }}>
                {f.label}
              </label>
              <input
                type={f.type}
                value={f.value}
                readOnly={f.readOnly}
                onChange={e => f.onChange(e.target.value)}
                disabled={loading}
                style={{
                  width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: 12, padding: "10px 14px", fontSize: 13, color: "#e2e8f0",
                  outline: "none", fontFamily: "Outfit, sans-serif", transition: "border-color .2s",
                  boxSizing: "border-box", opacity: f.readOnly ? 0.5 : 1,
                  cursor: f.readOnly ? "not-allowed" : "text",
                }}
                onFocus={e  => { if (!f.readOnly) e.target.style.borderColor = "rgba(201,168,92,0.5)"; }}
                onBlur={e   => e.target.style.borderColor = "rgba(255,255,255,0.08)"}
              />
            </div>
          ))}

          <button
            onClick={handleSave}
            disabled={saving || loading}
            className="gold-glow"
            style={{
              width: "100%", padding: "11px 0", borderRadius: 12, marginTop: 4,
              background: "linear-gradient(135deg, #C9A85C, #b8964a)", color: "#fff",
              fontSize: 13, fontWeight: 600, border: "none",
              cursor: saving || loading ? "not-allowed" : "pointer",
              opacity: saving || loading ? 0.7 : 1,
            }}
          >
            {saving ? "Saving…" : "Save Changes"}
          </button>
        </div>
      </div>
    </div>

    <ToastContainer toasts={toasts} removeToast={removeToast} />
  </TenantLayout>
  );
}