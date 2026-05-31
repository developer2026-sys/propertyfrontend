// src/data/ticketData.js

export const TICKETS = [
    { id: "#TK-2041", tenant: "Sarah Chen",    unit: "1128", property: "Maple Heights", issue: "Ceiling Water Leak",         category: "Roofing",    priority: "Emergency", status: "Contractor Notified", contractor: "Rivera & Bros",    submitted: "Today 9:02 AM",    overdue: false },
    { id: "#TK-2040", tenant: "James Okafor",  unit: "304",  property: "Cedar Point",   issue: "No Heat — HVAC Down",        category: "HVAC",       priority: "Emergency", status: "Accepted",            contractor: "CoolBreeze HVAC",  submitted: "Today 7:45 AM",    overdue: false },
    { id: "#TK-2039", tenant: "Maria Reyes",   unit: "109",  property: "Elm Grove",     issue: "Electrical Outlet Sparking", category: "Electrical", priority: "High",      status: "In Progress",         contractor: "Spark Electric",   submitted: "Yesterday 3:10 PM",overdue: false },
    { id: "#TK-2038", tenant: "Tom Wells",     unit: "A2",   property: "Oak Terrace",   issue: "Broken Front Door Lock",     category: "Locksmith",  priority: "High",      status: "Assigned",            contractor: "QuickLock Co",     submitted: "Yesterday 1:00 PM",overdue: true  },
    { id: "#TK-2037", tenant: "Diane Torres",  unit: "501",  property: "Maple Heights", issue: "Slow Drain / Blocked Sink",  category: "Plumbing",   priority: "Normal",    status: "Contractor Notified", contractor: "Rivera & Bros",    submitted: "May 29 8:00 AM",   overdue: false },
    { id: "#TK-2036", tenant: "Leo Kim",       unit: "21",   property: "Riverside",     issue: "Pest — Roaches in Kitchen",  category: "Pest",       priority: "Normal",    status: "Scheduled",           contractor: "ProPest Control",  submitted: "May 28 5:30 PM",   overdue: false },
    { id: "#TK-2035", tenant: "Anna Bright",   unit: "B1",   property: "Oak Terrace",   issue: "Dryer Not Heating",          category: "Appliance",  priority: "Normal",    status: "Waiting on Parts",    contractor: "HandyFix",         submitted: "May 27 2:00 PM",   overdue: true  },
    { id: "#TK-2034", tenant: "Carlos Ruiz",   unit: "202",  property: "Maple Heights", issue: "Leaking Faucet",             category: "Plumbing",   priority: "Normal",    status: "Completed",           contractor: "Rivera & Bros",    submitted: "May 25 11:00 AM",  overdue: false },
    { id: "#TK-2033", tenant: "Michael Osei",  unit: "302",  property: "Cedar Point",   issue: "Water Heater Replacement",   category: "Plumbing",   priority: "Normal",    status: "In Progress",         contractor: "Rivera & Bros",    submitted: "May 24 9:00 AM",   overdue: false },
    { id: "#TK-2032", tenant: "Nina Patel",    unit: "205",  property: "Elm Grove",     issue: "Mold in Bathroom",           category: "General",    priority: "High",      status: "Completed",           contractor: "HandyFix",         submitted: "May 22 10:00 AM",  overdue: false },
  ];
  
  export const CONTRACTORS     = ["All Contractors","Rivera & Bros","CoolBreeze HVAC","Spark Electric","QuickLock Co","ProPest Control","HandyFix"];
  export const PROPERTIES_LIST = ["All Properties","Maple Heights","Cedar Point","Elm Grove","Oak Terrace","Riverside"];
  export const STATUS_LIST     = ["All Statuses","Submitted","Under Review","Assigned","Contractor Notified","Accepted","Scheduled","In Progress","Waiting on Parts","Completed","Closed"];
  export const PRIORITY_LIST   = ["All Priorities","Emergency","High","Normal"];
  export const ALL_STATUSES    = ["Submitted","Under Review","Assigned","Contractor Notified","Accepted","Scheduled","In Progress","Waiting on Parts","Needs Approval","Completed","Closed","Rejected"];
  
  export const priorityStyles = {
    Emergency: "bg-red-500/10 text-red-400 border-red-500/20",
    High:      "bg-amber-500/10 text-amber-400 border-amber-500/20",
    Normal:    "bg-[rgba(201,168,92,0.1)] text-[#C9A85C] border-[rgba(201,168,92,0.2)]",
  };
  
  export const statusStyles = {
    Submitted:             "bg-slate-500/10 text-slate-400",
    "Under Review":        "bg-yellow-500/10 text-yellow-400",
    Assigned:              "bg-purple-500/10 text-purple-400",
    "Contractor Notified": "bg-[rgba(201,168,92,0.1)] text-[#C9A85C]",
    Accepted:              "bg-cyan-500/10 text-cyan-400",
    Scheduled:             "bg-indigo-500/10 text-indigo-400",
    "In Progress":         "bg-amber-500/10 text-amber-400",
    "Waiting on Parts":    "bg-orange-500/10 text-orange-400",
    "Needs Approval":      "bg-pink-500/10 text-pink-400",
    Completed:             "bg-emerald-500/10 text-emerald-400",
    Closed:                "bg-slate-500/10 text-slate-500",
    Rejected:              "bg-red-500/10 text-red-400",
  };
  
  export const borderPriority = {
    Emergency: "border-l-red-500",
    High:      "border-l-amber-500",
    Normal:    "border-l-[#C9A85C]",
  };