import { useState } from "react";
import AdminLayout from "../components/AdminLayout";
import { TICKETS, priorityStyles, PROPERTIES_LIST,PRIORITY_LIST,STATUS_LIST,CONTRACTORS,statusStyles, borderPriority } from "../data/ticketData";


const goldBtn = {
    background: "linear-gradient(135deg, #C9A85C, #b8964a)",
    boxShadow: "0 0 20px rgba(201,168,92,0.3)",
  };

  const Ico = ({ d, size = 16, sw = 2 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
      {Array.isArray(d) ? d.map((p, i) => <path key={i} d={p} />) : <path d={d} />}
    </svg>
  );

  const GOLD = "#C9A85C";
const GOLD_DIM = "rgba(201,168,92,0.6)";
const BG_MAIN = "#0a1224";
const BG_SIDEBAR = "#070d1a";
const BG_CARD = "rgba(255,255,255,0.03)";
const BORDER = "rgba(255,255,255,0.07)";
  const DashIcon    = () => <Ico size={15} d={["M3 3h7v7H3z","M14 3h7v7h-7z","M14 14h7v7h-7z","M3 14h7v7H3z"]} />;
  const TicketIcon  = () => <Ico size={15} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 0 0-2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3a2 2 0 0 0 0-4V7a2 2 0 0 0-2-2H5z" />;
  const BuildingIcon= () => <Ico size={15} d={["M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"]} />;
  const UsersIcon   = () => <Ico size={15} d={["M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2","M23 21v-2a4 4 0 0 0-3-3.87","M16 3.13a4 4 0 0 1 0 7.75","M9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"]} />;
  const ToolIcon    = () => <Ico size={15} d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />;
  const BellIcon    = () => <Ico size={15} d={["M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9","M13.73 21a2 2 0 0 1-3.46 0"]} />;
  const SearchIcon  = () => <Ico size={14} d="M11 17a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM21 21l-4.35-4.35" />;
  const ChevronRight= () => <Ico size={13} d="M9 18l6-6-6-6" />;
  const AlertIcon   = () => <Ico size={14} d={["M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z","M12 9v4","M12 17h.01"]} />;
  const EditIcon    = () => <Ico size={13} d={["M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7","M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"]} />;
  const EyeIcon     = () => <Ico size={13} d={["M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8","M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"]} />;
  const BarIcon     = () => <Ico size={15} d={["M18 20V10","M12 20V4","M6 20v-6"]} />;
  const NoteIcon    = () => <Ico size={13} d={["M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z","M14 2v6h6","M16 13H8","M16 17H8","M10 9H8"]} />;
  const LogoutIcon  = () => <Ico size={15} d={["M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4","M16 17l5-5-5-5","M21 12H9"]} />;
  const SettingsIcon= () => <Ico size={15} d={["M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z","M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"]} />;
  const PlusIcon    = () => <Ico size={14} d={["M12 5v14","M5 12h14"]} />;
  const XIcon       = () => <Ico size={13} d="M18 6L6 18M6 6l12 12" />;
  

  
export default function AdminEmergency() {
          
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [activeTab,setActiveTab]=useState("")
  const [tickets, setTickets]= useState(TICKETS);  
  const [filterProp, setFilterProp]         = useState("All Properties");
  const [filterStatus, setFilterStatus]     = useState("All Statuses");
  const [filterPriority, setFilterPriority] = useState("All Priorities");
  const [filterContractor, setFilterContractor] = useState("All Contractors");
  
  const emergency = tickets.filter(t => t.priority === "Emergency");
  const [search, setSearch]                 = useState("");
  const filtered = tickets.filter(t => {
    const q = search.toLowerCase();
    const matchSearch = !q || t.tenant.toLowerCase().includes(q) || t.id.toLowerCase().includes(q) || t.issue.toLowerCase().includes(q) || t.unit.includes(q);
    return matchSearch
      && (filterProp       === "All Properties" || t.property    === filterProp)
      && (filterStatus     === "All Statuses"   || t.status      === filterStatus)
      && (filterPriority   === "All Priorities" || t.priority    === filterPriority)
      && (filterContractor === "All Contractors"|| t.contractor  === filterContractor);
  });
  const handleUpdate = (id, status) => {
    setTickets(prev => prev.map(t => t.id === id ? { ...t, status } : t));
    if (selectedTicket?.id === id) setSelectedTicket(prev => ({ ...prev, status }));
  };

  function Select({ value, onChange, options }) {
    return (
      <select value={value} onChange={e => onChange(e.target.value)}
        className="rounded-lg px-3 py-2 text-xs text-slate-400 outline-none cursor-pointer"
        style={{
          background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", fontFamily: "'Outfit',sans-serif",
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
          backgroundRepeat: "no-repeat", backgroundPosition: "right 10px center", paddingRight: 28,
        }}>
        {options.map(o => <option key={o} value={o} style={{ background: BG_MAIN }}>{o}</option>)}
      </select>
    );
  }
  return (
    <AdminLayout emergencyCount={emergency.length}>
      <main className="flex-1 p-6 overflow-y-auto">
      <div>
              <div className="flex items-start justify-between mb-5">
                <div>
                  <h1 className="text-xl font-bold text-slate-100">{activeTab === "emergency" ? "Emergency Tickets" : "All Tickets"}</h1>
                  <p className="text-[13px] text-slate-500 mt-0.5">{filtered.length} result{filtered.length !== 1 ? "s" : ""}</p>
                </div>
               
              </div>

              {/* Filters */}
              <div className="flex items-center gap-2 mb-4 flex-wrap">
                <div className="relative flex-1 min-w-[180px]">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600"><SearchIcon /></span>
                  <input value={search} onChange={e => setSearch(e.target.value)}
                    placeholder="Search tickets, tenants, units..."
                    className="w-full rounded-lg pl-9 pr-3 py-2 text-xs text-slate-400 placeholder-slate-700 outline-none transition-all"
                    style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", fontFamily: "'Outfit',sans-serif" }}
                    onFocus={e => e.target.style.borderColor = "rgba(201,168,92,0.4)"}
                    onBlur={e => e.target.style.borderColor = "rgba(255,255,255,0.08)"}
                  />
                </div>
                <Select value={filterProp} onChange={setFilterProp} options={PROPERTIES_LIST} />
                <Select value={filterPriority} onChange={setFilterPriority} options={PRIORITY_LIST} />
                <Select value={filterStatus} onChange={setFilterStatus} options={STATUS_LIST} />
                <Select value={filterContractor} onChange={setFilterContractor} options={CONTRACTORS} />
              </div>

              {/* Table */}
              <div className="rounded-xl overflow-hidden" style={{ background: BG_CARD, border: `1px solid ${BORDER}` }}>
                <table className="w-full">
                  <thead>
                    <tr style={{ borderBottom: `1px solid ${BORDER}` }}>
                      {["Ticket ID","Tenant","Property / Unit","Issue","Priority","Status","Contractor","Submitted",""].map((h, i) => (
                        <th key={i} className="text-left px-4 py-3 text-[10px] text-slate-600 uppercase tracking-wider font-semibold whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {(activeTab === "emergency" ? tickets.filter(t => t.priority === "Emergency") : filtered).map(t => (
                      <tr key={t.id} onClick={() => setSelectedTicket(t)}
                        className={`cursor-pointer transition-colors border-l-2 ${borderPriority[t.priority]}`}
                        style={{ borderBottom: `1px solid rgba(255,255,255,0.035)`, background: selectedTicket?.id === t.id ? "rgba(201,168,92,0.04)" : "transparent" }}
                        onMouseEnter={e => { if (selectedTicket?.id !== t.id) e.currentTarget.style.background = "rgba(255,255,255,0.02)"; }}
                        onMouseLeave={e => { if (selectedTicket?.id !== t.id) e.currentTarget.style.background = "transparent"; }}>
                        <td className="px-4 py-3 text-xs font-bold whitespace-nowrap" style={{ color: GOLD }}>{t.id}</td>
                        <td className="px-4 py-3 text-xs font-medium text-slate-300 whitespace-nowrap">{t.tenant}</td>
                        <td className="px-4 py-3">
                          <div className="text-xs text-slate-400">{t.property}</div>
                          <div className="text-[10px] text-slate-600">Unit {t.unit}</div>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-400 max-w-[140px]">
                          <div className="truncate">{t.issue}</div>
                          <div className="text-[10px] text-slate-600">{t.category}</div>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${priorityStyles[t.priority]}`}>{t.priority}</span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${statusStyles[t.status]}`}>{t.status}</span>
                            {t.overdue && <span className="text-[9px] text-red-400 font-semibold">OVERDUE</span>}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">{t.contractor}</td>
                        <td className="px-4 py-3 text-[11px] text-slate-600 whitespace-nowrap">{t.submitted}</td>
                        <td className="px-4 py-3 text-slate-600 hover:text-slate-400 transition-colors"><EditIcon /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filtered.length === 0 && (
                  <div className="text-center py-12 text-slate-600">
                    <div className="text-3xl mb-3">🔍</div>
                    <p className="text-sm">No tickets match your filters</p>
                  </div>
                )}
              </div>
            </div>
      </main>
      {selectedTicket && (
        <TicketDrawer ticket={selectedTicket} onClose={() => setSelectedTicket(null)} onUpdate={handleUpdate} />
      )}
    </AdminLayout>
  );
}