import { useState, useEffect } from "react";
import ContractorLayout, { GOLD } from "./Contractorlayout";
import { useToast, ToastContainer } from "../components/Toast";
import { BASE_URL } from "../baseurl";

export default function ContractorProfile() {
  const { toasts, toast, removeToast } = useToast();

  const [profile,  setProfile]  = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [saving,   setSaving]   = useState(false);

  // controlled fields
  const [phone,       setPhone]       = useState("");
  const [email,       setEmail]       = useState("");
  const [serviceArea, setServiceArea] = useState("");

  useEffect(() => {
    const load = async () => {
      
      try {
        setLoading(true);
        const token        = localStorage.getItem("token");
       console.log(token)
        const stored       = JSON.parse(localStorage.getItem("user") || "{}");
      console.log(stored)
      const profile = JSON.parse(localStorage.getItem("profile"));
       
        const contractorId = profile._id || stored.profile?._id || stored._id || "";
       console.log(contractorId)
        const res = await fetch(`${BASE_URL}/contractors/${contractorId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
       console.log(res)
        if (!res.ok) throw new Error("Failed to load profile");

        const data = await res.json();
        console.log("DATA")
        console.log(data)
        setProfile(data);
        setPhone(data.phone        || "");
        setEmail(data.email        || "");
        setServiceArea(data.service_area || "");
      } catch (err) {
        console.log(err.message)
        toast(err.message || "Could not load profile", "error");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSave = async () => {
    try {
      setSaving(true);
      const token        = localStorage.getItem("token");
      const stored       = JSON.parse(localStorage.getItem("user") || "{}");
      const profile = JSON.parse(localStorage.getItem("profile"));
       
      const contractorId = profile._id || stored.profile?._id || stored._id || "";
      const res = await fetch(`${BASE_URL}/contractors/${contractorId}`, {
        method:  "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body:    JSON.stringify({ phone, email, service_area: serviceArea }),
      });
      if (!res.ok) throw new Error("Failed to save changes");

      toast("Profile updated successfully", "success");
    } catch (err) {
      toast(err.message || "Could not save", "error");
    } finally {
      setSaving(false);
    }
  };

  const initials = profile?.contact_name
    ? profile.contact_name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()
    : "C";

  return (
    <ContractorLayout profile={profile}>
     <div className="animate-fade-up" style={{ width: "100%" }}>
        <div style={{ marginBottom: 22 }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: "#f1f5f9", margin: 0 }}>My Profile</h1>
          <p style={{ fontSize: 13, color: "#475569", marginTop: 4 }}>Your account and contact information</p>
        </div>

        <div style={{ background: "rgba(19,29,46,0.85)", border: "1px solid rgba(201,168,92,0.15)", borderRadius: 18, overflow: "hidden", backdropFilter: "blur(20px)", maxWidth: 540 }}>

          {/* Avatar header */}
          <div style={{ padding: "24px 20px", borderBottom: "1px solid rgba(255,255,255,0.06)", display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ width: 56, height: 56, borderRadius: "50%", flexShrink: 0, background: "linear-gradient(135deg, #C9A85C, #8a7740)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, fontWeight: 700, color: "#fff", boxShadow: "0 0 24px rgba(201,168,92,0.4)" }}>
              {loading ? "…" : initials}
            </div>
            <div>
              <div style={{ fontSize: 17, fontWeight: 600, color: "#f1f5f9" }}>{loading ? "Loading…" : profile?.company_name || "—"}</div>
              <div style={{ fontSize: 12, color: "#475569", marginTop: 2, textTransform: "capitalize" }}>{profile?.trade_type || "—"}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 5 }}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: profile?.status === "active" ? "#34d399" : "#64748b", display: "inline-block" }} />
                <span style={{ fontSize: 11, color: profile?.status === "active" ? "#34d399" : "#64748b", textTransform: "capitalize" }}>
                  {profile?.status || "active"}
                </span>
              </div>
            </div>
          </div>

          {/* Read-only info */}
          <div style={{ padding: "16px 20px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
            <div style={{ fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 10 }}>Contact Person</div>
            <div style={{ fontSize: 13, color: "#94a3b8" }}>{loading ? "—" : profile?.contact_name || "—"}</div>
          </div>

          {/* Editable fields */}
          <div style={{ padding: "20px 20px 24px" }}>
            {[
              { label: "Email",        value: email,       onChange: setEmail,       type: "email" },
              { label: "Phone",        value: phone,       onChange: setPhone,       type: "tel"   },
              { label: "Service Area", value: serviceArea, onChange: setServiceArea, type: "text"  },
            ].map((f, i) => (
              <div key={i} style={{ marginBottom: 16 }}>
                <label style={{ display: "block", fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 6 }}>{f.label}</label>
                <input
                  type={f.type}
                  value={f.value}
                  onChange={e => f.onChange(e.target.value)}
                  disabled={loading}
                  style={{ width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, padding: "10px 14px", fontSize: 13, color: "#e2e8f0", outline: "none", fontFamily: "Outfit, sans-serif", transition: "border-color .2s", boxSizing: "border-box" }}
                  onFocus={e => e.target.style.borderColor = "rgba(201,168,92,0.5)"}
                  onBlur={e  => e.target.style.borderColor = "rgba(255,255,255,0.08)"}
                />
              </div>
            ))}

            <button onClick={handleSave} disabled={saving || loading} className="gold-glow" style={{ width: "100%", padding: "11px 0", borderRadius: 12, marginTop: 4, background: "linear-gradient(135deg, #C9A85C, #b8964a)", color: "#fff", fontSize: 13, fontWeight: 600, border: "none", cursor: saving || loading ? "not-allowed" : "pointer", opacity: saving || loading ? 0.7 : 1 }}>
              {saving ? "Saving…" : "Save Changes"}
            </button>
          </div>
        </div>
      </div>

      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </ContractorLayout>
  );
}