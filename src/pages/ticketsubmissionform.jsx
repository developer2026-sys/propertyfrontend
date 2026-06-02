import { useState, useRef } from "react";

// ── CSS ──────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Playfair+Display:wght@600;700&display=swap');
  *, *::before, *::after { font-family: 'Outfit', sans-serif; box-sizing: border-box; }
  .font-display { font-family: 'Playfair Display', serif; }
  @keyframes fadeUp    { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
  @keyframes pulse-ring { 0%{transform:scale(0.95);opacity:.5} 50%{transform:scale(1.05);opacity:.15} 100%{transform:scale(0.95);opacity:.5} }
  @keyframes checkPop  { 0%{transform:scale(0);opacity:0} 70%{transform:scale(1.15)} 100%{transform:scale(1);opacity:1} }
  @keyframes spin      { to{transform:rotate(360deg)} }
  .animate-fade-up  { animation: fadeUp .5s ease forwards; }
  .pulse-ring       { animation: pulse-ring 2.5s ease-in-out infinite; }
  .check-pop        { animation: checkPop .5s cubic-bezier(.34,1.56,.64,1) forwards; }

  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: rgba(74,144,217,0.2); border-radius: 2px; }

  .light-input {
    width: 100%; background: #f8f9fb; border: 1.5px solid #e2e8f0;
    border-radius: 10px; padding: 10px 14px; font-size: 13px; color: #1a2236;
    outline: none; font-family: 'Outfit', sans-serif;
    transition: border-color .2s, box-shadow .2s, background .2s;
    box-sizing: border-box;
  }
  .light-input:focus {
    border-color: #4a90d9 !important;
    box-shadow: 0 0 0 3px rgba(74,144,217,0.12) !important;
    background: #fff !important;
  }
  .light-input::placeholder { color: #94a3b8; }

  .issue-btn:hover {
    border-color: rgba(74,144,217,0.3) !important;
    color: #1a3a6b !important;
    background: rgba(74,144,217,0.06) !important;
  }
  .upload-zone:hover {
    border-color: rgba(74,144,217,0.4) !important;
    background: rgba(74,144,217,0.04) !important;
  }

  select option { background: #fff; color: #1a2236; }
`;

const BLUE = "#4a90d9";
const NAVY = "#1a3a6b";

// ── Icons ──────────────────────────────────────────────────────────
const Ico = ({ d, size = 16, sw = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
    {Array.isArray(d) ? d.map((p, i) => <path key={i} d={p} />) : <path d={d} />}
  </svg>
);
const HomeIcon     = () => <Ico size={15} d={["M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z","M9 22V12h6v10"]} />;
const UserIcon     = () => <Ico size={15} d={["M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2","M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"]} />;
const AlertIcon    = () => <Ico size={15} d={["M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z","M12 9v4","M12 17h.01"]} />;
const CameraIcon   = () => <Ico size={20} d={["M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 0 2-2l2-2h10l2 2h2a2 2 0 0 1 2 2z","M12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"]} />;
const ChevronRight = () => <Ico size={14} d="M9 18l6-6-6-6" />;
const ChevronLeft  = () => <Ico size={14} d="M15 18l-6-6 6-6" />;
const XIcon        = () => <Ico size={11} d="M18 6L6 18M6 6l12 12" />;
const PhoneIcon    = () => <Ico size={15} d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.56 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />;
const MailIcon     = () => <Ico size={15} d={["M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z","M22 6l-10 7L2 6"]} />;

// ── Data ──────────────────────────────────────────────────────────
const PROPERTIES = ["Maple Heights","Cedar Point","Elm Grove","Riverside Apartments","Oak Terrace"];
const UNITS = { "Maple Heights":["101","202","303","404","501","1128"],"Cedar Point":["1A","2B","3C","301","302"],"Elm Grove":["109","110","201","205"],"Riverside Apartments":["14","15","20","21"],"Oak Terrace":["A1","A2","B1","B2"] };
const ISSUE_TYPES = [
  { label:"Water Leak",       icon:"💧", accent:"#0891b2"  },
  { label:"Ceiling / Roof",   icon:"🏠", accent:NAVY       },
  { label:"Electrical Issue", icon:"⚡", accent:"#ca8a04"  },
  { label:"HVAC / AC / Heat", icon:"❄️", accent:"#0891b2"  },
  { label:"Lock / Key Issue", icon:"🔑", accent:"#7c3aed"  },
  { label:"Pest / Rodents",   icon:"🐀", accent:"#dc2626"  },
  { label:"Plumbing / Drain", icon:"🔧", accent:"#059669"  },
  { label:"General Repair",   icon:"🛠️", accent:"#64748b"  },
  { label:"Appliance",        icon:"🍳", accent:"#ea580c"  },
  { label:"Other",            icon:"📋", accent:"#64748b"  },
];
const URGENCY = [
  { level:"Emergency", desc:"Active danger, flooding, no heat, hazard",      dot:"#dc2626", response:"~15 min",   accent:"rgba(239,68,68,0.07)",   border:"rgba(239,68,68,0.2)",   text:"#dc2626" },
  { level:"High",      desc:"Major issue affecting daily living",             dot:"#d97706", response:"~2 hrs",    accent:"rgba(245,158,11,0.07)",  border:"rgba(245,158,11,0.2)",  text:"#d97706" },
  { level:"Normal",    desc:"Minor repair, cosmetic, general maintenance",    dot:"#059669", response:"24–48 hrs", accent:"rgba(16,185,129,0.07)",  border:"rgba(16,185,129,0.2)",  text:"#059669" },
];
const STEPS = ["Contact Info","Property","Issue","Details","Review"];

// ── BgDecor ───────────────────────────────────────────────────────
function BgDecor() {
  return (
    <div style={{ position:"fixed", inset:0, overflow:"hidden", pointerEvents:"none", zIndex:0 }}>
      <div style={{
        position:"absolute", top:0, left:"50%", transform:"translateX(-50%)",
        width:600, height:400, borderRadius:"50%",
        background:"radial-gradient(ellipse, rgba(74,144,217,0.07), transparent 70%)",
        filter:"blur(40px)",
      }} />
    </div>
  );
}

// ── Logo Mark ─────────────────────────────────────────────────────
function LogoMark() {
  return (
    <div style={{ position:"relative", width:40, height:40 }}>
      <div style={{ position:"absolute", inset:0, borderRadius:11, background:"rgba(26,58,107,0.15)", animation:"pulse-ring 2.5s ease-in-out infinite" }} />
      <div style={{ position:"relative", width:40, height:40, borderRadius:11, display:"flex", alignItems:"center", justifyContent:"center", background:"linear-gradient(135deg, #1a3a6b, #2d5a9e)", boxShadow:"0 6px 20px rgba(26,58,107,0.25)" }}>
        <svg width={20} height={20} viewBox="0 0 64 64" fill="none">
          <circle cx="32" cy="32" r="28" stroke="#fff" strokeWidth="2.2" />
          <path d="M26 30v-3a6 6 0 1 1 12 0v3" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="23" y="30" width="18" height="14" rx="2" stroke="#fff" strokeWidth="2.4" />
          <circle cx="32" cy="37" r="1.8" fill="#fff" />
        </svg>
      </div>
    </div>
  );
}

// ── Field helpers ─────────────────────────────────────────────────
function Label({ children, required }) {
  return (
    <label style={{ display:"block", fontSize:10, fontWeight:600, color:"#475569", textTransform:"uppercase", letterSpacing:"0.12em", marginBottom:6 }}>
      {children}{required && <span style={{ color:"#dc2626", marginLeft:2 }}>*</span>}
    </label>
  );
}

function LightInput({ placeholder, value, onChange, type="text", icon }) {
  return (
    <div style={{ position:"relative" }}>
      {icon && <span style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", color:"#94a3b8", pointerEvents:"none" }}>{icon}</span>}
      <input
        type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        className="light-input"
        style={{ paddingLeft: icon ? 38 : 14 }}
      />
    </div>
  );
}

function LightSelect({ value, onChange, options, placeholder }) {
  return (
    <select value={value} onChange={e => onChange(e.target.value)}
      className="light-input"
      style={{
        paddingRight:36, cursor:"pointer", appearance:"none",
        color: value ? "#1a2236" : "#94a3b8",
        backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
        backgroundRepeat:"no-repeat", backgroundPosition:"right 12px center",
      }}>
      <option value="">{placeholder}</option>
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}

function ToggleGroup({ options, value, onChange }) {
  return (
    <div style={{ display:"flex", gap:8 }}>
      {options.map(opt => {
        const active = value === opt;
        return (
          <button key={opt} onClick={() => onChange(opt)} style={{
            flex:1, padding:"9px 8px", borderRadius:10, fontSize:12, fontWeight:500, cursor:"pointer",
            transition:"all .18s", fontFamily:"Outfit, sans-serif",
            background: active ? "rgba(74,144,217,0.08)" : "#f8f9fb",
            border: active ? "1.5px solid rgba(74,144,217,0.3)" : "1.5px solid #e2e8f0",
            color: active ? NAVY : "#64748b",
          }}>{opt}</button>
        );
      })}
    </div>
  );
}

// ── Step 1: Contact ───────────────────────────────────────────────
function StepContact({ data, setData }) {
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
        <div>
          <Label required>First Name</Label>
          <LightInput placeholder="John" value={data.firstName} onChange={v => setData(p=>({...p,firstName:v}))} />
        </div>
        <div>
          <Label required>Last Name</Label>
          <LightInput placeholder="Smith" value={data.lastName} onChange={v => setData(p=>({...p,lastName:v}))} />
        </div>
      </div>
      <div>
        <Label required>Email Address</Label>
        <LightInput type="email" placeholder="john@email.com" value={data.email} onChange={v => setData(p=>({...p,email:v}))} icon={<MailIcon />} />
      </div>
      <div>
        <Label required>Phone Number</Label>
        <LightInput type="tel" placeholder="(555) 000-0000" value={data.phone} onChange={v => setData(p=>({...p,phone:v}))} icon={<PhoneIcon />} />
      </div>
      <div>
        <Label>Preferred Contact Method</Label>
        <ToggleGroup options={["Email","Phone","SMS"]} value={data.contactMethod} onChange={v => setData(p=>({...p,contactMethod:v}))} />
      </div>
    </div>
  );
}

// ── Step 2: Property ──────────────────────────────────────────────
function StepProperty({ data, setData }) {
  const units = data.property ? (UNITS[data.property] || []) : [];
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
      <div>
        <Label required>Property</Label>
        <LightSelect value={data.property} onChange={v => setData(p=>({...p,property:v,unit:""}))} options={PROPERTIES} placeholder="Select your property..." />
      </div>
      <div>
        <Label required>Unit Number</Label>
        <LightSelect value={data.unit} onChange={v => setData(p=>({...p,unit:v}))} options={units} placeholder={data.property ? "Select your unit..." : "Select property first"} />
      </div>
      <div>
        <Label>Permission to Enter</Label>
        <p style={{ fontSize:11, color:"#94a3b8", marginBottom:8 }}>Allow maintenance staff to enter your unit if you are not home?</p>
        <div style={{ display:"flex", gap:8 }}>
          {["Yes – enter if needed","No – contact me first"].map(opt => {
            const active = data.entryPermission === opt;
            return (
              <button key={opt} onClick={() => setData(p=>({...p,entryPermission:opt}))} style={{
                flex:1, padding:"10px 8px", borderRadius:10, fontSize:11, fontWeight:500, cursor:"pointer",
                transition:"all .18s", fontFamily:"Outfit, sans-serif",
                background: active ? "rgba(16,185,129,0.07)" : "#f8f9fb",
                border: active ? "1.5px solid rgba(16,185,129,0.25)" : "1.5px solid #e2e8f0",
                color: active ? "#059669" : "#64748b",
              }}>{opt}</button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ── Step 3: Issue Type ────────────────────────────────────────────
function StepIssue({ data, setData }) {
  return (
    <div>
      <Label required>Select Issue Type</Label>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginTop:8 }}>
        {ISSUE_TYPES.map(it => {
          const active = data.issueType === it.label;
          return (
            <button key={it.label} onClick={() => setData(p=>({...p,issueType:it.label}))}
              className="issue-btn"
              style={{
                display:"flex", alignItems:"center", gap:10, padding:"11px 14px",
                borderRadius:12, cursor:"pointer", textAlign:"left",
                transition:"all .18s", fontFamily:"Outfit, sans-serif",
                background: active ? `${it.accent}12` : "#f8f9fb",
                border: active ? `1.5px solid ${it.accent}40` : "1.5px solid #e2e8f0",
                color: active ? it.accent : "#64748b",
                fontWeight: active ? 600 : 400,
              }}>
              <span style={{ fontSize:17 }}>{it.icon}</span>
              <span style={{ fontSize:12 }}>{it.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ── Step 4: Details ───────────────────────────────────────────────
function StepDetails({ data, setData }) {
  const fileRef = useRef();
  const [previews, setPreviews] = useState(data.previews || []);

  const handleFiles = e => {
    const files = Array.from(e.target.files);
    const newPreviews = files.map(f => ({ name:f.name, url:URL.createObjectURL(f) }));
    const updated = [...previews, ...newPreviews].slice(0,5);
    setPreviews(updated);
    setData(p => ({...p, previews:updated}));
  };
  const removePreview = i => {
    const updated = previews.filter((_,idx) => idx!==i);
    setPreviews(updated);
    setData(p => ({...p, previews:updated}));
  };

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
      {/* Urgency */}
      <div>
        <Label required>Urgency Level</Label>
        <div style={{ display:"flex", flexDirection:"column", gap:8, marginTop:6 }}>
          {URGENCY.map(u => {
            const active = data.urgency === u.level;
            return (
              <button key={u.level} onClick={() => setData(p=>({...p,urgency:u.level}))} style={{
                display:"flex", alignItems:"center", gap:12, padding:"12px 14px",
                borderRadius:12, cursor:"pointer", textAlign:"left",
                transition:"all .18s", fontFamily:"Outfit, sans-serif",
                background: active ? u.accent : "#f8f9fb",
                border: active ? `1.5px solid ${u.border}` : "1.5px solid #e2e8f0",
              }}>
                <span style={{ width:8, height:8, borderRadius:"50%", background:u.dot, flexShrink:0 }} />
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:13, fontWeight:600, color: active ? u.text : "#1a2236" }}>{u.level}</div>
                  <div style={{ fontSize:11, color: active ? u.text : "#94a3b8", marginTop:2, opacity: active ? 0.8 : 1 }}>{u.desc}</div>
                </div>
                <span style={{
                  fontSize:10, fontWeight:600, padding:"3px 9px", borderRadius:99,
                  background: active ? `${u.dot}18` : "#f1f5f9",
                  color: active ? u.text : "#94a3b8",
                  border: active ? `1px solid ${u.dot}30` : "1px solid #e2e8f0",
                }}>{u.response}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Description */}
      <div>
        <Label required>Description</Label>
        <textarea value={data.description} onChange={e => setData(p=>({...p,description:e.target.value}))} rows={4}
          placeholder="Describe the issue in detail. Include when it started, severity, and any relevant context..."
          className="light-input"
          style={{ resize:"none", minHeight:100, lineHeight:1.6 }}
        />
        <div style={{ textAlign:"right", fontSize:10, color:"#94a3b8", marginTop:4 }}>{data.description.length}/500</div>
      </div>

      {/* Photos */}
      <div>
        <Label>Photos / Videos <span style={{ color:"#94a3b8", fontWeight:400, textTransform:"none" }}>(up to 5)</span></Label>
        <div onClick={() => fileRef.current?.click()}
          className="upload-zone"
          style={{
            border:"1.5px dashed rgba(74,144,217,0.25)", borderRadius:12, padding:"20px 16px",
            textAlign:"center", cursor:"pointer", transition:"all .2s", background:"#fafbfc",
          }}>
          <div style={{ color:"#94a3b8", display:"flex", justifyContent:"center", marginBottom:8 }}><CameraIcon /></div>
          <p style={{ fontSize:12, color:"#64748b" }}>Click to upload photos or videos</p>
          <p style={{ fontSize:10, color:"#94a3b8", marginTop:3 }}>JPG, PNG, MP4 up to 10MB each</p>
        </div>
        <input ref={fileRef} type="file" multiple accept="image/*,video/*" style={{ display:"none" }} onChange={handleFiles} />
        {previews.length > 0 && (
          <div style={{ display:"flex", gap:8, marginTop:10, flexWrap:"wrap" }}>
            {previews.map((p,i) => (
              <div key={i} style={{ position:"relative" }}>
                <img src={p.url} alt={p.name} style={{ width:56, height:56, objectFit:"cover", borderRadius:10, border:"1.5px solid #e2e8f0" }} />
                <button onClick={() => removePreview(i)} style={{
                  position:"absolute", top:-4, right:-4, width:16, height:16, borderRadius:"50%",
                  background:"#dc2626", border:"none", cursor:"pointer", display:"flex",
                  alignItems:"center", justifyContent:"center", color:"#fff",
                }}><XIcon /></button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Step 5: Review ────────────────────────────────────────────────
function StepReview({ data }) {
  const issueItem   = ISSUE_TYPES.find(i => i.label === data.issueType);
  const urgencyItem = URGENCY.find(u => u.level === data.urgency);

  const Section = ({ icon, title, rows }) => (
    <div style={{ background:"#fff", border:"1.5px solid #e2e8f0", borderRadius:14, overflow:"hidden", marginBottom:10, boxShadow:"0 1px 4px rgba(26,58,107,0.05)" }}>
      <div style={{ display:"flex", alignItems:"center", gap:8, padding:"10px 16px", borderBottom:"1px solid #f1f5f9", color:"#64748b", background:"#fafbfc" }}>
        {icon}<span style={{ fontSize:11, fontWeight:600 }}>{title}</span>
      </div>
      <div style={{ padding:"4px 16px 8px" }}>
        {rows.map((r,i) => (
          <div key={i} style={{ display:"flex", justifyContent:"space-between", padding:"8px 0", borderBottom: i<rows.length-1 ? "1px solid #f1f5f9" : "none" }}>
            <span style={{ fontSize:10, color:"#94a3b8", textTransform:"uppercase", letterSpacing:"0.1em", fontWeight:600 }}>{r.label}</span>
            <span style={{ fontSize:12, fontWeight:500, color: r.accent || "#1a2236", textAlign:"right", maxWidth:"60%" }}>
              {r.value || <span style={{ color:"#cbd5e1", fontStyle:"italic" }}>Not provided</span>}
            </span>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div>
      <Section icon={<UserIcon />} title="Contact Information" rows={[
        { label:"Name",        value:`${data.firstName} ${data.lastName}` },
        { label:"Email",       value:data.email },
        { label:"Phone",       value:data.phone },
        { label:"Contact via", value:data.contactMethod },
      ]} />
      <Section icon={<HomeIcon />} title="Property Details" rows={[
        { label:"Property",         value:data.property },
        { label:"Unit",             value:data.unit },
        { label:"Entry permission", value:data.entryPermission },
      ]} />
      <Section icon={<AlertIcon />} title="Issue Details" rows={[
        { label:"Issue Type",  value:data.issueType,   accent: issueItem?.accent },
        { label:"Urgency",     value:data.urgency,     accent: urgencyItem?.text },
        { label:"Description", value:data.description },
        ...(data.previews?.length > 0 ? [{ label:"Photos", value:`${data.previews.length} file(s) attached`, accent:BLUE }] : []),
      ]} />
      <p style={{ fontSize:11, color:"#94a3b8", textAlign:"center", lineHeight:1.6, marginTop:12 }}>
        By submitting, you confirm all information is accurate. A ticket ID will be emailed to you.
      </p>
    </div>
  );
}

// ── Confirmed Screen ──────────────────────────────────────────────
function Confirmed({ ticketId }) {
  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", padding:"32px 0", textAlign:"center" }} className="animate-fade-up">
      <div className="check-pop" style={{ marginBottom:20 }}>
        <div style={{ position:"relative", width:72, height:72 }}>
          <div style={{ position:"absolute", inset:0, borderRadius:18, background:"rgba(26,58,107,0.15)", animation:"pulse-ring 2.5s ease-in-out infinite" }} />
          <div style={{ position:"relative", width:72, height:72, borderRadius:18, display:"flex", alignItems:"center", justifyContent:"center", background:"linear-gradient(135deg, #1a3a6b, #2d5a9e)", boxShadow:"0 8px 30px rgba(26,58,107,0.28)" }}>
            <svg width={32} height={32} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
        </div>
      </div>

      <div className="font-display" style={{ fontSize:24, fontWeight:700, color:"#1a2236", marginBottom:4 }}>Request Submitted</div>
      <p style={{ fontSize:13, color:"#64748b", marginBottom:20, lineHeight:1.6, maxWidth:280 }}>
        Your maintenance request has been received and routed to the appropriate team.
      </p>

      {/* Ticket ID chip */}
      <div style={{
        background:"rgba(74,144,217,0.06)", border:"1.5px solid rgba(74,144,217,0.2)",
        borderRadius:14, padding:"14px 32px", marginBottom:20,
      }}>
        <div style={{ fontSize:10, color:BLUE, textTransform:"uppercase", letterSpacing:"0.2em", marginBottom:4, opacity:0.7 }}>Ticket ID</div>
        <div className="font-display" style={{ fontSize:26, fontWeight:700, color:NAVY }}>{ticketId}</div>
      </div>

      {/* Status steps */}
      <div style={{ width:"100%", background:"#fff", border:"1.5px solid #e2e8f0", borderRadius:14, padding:"14px 18px", textAlign:"left", marginBottom:20, boxShadow:"0 2px 8px rgba(26,58,107,0.05)" }}>
        {[
          { icon:"✅", text:"Ticket created and logged" },
          { icon:"📧", text:"Confirmation email sent to your inbox" },
          { icon:"🔧", text:"Contractor will be notified shortly" },
          { icon:"📱", text:"You'll receive updates by SMS/email" },
        ].map((s,i) => (
          <div key={i} style={{ display:"flex", alignItems:"center", gap:10, marginBottom: i<3 ? 10 : 0 }}>
            <span style={{ fontSize:14 }}>{s.icon}</span>
            <span style={{ fontSize:12, color:"#64748b" }}>{s.text}</span>
          </div>
        ))}
      </div>

      <button onClick={() => window.location.reload()} style={{
        padding:"10px 24px", borderRadius:10, background:"#f8f9fb",
        border:"1.5px solid #e2e8f0", fontSize:13, color:"#64748b",
        cursor:"pointer", fontFamily:"Outfit, sans-serif", transition:"all .2s",
      }}
        onMouseEnter={e => { e.currentTarget.style.background="rgba(74,144,217,0.08)"; e.currentTarget.style.borderColor="rgba(74,144,217,0.3)"; e.currentTarget.style.color=NAVY; }}
        onMouseLeave={e => { e.currentTarget.style.background="#f8f9fb"; e.currentTarget.style.borderColor="#e2e8f0"; e.currentTarget.style.color="#64748b"; }}
      >
        Submit another request
      </button>
    </div>
  );
}

// ── Progress bar ──────────────────────────────────────────────────
function ProgressBar({ step, total }) {
  return (
    <div style={{ display:"flex", gap:4, marginBottom:22 }}>
      {Array.from({ length:total }).map((_,i) => (
        <div key={i} style={{
          flex:1, height:3, borderRadius:99, transition:"all .3s",
          background: i < step
            ? "linear-gradient(90deg, #1a3a6b, #4a90d9)"
            : i === step
              ? "rgba(74,144,217,0.35)"
              : "#e2e8f0",
        }} />
      ))}
    </div>
  );
}

// ── Step icons ────────────────────────────────────────────────────
const STEP_ICONS = [
  <svg key="u" width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
  <svg key="h" width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9,22 9,12 15,12 15,22"/></svg>,
  <svg key="t" width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 0 0-2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3a2 2 0 0 0 0-4V7a2 2 0 0 0-2-2H5z"/></svg>,
  <svg key="a" width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>,
  <svg key="r" width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><polyline points="9,11 12,14 22,4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>,
];

// ── Main ──────────────────────────────────────────────────────────
export default function TicketSubmissionForm() {
  const [step,      setStep]      = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [ticketId,  setTicketId]  = useState("");
  const [data,      setData]      = useState({
    firstName:"", lastName:"", email:"", phone:"", contactMethod:"Email",
    property:"", unit:"", entryPermission:"",
    issueType:"", urgency:"", description:"", previews:[],
  });

  const canProceed = () => {
    if (step === 0) return data.firstName && data.lastName && data.email && data.phone;
    if (step === 1) return data.property && data.unit;
    if (step === 2) return data.issueType;
    if (step === 3) return data.urgency && data.description.trim().length > 10;
    return true;
  };

  const handleSubmit = () => {
    const id = `#TK-${Math.floor(2000 + Math.random() * 1000)}`;
    setTicketId(id);
    setSubmitted(true);
  };

  const ok     = canProceed();
  const isLast = step === STEPS.length - 1;

  return (
    <div style={{ minHeight:"100vh", background:"#f8f9fb", display:"flex", alignItems:"flex-start", justifyContent:"center", padding:"32px 16px 48px", fontFamily:"Outfit, sans-serif" }}>
      <style>{CSS}</style>
      <BgDecor />

      <div style={{ width:"100%", maxWidth:520, position:"relative", zIndex:1 }} className="animate-fade-up">

        {/* Header */}
        <div style={{ display:"flex", alignItems:"center", gap:14, marginBottom:28 }}>
          <LogoMark />
          <div>
            <div className="font-display" style={{ fontSize:20, color:"#1a2236", lineHeight:1.2 }}>Total Property Management</div>
            <div style={{ fontSize:9, color:"#94a3b8", textTransform:"uppercase", letterSpacing:"0.25em", marginTop:2 }}>Maintenance Request</div>
          </div>
        </div>

        {/* Card */}
        <div style={{
          background:"#fff",
          border:"1.5px solid #e2e8f0",
          borderRadius:22,
          overflow:"hidden",
          boxShadow:"0 4px 32px rgba(26,58,107,0.08), 0 1px 4px rgba(0,0,0,0.04)",
        }}>

          {/* Step tabs */}
          {!submitted && (
            <div style={{ display:"flex", borderBottom:"1.5px solid #f1f5f9" }}>
              {STEPS.map((s,i) => {
                const done   = i < step;
                const active = i === step;
                return (
                  <button key={s} onClick={() => done && setStep(i)} style={{
                    flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:4,
                    padding:"12px 4px", fontSize:9, textTransform:"uppercase", letterSpacing:"0.1em",
                    fontWeight:600, transition:"all .2s", background: active ? "#fff" : "#fafbfc",
                    fontFamily:"Outfit, sans-serif",
                    borderBottom: active ? `2px solid ${BLUE}` : done ? `2px solid rgba(74,144,217,0.3)` : "2px solid transparent",
                    color: active ? NAVY : done ? "rgba(74,144,217,0.7)" : "#94a3b8",
                    cursor: done ? "pointer" : "default",
                    border: "none", borderBottom: active ? `2px solid ${BLUE}` : done ? `2px solid rgba(74,144,217,0.3)` : "2px solid transparent",
                  }}>
                    <span style={{
                      width:20, height:20, borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center",
                      fontSize:9, fontWeight:700,
                      background: done ? "rgba(74,144,217,0.12)" : active ? "rgba(74,144,217,0.10)" : "#f1f5f9",
                      color: done ? BLUE : active ? NAVY : "#94a3b8",
                    }}>
                      {done ? "✓" : i+1}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          <div style={{ padding:24 }}>
            {submitted ? (
              <Confirmed ticketId={ticketId} />
            ) : (
              <>
                <ProgressBar step={step} total={STEPS.length} />

                {/* Step header */}
                <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:22 }}>
                  <div style={{
                    width:32, height:32, borderRadius:10, display:"flex", alignItems:"center", justifyContent:"center",
                    background:"rgba(74,144,217,0.10)", border:"1px solid rgba(74,144,217,0.2)", color:BLUE, flexShrink:0,
                  }}>
                    {STEP_ICONS[step]}
                  </div>
                  <div>
                    <div style={{ fontSize:15, fontWeight:600, color:"#1a2236" }}>{STEPS[step]}</div>
                    <div style={{ fontSize:11, color:"#94a3b8", marginTop:2 }}>Step {step+1} of {STEPS.length}</div>
                  </div>
                </div>

                {step === 0 && <StepContact  data={data} setData={setData} />}
                {step === 1 && <StepProperty data={data} setData={setData} />}
                {step === 2 && <StepIssue    data={data} setData={setData} />}
                {step === 3 && <StepDetails  data={data} setData={setData} />}
                {step === 4 && <StepReview   data={data} />}

                {/* Nav buttons */}
                <div style={{ display:"flex", gap:10, marginTop:22 }}>
                  {step > 0 && (
                    <button onClick={() => setStep(s=>s-1)} style={{
                      display:"flex", alignItems:"center", gap:6, padding:"10px 16px", borderRadius:10,
                      background:"#f8f9fb", border:"1.5px solid #e2e8f0",
                      fontSize:13, color:"#64748b", cursor:"pointer", fontFamily:"Outfit, sans-serif", transition:"all .2s",
                    }}
                      onMouseEnter={e => { e.currentTarget.style.color="#1a2236"; e.currentTarget.style.borderColor="#cbd5e1"; }}
                      onMouseLeave={e => { e.currentTarget.style.color="#64748b"; e.currentTarget.style.borderColor="#e2e8f0"; }}
                    >
                      <ChevronLeft /> Back
                    </button>
                  )}
                  <button
                    onClick={isLast ? handleSubmit : () => setStep(s=>s+1)}
                    disabled={!ok}
                    style={{
                      flex:1, display:"flex", alignItems:"center", justifyContent:"center", gap:8,
                      padding:"11px 0", borderRadius:10, fontSize:13, fontWeight:600,
                      fontFamily:"Outfit, sans-serif", transition:"all .2s",
                      cursor: ok ? "pointer" : "not-allowed",
                      background: !ok
                        ? "#f1f5f9"
                        : isLast
                          ? "linear-gradient(135deg, #059669, #047857)"
                          : "linear-gradient(135deg, #1a3a6b, #2d5a9e)",
                      border: "none",
                      color: ok ? "#fff" : "#94a3b8",
                      boxShadow: ok
                        ? isLast
                          ? "0 4px 16px rgba(5,150,105,0.25)"
                          : "0 4px 16px rgba(26,58,107,0.22)"
                        : "none",
                      opacity: ok ? 1 : 0.7,
                    }}
                    onMouseEnter={e => { if (ok && !isLast) e.currentTarget.style.background="linear-gradient(135deg,#22497f,#3567b5)"; }}
                    onMouseLeave={e => { if (ok && !isLast) e.currentTarget.style.background="linear-gradient(135deg,#1a3a6b,#2d5a9e)"; }}
                  >
                    {isLast ? (
                      <><svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><polyline points="20,6 9,17 4,12"/></svg> Submit Request</>
                    ) : (
                      <>Continue <ChevronRight /></>
                    )}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        <p style={{ textAlign:"center", fontSize:11, color:"#94a3b8", marginTop:16 }}>
          Already submitted?{" "}
          <span style={{ color:BLUE, cursor:"pointer" }}
            onMouseEnter={e => e.currentTarget.style.textDecoration="underline"}
            onMouseLeave={e => e.currentTarget.style.textDecoration="none"}
          >Track your ticket →</span>
        </p>

        <p style={{ textAlign:"center", fontSize:10, color:"#cbd5e1", marginTop:10 }}>
          © {new Date().getFullYear()} Total Property Management · Partner Portal
        </p>
      </div>
    </div>
  );
}