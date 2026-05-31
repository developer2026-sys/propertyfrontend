import { useState, useRef } from "react";

// ── CSS ──────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Playfair+Display:wght@600;700&display=swap');
  *, *::before, *::after { font-family: 'Outfit', sans-serif; box-sizing: border-box; }
  .font-display { font-family: 'Playfair Display', serif; }
  @keyframes float  { 0%,100%{transform:translateY(0) rotate(0)} 50%{transform:translateY(-18px) rotate(4deg)} }
  @keyframes float2 { 0%,100%{transform:translateY(0) rotate(0)} 50%{transform:translateY(-12px) rotate(-3deg)} }
  @keyframes fadeUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
  @keyframes pulse-ring { 0%{transform:scale(0.95);opacity:.6} 50%{transform:scale(1.05);opacity:.2} 100%{transform:scale(0.95);opacity:.6} }
  @keyframes checkPop { 0%{transform:scale(0);opacity:0} 70%{transform:scale(1.15)} 100%{transform:scale(1);opacity:1} }
  .animate-float  { animation: float  6s ease-in-out infinite; }
  .animate-float2 { animation: float2 8s ease-in-out infinite; }
  .animate-fade-up { animation: fadeUp .5s ease forwards; }
  .pulse-ring { animation: pulse-ring 2.5s ease-in-out infinite; }
  .check-pop { animation: checkPop .5s cubic-bezier(.34,1.56,.64,1) forwards; }
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: rgba(201,168,92,0.25); border-radius: 2px; }
  .gold-input:focus { border-color: rgba(201,168,92,0.5) !important; background: rgba(201,168,92,0.04) !important; }
  .gold-input { transition: border-color .2s, background .2s; }
  .gold-select:focus { border-color: rgba(201,168,92,0.5) !important; }
  .issue-btn:hover { border-color: rgba(201,168,92,0.3) !important; color: #C9A85C !important; background: rgba(201,168,92,0.06) !important; }
  .upload-zone:hover { border-color: rgba(201,168,92,0.4) !important; background: rgba(201,168,92,0.04) !important; }
  select option { background: #0d1424; color: #e2e8f0; }
`;

const GOLD = "#C9A85C";

// ── Icons ──────────────────────────────────────────────────────────
const Ico = ({ d, size = 16, sw = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
    {Array.isArray(d) ? d.map((p, i) => <path key={i} d={p} />) : <path d={d} />}
  </svg>
);
const HomeIcon    = () => <Ico size={15} d={["M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z","M9 22V12h6v10"]} />;
const UserIcon    = () => <Ico size={15} d={["M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2","M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"]} />;
const AlertIcon   = () => <Ico size={15} d={["M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z","M12 9v4","M12 17h.01"]} />;
const CameraIcon  = () => <Ico size={20} d={["M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 0 2-2l2-2h10l2 2h2a2 2 0 0 1 2 2z","M12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"]} />;
const ChevronRight = () => <Ico size={14} d="M9 18l6-6-6-6" />;
const ChevronLeft  = () => <Ico size={14} d="M15 18l-6-6 6-6" />;
const XIcon        = () => <Ico size={11} d="M18 6L6 18M6 6l12 12" />;
const PhoneIcon    = () => <Ico size={15} d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.56 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />;
const MailIcon     = () => <Ico size={15} d={["M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z","M22 6l-10 7L2 6"]} />;

// ── Data ──────────────────────────────────────────────────────────
const PROPERTIES = ["Maple Heights","Cedar Point","Elm Grove","Riverside Apartments","Oak Terrace"];
const UNITS = { "Maple Heights":["101","202","303","404","501","1128"],"Cedar Point":["1A","2B","3C","301","302"],"Elm Grove":["109","110","201","205"],"Riverside Apartments":["14","15","20","21"],"Oak Terrace":["A1","A2","B1","B2"] };
const ISSUE_TYPES = [
  { label:"Water Leak",       icon:"💧", accent:"#38bdf8" },
  { label:"Ceiling / Roof",   icon:"🏠", accent:GOLD      },
  { label:"Electrical Issue", icon:"⚡", accent:"#facc15" },
  { label:"HVAC / AC / Heat", icon:"❄️", accent:"#67e8f9" },
  { label:"Lock / Key Issue", icon:"🔑", accent:"#c084fc" },
  { label:"Pest / Rodents",   icon:"🐀", accent:"#f87171" },
  { label:"Plumbing / Drain", icon:"🔧", accent:"#34d399" },
  { label:"General Repair",   icon:"🛠️", accent:"#94a3b8" },
  { label:"Appliance",        icon:"🍳", accent:"#fb923c" },
  { label:"Other",            icon:"📋", accent:"#94a3b8" },
];
const URGENCY = [
  { level:"Emergency", desc:"Active danger, flooding, no heat, hazard", dot:"#f87171", response:"~15 min",   accent:"rgba(239,68,68,0.1)",  border:"rgba(239,68,68,0.3)",  text:"#f87171" },
  { level:"High",      desc:"Major issue affecting daily living",        dot:GOLD,     response:"~2 hrs",    accent:"rgba(201,168,92,0.1)", border:"rgba(201,168,92,0.3)", text:GOLD      },
  { level:"Normal",    desc:"Minor repair, cosmetic, general maintenance", dot:"#34d399", response:"24–48 hrs", accent:"rgba(16,185,129,0.1)", border:"rgba(16,185,129,0.25)", text:"#34d399" },
];
const STEPS = ["Contact Info","Property","Issue","Details","Review"];

// ── BgDecor ───────────────────────────────────────────────────────
function BgDecor() {
  return (
    <div style={{ position:"fixed", inset:0, overflow:"hidden", pointerEvents:"none", zIndex:0 }}>
      <div style={{ position:"absolute", inset:0, opacity:0.05, backgroundImage:"linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)", backgroundSize:"40px 40px" }} />
      <div style={{ position:"absolute", top:0, left:"50%", transform:"translateX(-50%)", width:600, height:500, borderRadius:"50%", background:"radial-gradient(circle, rgba(201,168,92,0.16), transparent 70%)", filter:"blur(40px)" }} />
      <div style={{ position:"absolute", bottom:0, right:0, width:400, height:400, borderRadius:"50%", background:"radial-gradient(circle, rgba(201,168,92,0.09), transparent 70%)", filter:"blur(40px)" }} />
    </div>
  );
}

// ── Logo Mark ─────────────────────────────────────────────────────
function LogoMark() {
  return (
    <div style={{ position:"relative", width:40, height:40 }}>
      <div style={{ position:"absolute", inset:0, borderRadius:11, background:"rgba(201,168,92,0.35)", animation:"pulse-ring 2.5s ease-in-out infinite" }} />
      <div style={{ position:"relative", width:40, height:40, borderRadius:11, display:"flex", alignItems:"center", justifyContent:"center", background:"linear-gradient(135deg, #C9A85C, #8a7740)", boxShadow:"0 6px 24px rgba(201,168,92,0.4)" }}>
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
      {children}{required && <span style={{ color:"#f87171", marginLeft:2 }}>*</span>}
    </label>
  );
}

function GoldInput({ placeholder, value, onChange, type="text", icon }) {
  return (
    <div style={{ position:"relative" }}>
      {icon && <span style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", color:"#475569", pointerEvents:"none" }}>{icon}</span>}
      <input
        type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        className="gold-input"
        style={{
          width:"100%", background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)",
          borderRadius:12, padding: icon ? "10px 12px 10px 38px" : "10px 14px",
          fontSize:13, color:"#e2e8f0", outline:"none", fontFamily:"Outfit, sans-serif"
        }}
      />
    </div>
  );
}

function GoldSelect({ value, onChange, options, placeholder }) {
  return (
    <select value={value} onChange={e => onChange(e.target.value)}
      className="gold-select"
      style={{
        width:"100%", background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)",
        borderRadius:12, padding:"10px 36px 10px 14px", fontSize:13, color: value ? "#e2e8f0" : "#475569",
        outline:"none", cursor:"pointer", appearance:"none", fontFamily:"Outfit, sans-serif",
        backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23475569' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
        backgroundRepeat:"no-repeat", backgroundPosition:"right 12px center", transition:"border-color .2s"
      }}>
      <option value="">{placeholder}</option>
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}

function ToggleGroup({ options, value, onChange, color }) {
  return (
    <div style={{ display:"flex", gap:8 }}>
      {options.map(opt => {
        const active = value === opt;
        return (
          <button key={opt} onClick={() => onChange(opt)} style={{
            flex:1, padding:"9px 8px", borderRadius:10, fontSize:12, fontWeight:500, cursor:"pointer",
            transition:"all .18s", border:"1px solid", fontFamily:"Outfit, sans-serif",
            background: active ? `${color || GOLD}15` : "rgba(255,255,255,0.03)",
            borderColor: active ? `${color || GOLD}40` : "rgba(255,255,255,0.07)",
            color: active ? (color || GOLD) : "#64748b"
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
          <GoldInput placeholder="John" value={data.firstName} onChange={v => setData(p=>({...p,firstName:v}))} />
        </div>
        <div>
          <Label required>Last Name</Label>
          <GoldInput placeholder="Smith" value={data.lastName} onChange={v => setData(p=>({...p,lastName:v}))} />
        </div>
      </div>
      <div>
        <Label required>Email Address</Label>
        <GoldInput type="email" placeholder="john@email.com" value={data.email} onChange={v => setData(p=>({...p,email:v}))} icon={<MailIcon />} />
      </div>
      <div>
        <Label required>Phone Number</Label>
        <GoldInput type="tel" placeholder="(555) 000-0000" value={data.phone} onChange={v => setData(p=>({...p,phone:v}))} icon={<PhoneIcon />} />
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
        <GoldSelect value={data.property} onChange={v => setData(p=>({...p,property:v,unit:""}))} options={PROPERTIES} placeholder="Select your property..." />
      </div>
      <div>
        <Label required>Unit Number</Label>
        <GoldSelect value={data.unit} onChange={v => setData(p=>({...p,unit:v}))} options={units} placeholder={data.property ? "Select your unit..." : "Select property first"} />
      </div>
      <div>
        <Label>Permission to Enter</Label>
        <p style={{ fontSize:11, color:"#475569", marginBottom:8 }}>Allow maintenance staff to enter your unit if you are not home?</p>
        <div style={{ display:"flex", gap:8 }}>
          {["Yes – enter if needed","No – contact me first"].map(opt => {
            const active = data.entryPermission === opt;
            return (
              <button key={opt} onClick={() => setData(p=>({...p,entryPermission:opt}))} style={{
                flex:1, padding:"10px 8px", borderRadius:10, fontSize:11, fontWeight:500, cursor:"pointer",
                transition:"all .18s", border:"1px solid", fontFamily:"Outfit, sans-serif",
                background: active ? "rgba(16,185,129,0.1)" : "rgba(255,255,255,0.03)",
                borderColor: active ? "rgba(16,185,129,0.3)" : "rgba(255,255,255,0.07)",
                color: active ? "#34d399" : "#64748b"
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
                borderRadius:12, border:"1px solid", cursor:"pointer", textAlign:"left",
                transition:"all .18s", fontFamily:"Outfit, sans-serif",
                background: active ? `${it.accent}15` : "rgba(255,255,255,0.03)",
                borderColor: active ? `${it.accent}45` : "rgba(255,255,255,0.07)",
                color: active ? it.accent : "#64748b"
              }}>
              <span style={{ fontSize:17 }}>{it.icon}</span>
              <span style={{ fontSize:12, fontWeight:500 }}>{it.label}</span>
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
      <div>
        <Label required>Urgency Level</Label>
        <div style={{ display:"flex", flexDirection:"column", gap:8, marginTop:6 }}>
          {URGENCY.map(u => {
            const active = data.urgency === u.level;
            return (
              <button key={u.level} onClick={() => setData(p=>({...p,urgency:u.level}))} style={{
                display:"flex", alignItems:"center", gap:12, padding:"12px 14px",
                borderRadius:12, border:"1px solid", cursor:"pointer", textAlign:"left",
                transition:"all .18s", fontFamily:"Outfit, sans-serif",
                background: active ? u.accent : "rgba(255,255,255,0.03)",
                borderColor: active ? u.border : "rgba(255,255,255,0.07)"
              }}>
                <span style={{ width:8, height:8, borderRadius:"50%", background:u.dot, flexShrink:0 }} />
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:13, fontWeight:600, color: active ? u.text : "#94a3b8" }}>{u.level}</div>
                  <div style={{ fontSize:11, color:"#475569", marginTop:2 }}>{u.desc}</div>
                </div>
                <span style={{
                  fontSize:10, fontWeight:600, padding:"3px 9px", borderRadius:99,
                  background: active ? `${u.dot}25` : "rgba(255,255,255,0.04)",
                  color: active ? u.text : "#475569"
                }}>~{u.response}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <Label required>Description</Label>
        <textarea value={data.description} onChange={e => setData(p=>({...p,description:e.target.value}))} rows={4}
          placeholder="Describe the issue in detail. Include when it started, severity, and any relevant context..."
          className="gold-input"
          style={{
            width:"100%", background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)",
            borderRadius:12, padding:"10px 14px", fontSize:13, color:"#e2e8f0",
            outline:"none", resize:"none", lineHeight:1.6, fontFamily:"Outfit, sans-serif"
          }}
        />
        <div style={{ textAlign:"right", fontSize:10, color:"#334155", marginTop:4 }}>{data.description.length}/500</div>
      </div>

      <div>
        <Label>Photos / Videos <span style={{ color:"#334155", fontWeight:400, textTransform:"none" }}>(up to 5)</span></Label>
        <div onClick={() => fileRef.current?.click()}
          className="upload-zone"
          style={{
            border:"1px dashed rgba(201,168,92,0.2)", borderRadius:12, padding:"20px 16px",
            textAlign:"center", cursor:"pointer", transition:"all .2s"
          }}>
          <div style={{ color:"#334155", display:"flex", justifyContent:"center", marginBottom:8 }}><CameraIcon /></div>
          <p style={{ fontSize:12, color:"#475569" }}>Click to upload photos or videos</p>
          <p style={{ fontSize:10, color:"#334155", marginTop:3 }}>JPG, PNG, MP4 up to 10MB each</p>
        </div>
        <input ref={fileRef} type="file" multiple accept="image/*,video/*" style={{ display:"none" }} onChange={handleFiles} />
        {previews.length > 0 && (
          <div style={{ display:"flex", gap:8, marginTop:10, flexWrap:"wrap" }}>
            {previews.map((p,i) => (
              <div key={i} style={{ position:"relative" }}>
                <img src={p.url} alt={p.name} style={{ width:56, height:56, objectFit:"cover", borderRadius:10, border:"1px solid rgba(201,168,92,0.2)" }} />
                <button onClick={() => removePreview(i)} style={{
                  position:"absolute", top:-4, right:-4, width:16, height:16, borderRadius:"50%",
                  background:"#ef4444", border:"none", cursor:"pointer", display:"flex",
                  alignItems:"center", justifyContent:"center", color:"#fff"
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
    <div style={{ background:"rgba(19,29,46,0.6)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:14, overflow:"hidden", marginBottom:10 }}>
      <div style={{ display:"flex", alignItems:"center", gap:8, padding:"11px 16px", borderBottom:"1px solid rgba(255,255,255,0.06)", color:"#64748b" }}>
        {icon}<span style={{ fontSize:11, fontWeight:600 }}>{title}</span>
      </div>
      <div style={{ padding:"4px 16px 8px" }}>
        {rows.map((r,i) => (
          <div key={i} style={{ display:"flex", justifyContent:"space-between", padding:"8px 0", borderBottom: i<rows.length-1 ? "1px solid rgba(255,255,255,0.04)" : "none" }}>
            <span style={{ fontSize:10, color:"#475569", textTransform:"uppercase", letterSpacing:"0.1em", fontWeight:600 }}>{r.label}</span>
            <span style={{ fontSize:12, fontWeight:500, color: r.accent || "#e2e8f0", textAlign:"right", maxWidth:"60%" }}>
              {r.value || <span style={{ color:"#334155", fontStyle:"italic" }}>Not provided</span>}
            </span>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div>
      <Section icon={<UserIcon />} title="Contact Information" rows={[
        { label:"Name",       value:`${data.firstName} ${data.lastName}` },
        { label:"Email",      value:data.email },
        { label:"Phone",      value:data.phone },
        { label:"Contact via", value:data.contactMethod },
      ]} />
      <Section icon={<HomeIcon />} title="Property Details" rows={[
        { label:"Property",        value:data.property },
        { label:"Unit",            value:data.unit },
        { label:"Entry permission", value:data.entryPermission },
      ]} />
      <Section icon={<AlertIcon />} title="Issue Details" rows={[
        { label:"Issue Type",  value:data.issueType,   accent: issueItem?.accent },
        { label:"Urgency",     value:data.urgency,     accent: urgencyItem?.text },
        { label:"Description", value:data.description },
        ...(data.previews?.length > 0 ? [{ label:"Photos", value:`${data.previews.length} file(s) attached`, accent:GOLD }] : []),
      ]} />
      <p style={{ fontSize:11, color:"#475569", textAlign:"center", lineHeight:1.6, marginTop:12 }}>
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
          <div style={{ position:"absolute", inset:0, borderRadius:18, background:"rgba(201,168,92,0.3)", animation:"pulse-ring 2.5s ease-in-out infinite" }} />
          <div style={{ position:"relative", width:72, height:72, borderRadius:18, display:"flex", alignItems:"center", justifyContent:"center", background:"linear-gradient(135deg, #C9A85C, #8a7740)", boxShadow:"0 8px 30px rgba(201,168,92,0.45)" }}>
            <svg width={32} height={32} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
        </div>
      </div>

      <div className="font-display" style={{ fontSize:24, fontWeight:700, color:"#fff", marginBottom:4 }}>Request Submitted</div>
      <p style={{ fontSize:13, color:"#64748b", marginBottom:20, lineHeight:1.6, maxWidth:280 }}>
        Your maintenance request has been received and routed to the appropriate team.
      </p>

      <div style={{
        background:"rgba(201,168,92,0.08)", border:"1px solid rgba(201,168,92,0.25)",
        borderRadius:14, padding:"14px 32px", marginBottom:20
      }}>
        <div style={{ fontSize:10, color:GOLD, textTransform:"uppercase", letterSpacing:"0.2em", marginBottom:4, opacity:0.7 }}>Ticket ID</div>
        <div className="font-display" style={{ fontSize:26, fontWeight:700, color:GOLD }}>{ticketId}</div>
      </div>

      <div style={{ width:"100%", background:"rgba(19,29,46,0.7)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:14, padding:"14px 18px", textAlign:"left", marginBottom:20 }}>
        {[
          { icon:"✅", text:"Ticket created and logged" },
          { icon:"📧", text:"Confirmation email sent to your inbox" },
          { icon:"🔧", text:"Contractor will be notified shortly" },
          { icon:"📱", text:"You'll receive updates by SMS/email" },
        ].map((s,i) => (
          <div key={i} style={{ display:"flex", alignItems:"center", gap:10, marginBottom: i<3 ? 10 : 0 }}>
            <span style={{ fontSize:14 }}>{s.icon}</span>
            <span style={{ fontSize:12, color:"#94a3b8" }}>{s.text}</span>
          </div>
        ))}
      </div>

      <button onClick={() => window.location.reload()} style={{
        padding:"10px 24px", borderRadius:12, background:"rgba(255,255,255,0.05)",
        border:"1px solid rgba(255,255,255,0.1)", fontSize:13, color:"#94a3b8",
        cursor:"pointer", fontFamily:"Outfit, sans-serif", transition:"all .2s"
      }}
        onMouseEnter={e => { e.currentTarget.style.background="rgba(201,168,92,0.1)"; e.currentTarget.style.borderColor="rgba(201,168,92,0.3)"; e.currentTarget.style.color=GOLD; }}
        onMouseLeave={e => { e.currentTarget.style.background="rgba(255,255,255,0.05)"; e.currentTarget.style.borderColor="rgba(255,255,255,0.1)"; e.currentTarget.style.color="#94a3b8"; }}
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
          background: i < step ? `linear-gradient(90deg, ${GOLD}, #b8964a)` : i === step ? "rgba(201,168,92,0.35)" : "rgba(255,255,255,0.07)"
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
  const [step, setStep] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [ticketId, setTicketId] = useState("");
  const [data, setData] = useState({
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

  const ok = canProceed();
  const isLast = step === STEPS.length - 1;

  return (
    <div style={{ minHeight:"100vh", background:"#0a1224", display:"flex", alignItems:"flex-start", justifyContent:"center", padding:"32px 16px 48px", fontFamily:"Outfit, sans-serif" }}>
      <style>{CSS}</style>
      <BgDecor />

      <div style={{ width:"100%", maxWidth:520, position:"relative", zIndex:1 }} className="animate-fade-up">

        {/* Floating shapes */}
        <div className="animate-float" style={{ position:"absolute", top:-20, right:-16, width:44, height:44, borderRadius:12, pointerEvents:"none", background:"linear-gradient(135deg, rgba(201,168,92,0.28), rgba(201,168,92,0.04))", border:"1px solid rgba(201,168,92,0.2)" }} />
        <div className="animate-float2" style={{ position:"absolute", bottom:80, left:-14, width:30, height:30, borderRadius:9, pointerEvents:"none", background:"linear-gradient(135deg, rgba(201,168,92,0.2), rgba(201,168,92,0.03))", border:"1px solid rgba(201,168,92,0.14)" }} />

        {/* Header */}
        <div style={{ display:"flex", alignItems:"center", gap:14, marginBottom:28 }}>
          <LogoMark />
          <div>
            <div className="font-display" style={{ fontSize:20, color:"#fff", lineHeight:1.2 }}>Total Property Management</div>
            <div style={{ fontSize:9, color:"#475569", textTransform:"uppercase", letterSpacing:"0.25em", marginTop:2 }}>Maintenance Request</div>
          </div>
        </div>

        {/* Card */}
        <div style={{ background:"rgba(19,29,46,0.88)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:22, overflow:"hidden", backdropFilter:"blur(20px)", boxShadow:"0 25px 60px -15px rgba(0,0,0,0.6)" }}>

          {/* Step tabs */}
          {!submitted && (
            <div style={{ display:"flex", borderBottom:"1px solid rgba(255,255,255,0.06)" }}>
              {STEPS.map((s,i) => {
                const done   = i < step;
                const active = i === step;
                return (
                  <button key={s} onClick={() => done && setStep(i)} style={{
                    flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:4,
                    padding:"12px 4px", fontSize:9, textTransform:"uppercase", letterSpacing:"0.1em",
                    fontWeight:600, transition:"all .2s", background:"none", fontFamily:"Outfit, sans-serif",
                    borderBottom: active ? `2px solid ${GOLD}` : done ? "2px solid rgba(201,168,92,0.3)" : "2px solid transparent",
                    color: active ? GOLD : done ? "rgba(201,168,92,0.6)" : "#334155",
                    cursor: done ? "pointer" : "default"
                  }}>
                    <span style={{
                      width:20, height:20, borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center",
                      fontSize:9, fontWeight:700,
                      background: done ? "rgba(201,168,92,0.2)" : active ? "rgba(201,168,92,0.15)" : "rgba(255,255,255,0.04)",
                      color: done ? GOLD : active ? GOLD : "#334155"
                    }}>
                      {done ? "✓" : i+1}
                    </span>
                    <span style={{ display:"none" }}>{s}</span>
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
                    background:"rgba(201,168,92,0.12)", border:"1px solid rgba(201,168,92,0.25)", color:GOLD, flexShrink:0
                  }}>
                    {STEP_ICONS[step]}
                  </div>
                  <div>
                    <div style={{ fontSize:15, fontWeight:600, color:"#f1f5f9" }}>{STEPS[step]}</div>
                    <div style={{ fontSize:11, color:"#475569", marginTop:2 }}>Step {step+1} of {STEPS.length}</div>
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
                      display:"flex", alignItems:"center", gap:6, padding:"10px 16px", borderRadius:12,
                      background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)",
                      fontSize:13, color:"#64748b", cursor:"pointer", fontFamily:"Outfit, sans-serif", transition:"all .2s"
                    }}
                      onMouseEnter={e => e.currentTarget.style.color="#94a3b8"}
                      onMouseLeave={e => e.currentTarget.style.color="#64748b"}
                    >
                      <ChevronLeft /> Back
                    </button>
                  )}
                  <button
                    onClick={isLast ? handleSubmit : () => setStep(s=>s+1)}
                    disabled={!ok}
                    style={{
                      flex:1, display:"flex", alignItems:"center", justifyContent:"center", gap:8,
                      padding:"11px 0", borderRadius:12, fontSize:13, fontWeight:600,
                      fontFamily:"Outfit, sans-serif", cursor: ok ? "pointer" : "not-allowed", transition:"all .2s",
                      background: ok
                        ? isLast
                          ? "linear-gradient(135deg, #10b981, #059669)"
                          : `linear-gradient(135deg, ${GOLD}, #b8964a)`
                        : "rgba(255,255,255,0.04)",
                      border: ok ? "none" : "1px solid rgba(255,255,255,0.07)",
                      color: ok ? "#fff" : "#334155",
                      boxShadow: ok ? `0 0 28px ${isLast ? "rgba(16,185,129,0.35)" : "rgba(201,168,92,0.35)"}` : "none",
                      opacity: ok ? 1 : 0.6
                    }}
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

        <p style={{ textAlign:"center", fontSize:11, color:"#334155", marginTop:16 }}>
          Already submitted?{" "}
          <span style={{ color:GOLD, cursor:"pointer" }}
            onMouseEnter={e => e.currentTarget.style.textDecoration="underline"}
            onMouseLeave={e => e.currentTarget.style.textDecoration="none"}
          >Track your ticket →</span>
        </p>

        <p style={{ textAlign:"center", fontSize:10, color:"#1e293b", marginTop:10 }}>
          © {new Date().getFullYear()} Total Property Management Cleaners · Partner Portal
        </p>
      </div>
    </div>
  );
}