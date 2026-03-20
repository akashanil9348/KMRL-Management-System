import { getTrains, getConflicts } from './api'
import { useState, useEffect, useRef } from "react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, AreaChart, Area } from "recharts";

// ─── DESIGN TOKENS ───────────────────────────────────────────────────────────
const theme = {
  colors: {
    brand: "#0F4C81",
    brandLight: "#1A6BB5",
    brandDark: "#0A3359",
    accent: "#00C4B4",
    accentDark: "#009E91",
    gold: "#F59E0B",
    danger: "#EF4444",
    warning: "#F97316",
    success: "#10B981",
    purple: "#8B5CF6",
    surface: "#F0F4F8",
    surfaceDark: "#E2EAF2",
    text: "#1A2B3C",
    textMuted: "#5A7080",
    white: "#FFFFFF",
  },
};

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
const trainData = [
  { id: "KM-001", name: "Aluva Express", fitness: "Valid", jobCard: "Completed", branding: "High", mileage: 142300, score: 94, status: "Ready", lastService: "2025-11-10", nextDue: "2026-05-10", fleet: "Series A" },
  { id: "KM-002", name: "Edappally Flyer", fitness: "Valid", jobCard: "In Progress", branding: "Medium", mileage: 98500, score: 87, status: "Pending", lastService: "2025-12-01", nextDue: "2026-06-01", fleet: "Series A" },
  { id: "KM-003", name: "Maharaja Rake", fitness: "Expired", jobCard: "Completed", branding: "Critical", mileage: 201400, score: 61, status: "Issues", lastService: "2025-08-15", nextDue: "2026-02-15", fleet: "Series B" },
  { id: "KM-004", name: "Kochi Central", fitness: "Valid", jobCard: "Completed", branding: "Low", mileage: 67200, score: 91, status: "Ready", lastService: "2026-01-20", nextDue: "2026-07-20", fleet: "Series B" },
  { id: "KM-005", name: "Palarivattom Rapid", fitness: "Pending", jobCard: "Not Started", branding: "High", mileage: 178900, score: 55, status: "Issues", lastService: "2025-07-30", nextDue: "2026-01-30", fleet: "Series C" },
  { id: "KM-006", name: "Kakanad Link", fitness: "Valid", jobCard: "Completed", branding: "Medium", mileage: 112600, score: 83, status: "Ready", lastService: "2025-10-25", nextDue: "2026-04-25", fleet: "Series C" },
  { id: "KM-007", name: "Tripunithura Star", fitness: "Valid", jobCard: "In Progress", branding: "Low", mileage: 45100, score: 79, status: "Pending", lastService: "2026-02-01", nextDue: "2026-08-01", fleet: "Series A" },
  { id: "KM-008", name: "Infopark Connect", fitness: "Expired", jobCard: "Not Started", branding: "Critical", mileage: 234700, score: 42, status: "Issues", lastService: "2025-06-12", nextDue: "2025-12-12", fleet: "Series B" },
];

const conflicts = [
  { id: "C001", type: "Certificate Expiry", category: "Compliance", train: "KM-008", impact: "Critical", details: "Fitness certificate expired 86 days ago. Immediate renewal required before induction.", resolution: "Contact CMRS office for emergency inspection.", timestamp: "2026-03-05 09:14" },
  { id: "C002", type: "Branding Non-Compliance", category: "Aesthetics", train: "KM-003", impact: "High", details: "Ad wraps on coaches 2 and 4 are damaged. Passenger complaints logged.", resolution: "Schedule wrap replacement during next maintenance window.", timestamp: "2026-03-06 11:30" },
  { id: "C003", type: "Maintenance Overdue", category: "Safety", train: "KM-005", impact: "High", details: "Scheduled B-check overdue by 12,400 km. Brake wear indicators at threshold.", resolution: "Ground train immediately. Schedule maintenance within 48 hours.", timestamp: "2026-03-06 14:05" },
  { id: "C004", type: "Slot Conflict", category: "Scheduling", train: "KM-002", impact: "Medium", details: "Induction slot overlaps with depot cleaning crew rotation on Platform 3.", resolution: "Reschedule to 14:30 slot on same day or use Platform 5.", timestamp: "2026-03-07 08:00" },
  { id: "C005", type: "Job Card Incomplete", category: "Operational", train: "KM-007", impact: "Low", details: "Door sensor calibration job card pending sign-off by senior technician.", resolution: "Route to technician Rajan K. for sign-off by EOD.", timestamp: "2026-03-07 09:45" },
];

const performanceData = [
  { month: "Sep", accuracy: 78, onTime: 82, cost: 2.1, trains: 14 },
  { month: "Oct", accuracy: 81, onTime: 85, cost: 1.9, trains: 15 },
  { month: "Nov", accuracy: 83, onTime: 87, cost: 2.3, trains: 16 },
  { month: "Dec", accuracy: 86, onTime: 84, cost: 2.0, trains: 15 },
  { month: "Jan", accuracy: 89, onTime: 91, cost: 1.7, trains: 17 },
  { month: "Feb", accuracy: 91, onTime: 93, cost: 1.6, trains: 18 },
  { month: "Mar", accuracy: 94, onTime: 92, cost: 1.5, trains: 18 },
];

const historyDecisions = [
  { id: "D-2026-031", date: "2026-03-01", train: "KM-004", action: "Inducted", outcome: "On Schedule", aiScore: 91, actual: "Success", savings: "₹18,000" },
  { id: "D-2026-028", date: "2026-02-28", train: "KM-001", action: "Inducted", outcome: "On Schedule", aiScore: 94, actual: "Success", savings: "₹22,000" },
  { id: "D-2026-025", date: "2026-02-25", train: "KM-006", action: "Inducted", outcome: "Delayed 12min", aiScore: 83, actual: "Partial", savings: "₹8,000" },
  { id: "D-2026-020", date: "2026-02-20", train: "KM-003", action: "Deferred", outcome: "Conflict Avoided", aiScore: 61, actual: "Success", savings: "₹41,000" },
  { id: "D-2026-015", date: "2026-02-15", train: "KM-007", action: "Pending", outcome: "Awaiting Sign-off", aiScore: 79, actual: "Pending", savings: "—" },
  { id: "D-2026-010", date: "2026-02-10", train: "KM-002", action: "Inducted", outcome: "On Schedule", aiScore: 87, actual: "Success", savings: "₹15,000" },
];

const simulationScenarios = [
  { id: "s1", name: "Peak Hour Surge", desc: "Simulate 30% passenger increase during morning rush (07:00–09:30)" },
  { id: "s2", name: "Monsoon Disruption", desc: "Model delays and maintenance spikes during Kerala monsoon season" },
  { id: "s3", name: "Fleet Expansion", desc: "Introduce 4 new Series D rakes and optimize scheduling" },
  { id: "s4", name: "Maintenance Crisis", desc: "50% depot capacity reduction — prioritize mission-critical trains" },
];

// ─── UTILITY COMPONENTS ───────────────────────────────────────────────────────
const Badge = ({ children, variant = "default", size = "sm" }) => {
  const variants = {
    default: "bg-blue-100 text-blue-800",
    success: "bg-emerald-100 text-emerald-700",
    warning: "bg-amber-100 text-amber-700",
    danger: "bg-red-100 text-red-700",
    purple: "bg-violet-100 text-violet-700",
    outline: "border border-slate-300 text-slate-600 bg-transparent",
    critical: "bg-red-600 text-white",
    high: "bg-orange-500 text-white",
    medium: "bg-amber-400 text-white",
    low: "bg-slate-400 text-white",
  };
  const sizes = { sm: "px-2 py-0.5 text-xs", md: "px-3 py-1 text-sm" };
  return (
    <span className={`inline-flex items-center font-semibold rounded-full ${variants[variant] || variants.default} ${sizes[size]}`}>
      {children}
    </span>
  );
};

const Card = ({ children, className = "", gradient = false, hover = false }) => (
  <div className={`rounded-2xl bg-white shadow-sm border border-slate-100 ${hover ? "hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer" : ""} ${gradient ? "bg-gradient-to-br" : ""} ${className}`}>
    {children}
  </div>
);

const KPICard = ({ icon, label, value, trend, trendDir = "up", color = "blue", subtitle }) => {
  const colorMap = {
    blue: { bg: "from-blue-600 to-blue-700", light: "bg-blue-50", text: "text-blue-600", icon: "bg-blue-100" },
    teal: { bg: "from-teal-500 to-teal-600", light: "bg-teal-50", text: "text-teal-600", icon: "bg-teal-100" },
    amber: { bg: "from-amber-500 to-amber-600", light: "bg-amber-50", text: "text-amber-600", icon: "bg-amber-100" },
    red: { bg: "from-red-500 to-red-600", light: "bg-red-50", text: "text-red-600", icon: "bg-red-100" },
    purple: { bg: "from-violet-500 to-violet-600", light: "bg-violet-50", text: "text-violet-600", icon: "bg-violet-100" },
  };
  const c = colorMap[color];
  const isPositive = trendDir === "up";
  return (
    <Card hover className="p-5 overflow-hidden relative">
      <div className={`absolute top-0 right-0 w-24 h-24 rounded-bl-[60px] bg-gradient-to-br ${c.bg} opacity-10`} />
      <div className="flex items-start justify-between mb-4">
        <div className={`w-10 h-10 rounded-xl ${c.icon} flex items-center justify-center ${c.text}`}>
          {icon}
        </div>
        {trend && (
          <span className={`text-xs font-bold px-2 py-1 rounded-full ${isPositive ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-600"}`}>
            {isPositive ? "↑" : "↓"} {trend}
          </span>
        )}
      </div>
      <div className="space-y-1">
        <p className="text-sm text-slate-500 font-medium">{label}</p>
        <p className="text-2xl font-black text-slate-800">{value}</p>
        {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
      </div>
    </Card>
  );
};

const Toast = ({ message, type = "info", onClose }) => {
  useEffect(() => { const t = setTimeout(onClose, 3500); return () => clearTimeout(t); }, []);
  const styles = { info: "bg-blue-600", success: "bg-emerald-500", warning: "bg-amber-500", error: "bg-red-500" };
  return (
    <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-xl text-white shadow-2xl ${styles[type]} animate-slide-up max-w-sm`}>
      <span className="text-sm font-medium">{message}</span>
      <button onClick={onClose} className="ml-2 opacity-70 hover:opacity-100 text-lg leading-none">×</button>
    </div>
  );
};

// ─── SIDEBAR ──────────────────────────────────────────────────────────────────
const Sidebar = ({ currentPage, setPage, collapsed, setCollapsed }) => {
  const nav = [
    {
      id: "dashboard", label: "Dashboard", icon: "⬡",
      color: "#60A5FA", activeBg: "rgba(96,165,250,0.18)", dot: "#60A5FA",
    },
    {
      id: "train-data", label: "Train Data", icon: "🚇",
      color: "#34D399", activeBg: "rgba(52,211,153,0.18)", dot: "#34D399",
    },
    {
      id: "induction-list", label: "Induction List", icon: "📋",
      color: "#F472B6", activeBg: "rgba(244,114,182,0.18)", dot: "#F472B6",
    },
    {
      id: "conflicts", label: "Conflicts", icon: "⚠",
      color: "#FB923C", activeBg: "rgba(251,146,60,0.18)", dot: "#FB923C",
    },
    {
      id: "simulations", label: "Simulations", icon: "⚡",
      color: "#A78BFA", activeBg: "rgba(167,139,250,0.18)", dot: "#A78BFA",
    },
   
  ];
  return (
    <aside className={`fixed left-0 top-0 h-full bg-gradient-to-b from-[#0A3359] via-[#0F4C81] to-[#0A3359] flex flex-col z-40 transition-all duration-300 ${collapsed ? "w-16" : "w-60"}`}>
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-white/10">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#00C4B4] to-[#0F4C81] flex items-center justify-center text-white font-black text-sm flex-shrink-0">K</div>
        {!collapsed && (
          <div>
            <div className="text-white font-black text-sm leading-tight">KMRL</div>
            <div className="text-blue-300 text-xs">AI Induction</div>
          </div>
        )}
        <button onClick={() => setCollapsed(!collapsed)} className={`ml-auto text-blue-300 hover:text-white transition-colors ${collapsed ? "mx-auto" : ""}`}>
          {collapsed ? "▶" : "◀"}
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 space-y-1 px-2">
        {nav.map(item => {
          const isActive = currentPage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setPage(item.id)}
              style={isActive ? { backgroundColor: item.activeBg, color: item.color } : {}}
              className={`relative w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 text-left group
                ${isActive ? "font-semibold shadow-inner" : "text-white/50 hover:text-white/90 hover:bg-white/8"}`}
            >
              {/* Colored icon pill */}
              <span
                style={isActive ? { backgroundColor: item.color + "30", color: item.color } : {}}
                className={`text-base w-7 h-7 flex items-center justify-center rounded-lg flex-shrink-0 transition-all duration-150
                  ${!isActive ? "group-hover:bg-white/10" : ""}`}
              >
                {item.icon}
              </span>

              {!collapsed && (
                <span
                  className="text-sm transition-all duration-150"
                  style={isActive ? { color: item.color } : {}}
                >
                  {item.label}
                </span>
              )}

              {!collapsed && isActive && (
                <span
                  className="ml-auto w-2 h-2 rounded-full flex-shrink-0"
                  style={{ backgroundColor: item.dot, boxShadow: `0 0 6px ${item.dot}` }}
                />
              )}

              {/* Left accent bar */}
              {isActive && (
                <span
                  className="absolute left-0 w-1 h-7 rounded-r-full"
                  style={{ backgroundColor: item.color }}
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* Version */}
      {!collapsed && (
        <div className="px-4 py-4 border-t border-white/10 text-xs text-blue-400">
          <div className="font-semibold text-blue-300">v2.4.1 — AI Engine</div>
          <div className="mt-0.5">Model updated Mar 2026</div>
        </div>
      )}
    </aside>
  );
};

// ─── HEADER ───────────────────────────────────────────────────────────────────
const Header = ({ page }) => {
  const titles = {
    "dashboard": ["Dashboard", "System Overview & KPIs"],
    "train-data": ["Train Data", "Fleet Management & Records"],
    "induction-list": ["Induction List", "AI-Ranked Train Prioritization"],
    "conflicts": ["Conflicts", "Detection & Resolution Centre"],
    "simulations": ["Simulations", "What-If Scenario Analysis"],
  };
  const [title, subtitle] = titles[page] || ["KMRL", "AI Planning System"];
  return (
    <header className="h-16 bg-white/80 backdrop-blur-sm border-b border-slate-200 flex items-center justify-between px-6 sticky top-0 z-30">
      <div>
        <h1 className="text-lg font-black text-slate-800">{title}</h1>
        <p className="text-xs text-slate-400">{subtitle}</p>
      </div>
      <div className="flex items-center gap-3">
        <div className="text-right hidden sm:block">
          <div className="text-sm font-semibold text-slate-700">Deepa Nair</div>
          <div className="text-xs text-slate-400">Operations Manager</div>
        </div>
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#0F4C81] to-[#00C4B4] flex items-center justify-center text-white font-bold text-sm">DN</div>
      </div>
    </header>
  );
};

// ─── DASHBOARD ────────────────────────────────────────────────────────────────
const Dashboard = ({ setPage, addToast }) => (
  <div className="space-y-6">
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <KPICard icon={<span className="text-lg">🚇</span>} label="Fleet Availability" value="72%" trend="4.2%" trendDir="up" color="blue" subtitle="18 of 25 trains active" />
      <KPICard icon={<span className="text-lg">🎨</span>} label="Branding Compliance" value="88%" trend="2.1%" trendDir="up" color="teal" subtitle="Ads & wraps status" />
      <KPICard icon={<span className="text-lg">⏱</span>} label="Punctuality Risk" value="24%" trend="6.3%" trendDir="down" color="amber" subtitle="Predicted delays" />
      <KPICard icon={<span className="text-lg">₹</span>} label="Maintenance Cost" value="₹2.4L" trend="₹0.3L" trendDir="down" color="purple" subtitle="This month impact" />
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <Card className="lg:col-span-2 p-5">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-black text-slate-800 text-base">Performance Overview</h3>
          <Badge variant="outline">Last 7 months</Badge>
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={performanceData}>
            <defs>
              <linearGradient id="gradBlue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0F4C81" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#0F4C81" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gradTeal" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#00C4B4" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#00C4B4" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 10px 40px rgba(0,0,0,0.12)" }} />
            <Legend />
            <Area type="monotone" dataKey="accuracy" name="AI Accuracy %" stroke="#0F4C81" fill="url(#gradBlue)" strokeWidth={2.5} dot={{ fill: "#0F4C81", r: 3 }} />
            <Area type="monotone" dataKey="onTime" name="On-Time %" stroke="#00C4B4" fill="url(#gradTeal)" strokeWidth={2.5} dot={{ fill: "#00C4B4", r: 3 }} />
          </AreaChart>
        </ResponsiveContainer>
      </Card>

      <div className="space-y-4">
        {[
          { label: "Next Induction", desc: "KM-001 Aluva Express", sub: "Scheduled 08:30 tomorrow", color: "bg-blue-600", action: "induction-list" },
          { label: "Efficiency Alert", desc: "+12% improvement possible", sub: "Reschedule KM-002 to Slot B", color: "bg-emerald-500", action: "simulations" },
          { label: "Critical Alert", desc: "2 trains need attention", sub: "KM-008 & KM-005 flagged", color: "bg-red-500", action: "conflicts" },
        ].map((item, i) => (
          <Card key={i} hover className="p-4" onClick={() => setPage(item.action)}>
            <div className="flex items-start gap-3">
              <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${item.color}`} />
              <div>
                <p className="text-xs text-slate-400 font-medium">{item.label}</p>
                <p className="text-sm font-bold text-slate-800 mt-0.5">{item.desc}</p>
                <p className="text-xs text-slate-400 mt-0.5">{item.sub}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>

    <Card className="p-5">
      <h3 className="font-black text-slate-800 text-base mb-4">Monthly Maintenance Cost (₹ Lakhs)</h3>
      <ResponsiveContainer width="100%" height={160}>
        <BarChart data={performanceData} barSize={28}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.1)" }} formatter={(v) => [`₹${v}L`, "Cost"]} />
          <Bar dataKey="cost" fill="#0F4C81" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  </div>
);

// ─── TRAIN DATA ───────────────────────────────────────────────────────────────
const TrainData = ({ addToast }) => {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [trains, setTrains] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getTrains()
      .then(res => {
        setTrains(res.data);
        setLoading(false);
      })
      .catch(err => {
        addToast("Failed to load trains from server", "error");
        setLoading(false);
      });
  }, []);

  const filtered = trains.filter(t =>
    (t.name.toLowerCase().includes(search.toLowerCase()) || t.train_id.toLowerCase().includes(search.toLowerCase())) &&
    (filter === "All" || t.status === filter)
  );
  const statusBadge = (s) => ({ Ready: "success", Pending: "warning", Issues: "danger" })[s] || "default";
  const fitnessBadge = (f) => ({ Valid: "success", Expired: "danger", Pending: "warning" })[f] || "default";

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard icon={<span>🚇</span>} label="Total Trains" value="8" color="blue" subtitle="In active fleet" />
        <KPICard icon={<span>✅</span>} label="Valid Certificates" value="5" color="teal" subtitle="Fitness approved" />
        <KPICard icon={<span>🔄</span>} label="In Progress" value="2" color="amber" subtitle="Job cards open" />
        <KPICard icon={<span>⛔</span>} label="Issues" value="3" color="red" subtitle="Need attention" />
      </div>

      <Card className="p-5">
        <div className="flex flex-wrap gap-3 mb-5">
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by ID or name..."
            className="border border-slate-200 rounded-xl px-4 py-2 text-sm w-64 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
          />
          {["All", "Ready", "Pending", "Issues"].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${filter === f ? "bg-[#0F4C81] text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
              {f}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                {["Train ID", "Name", "Fleet", "Fitness Cert.", "Job Card", "Branding Priority", "Mileage (km)", "AI Score", "Status"].map(h => (
                  <th key={h} className="text-left py-3 px-3 text-xs font-bold text-slate-400 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(t => (
                <tr key={t.id} className="border-b border-slate-50 hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 px-3 font-bold text-slate-800">{t.name}</td>
<td className="py-3 px-3 text-slate-500">{t.fleet}</td>
<td className="py-3 px-3"><Badge variant={fitnessBadge(t.fitness)}>{t.fitness}</Badge></td>
<td className="py-3 px-3"><Badge variant={t.job_card === "Completed" ? "success" : t.job_card === "In Progress" ? "warning" : "danger"}>{t.job_card}</Badge></td>
<td className="py-3 px-3"><Badge variant={t.branding === "Critical" ? "critical" : t.branding === "High" ? "high" : t.branding === "Medium" ? "medium" : "low"}>{t.branding}</Badge></td>
<td className="py-3 px-3 text-slate-600">{t.mileage.toLocaleString()}</td>
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full rounded-full bg-gradient-to-r from-[#0F4C81] to-[#00C4B4]" style={{ width: `${t.score}%` }} />
                      </div>
                      <span className="font-bold text-slate-700">{t.score}</span>
                    </div>
                  </td>
                  <td className="py-3 px-3"><Badge variant={statusBadge(t.status)}>{t.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

// ─── INDUCTION LIST ───────────────────────────────────────────────────────────
const InductionList = ({ addToast }) => {
  const sorted = [...trainData].sort((a, b) => b.score - a.score);
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard icon={<span>🏆</span>} label="Top Priority" value={sorted[0].id} color="blue" subtitle={sorted[0].name} />
        <KPICard icon={<span>✅</span>} label="Ready to Induct" value="5" color="teal" subtitle="Score ≥ 80" />
        <KPICard icon={<span>⏳</span>} label="Pending Review" value="2" color="amber" subtitle="Score 60–79" />
        <KPICard icon={<span>🚫</span>} label="Blocked" value="1" color="red" subtitle="Score < 60" />
      </div>

      <Card className="p-5">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-black text-slate-800">AI-Ranked Induction Priority</h3>
          <div className="flex items-center gap-2 text-xs text-slate-400 bg-blue-50 text-blue-600 px-3 py-1.5 rounded-lg font-medium">
            <span>🤖</span> Scores updated 3 min ago
          </div>
        </div>

        <div className="space-y-3">
          {sorted.map((t, i) => (
            <div key={t.id} className={`flex items-center gap-4 p-4 rounded-xl border transition-all hover:shadow-sm ${i === 0 ? "border-blue-200 bg-blue-50/50" : "border-slate-100 bg-white hover:border-slate-200"}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-black flex-shrink-0 ${i === 0 ? "bg-[#0F4C81] text-white" : i < 3 ? "bg-slate-700 text-white" : "bg-slate-100 text-slate-500"}`}>
                {i + 1}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-black text-slate-800">{t.name}</span>
                  <span className="font-mono text-xs text-slate-400">{t.id}</span>
                  {i === 0 && <Badge variant="success" size="sm">Recommended</Badge>}
                </div>
                <div className="flex items-center gap-3 mt-1 flex-wrap">
                  <Badge variant={t.fitness === "Valid" ? "success" : t.fitness === "Expired" ? "danger" : "warning"}>Cert: {t.fitness}</Badge>
                  <Badge variant={t.jobCard === "Completed" ? "success" : "warning"}>{t.jobCard}</Badge>
                  <span className="text-xs text-slate-400">{t.mileage.toLocaleString()} km</span>
                  <span className="text-xs text-slate-400">Fleet: {t.fleet}</span>
                </div>
              </div>

              <div className="text-right flex-shrink-0">
                <div className="text-2xl font-black" style={{ color: t.score >= 85 ? "#0F4C81" : t.score >= 70 ? "#F59E0B" : "#EF4444" }}>{t.score}</div>
                <div className="text-xs text-slate-400">AI Score</div>
              </div>

              <button
                onClick={() => addToast(`Induction scheduled for ${t.name}`, "success")}
                disabled={t.score < 60}
                className={`px-4 py-2 rounded-xl text-sm font-bold transition-all flex-shrink-0 ${t.score >= 60 ? "bg-[#0F4C81] text-white hover:bg-[#1A6BB5] active:scale-95" : "bg-slate-100 text-slate-400 cursor-not-allowed"}`}>
                Schedule
              </button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

// ─── CONFLICTS ────────────────────────────────────────────────────────────────
const Conflicts = ({ addToast }) => {
  const critical = conflicts.filter(c => c.impact === "Critical").length;
  const warnings = conflicts.filter(c => c.impact === "High").length;
  const impactBadge = (imp) => ({ Critical: "critical", High: "high", Medium: "medium", Low: "low" })[imp] || "default";
  const [resolved, setResolved] = useState([]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KPICard icon={<span>🔴</span>} label="Critical Alerts" value={critical} color="red" subtitle="Immediate action needed" />
        <KPICard icon={<span>🟡</span>} label="Warnings" value={warnings} color="amber" subtitle="Review within 24h" />
        <KPICard icon={<span>🚇</span>} label="Affected Trains" value="4" color="blue" subtitle="Across all conflict types" />
      </div>

      <div className="space-y-4">
        {conflicts.map(c => (
          <Card key={c.id} className={`p-5 border-l-4 ${c.impact === "Critical" ? "border-l-red-500" : c.impact === "High" ? "border-l-orange-400" : c.impact === "Medium" ? "border-l-amber-400" : "border-l-slate-300"}`}>
            <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-black text-slate-800">{c.type}</span>
                  <Badge variant={impactBadge(c.impact)}>{c.impact}</Badge>
                  <Badge variant="outline">{c.category}</Badge>
                  {resolved.includes(c.id) && <Badge variant="success">Resolved</Badge>}
                </div>
                <p className="text-xs text-slate-400 mt-1">Train: <span className="font-bold text-blue-700">{c.train}</span> · {c.timestamp}</p>
              </div>
              <span className="font-mono text-xs text-slate-400">{c.id}</span>
            </div>
            <p className="text-sm text-slate-600 mb-3">{c.details}</p>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex-1 bg-slate-50 rounded-lg p-3 text-xs text-slate-500">
                <span className="font-bold text-slate-700">💡 Resolution: </span>{c.resolution}
              </div>
              {!resolved.includes(c.id) && (
                <button
                  onClick={() => { setResolved(r => [...r, c.id]); addToast(`Conflict ${c.id} marked resolved`, "success"); }}
                  className="px-4 py-2 bg-emerald-500 text-white rounded-xl text-sm font-bold hover:bg-emerald-600 active:scale-95 transition-all">
                  Mark Resolved
                </button>
              )}
            </div>
          </Card>
        ))}
      </div>

      <Card className="p-5">
        <h3 className="font-black text-slate-800 mb-4">Resolution Performance</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Avg Resolution Time", value: "2.3h" },
            { label: "Auto-Resolved", value: "67%" },
            { label: "Escalated", value: "3" },
            { label: "This Month", value: "18 resolved" },
          ].map((m, i) => (
            <div key={i} className="text-center bg-slate-50 rounded-xl p-3">
              <div className="text-xl font-black text-slate-800">{m.value}</div>
              <div className="text-xs text-slate-400 mt-1">{m.label}</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

// ─── SIMULATIONS ─────────────────────────────────────────────────────────────
const Simulations = ({ addToast }) => {
  const [selected, setSelected] = useState(null);
  const [failures, setFailures] = useState(2);
  const [cleaning, setCleaningSlots] = useState(4);
  const [maintenance, setMaintenance] = useState(75);
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState(null);

  const runSim = () => {
    setRunning(true);
    setTimeout(() => {
      setRunning(false);
      setResults({
        availability: Math.max(55, 72 - failures * 4 + (cleaning - 4) * 2).toFixed(0),
        onTime: Math.max(60, 88 - failures * 3 + (maintenance - 75) * 0.1).toFixed(0),
        cost: (2.4 + failures * 0.3 - (maintenance - 75) * 0.01).toFixed(1),
        recommendations: [
          "Prioritize KM-001 and KM-004 for first two slots",
          "Defer KM-008 until certificate renewal",
          `${failures > 2 ? "Activate contingency rake from depot" : "Current fleet sufficient"}`,
          `Adjust cleaning window to ${cleaning + 1} slots for optimal coverage`,
        ],
      });
      addToast("Simulation complete!", "success");
    }, 1800);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-5">
          <h3 className="font-black text-slate-800 mb-4">Predefined Scenarios</h3>
          <div className="space-y-3">
            {simulationScenarios.map(s => (
              <div
                key={s.id}
                onClick={() => { setSelected(s.id); addToast(`Scenario "${s.name}" loaded`, "info"); }}
                className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${selected === s.id ? "border-blue-500 bg-blue-50" : "border-slate-100 hover:border-slate-300"}`}>
                <div className="font-bold text-slate-800 text-sm">{s.name}</div>
                <div className="text-xs text-slate-400 mt-1">{s.desc}</div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="font-black text-slate-800 mb-4">Custom Parameters</h3>
          {[
            { label: "Train Failures", val: failures, set: setFailures, min: 0, max: 8, color: "#EF4444" },
            { label: "Cleaning Slots", val: cleaning, set: setCleaningSlots, min: 1, max: 10, color: "#0F4C81" },
            { label: "Maintenance Capacity (%)", val: maintenance, set: setMaintenance, min: 25, max: 100, color: "#00C4B4" },
          ].map(({ label, val, set, min, max, color }) => (
            <div key={label} className="mb-5">
              <div className="flex justify-between text-sm mb-2">
                <span className="font-semibold text-slate-700">{label}</span>
                <span className="font-black" style={{ color }}>{val}{label.includes("%") ? "%" : ""}</span>
              </div>
              <input type="range" min={min} max={max} value={val} onChange={e => set(+e.target.value)}
                className="w-full h-2 rounded-full appearance-none cursor-pointer accent-blue-600" />
            </div>
          ))}

          <button
            onClick={runSim}
            disabled={running}
            className="w-full py-3 bg-gradient-to-r from-[#0F4C81] to-[#00C4B4] text-white rounded-xl font-bold text-sm hover:opacity-90 active:scale-98 transition-all mt-2 flex items-center justify-center gap-2">
            {running ? (<><span className="animate-spin">⟳</span> Running Simulation...</>) : "⚡ Run Simulation"}
          </button>
        </Card>
      </div>

      {results && (
        <div className="space-y-4">
          <Card className="p-5 bg-gradient-to-r from-blue-50 to-teal-50 border-blue-100">
            <h3 className="font-black text-slate-800 mb-4">📊 Simulation Results</h3>
            <div className="grid grid-cols-3 gap-4 mb-5">
              {[
                { label: "Projected Availability", value: `${results.availability}%`, color: "text-blue-700" },
                { label: "Projected On-Time", value: `${results.onTime}%`, color: "text-teal-700" },
                { label: "Projected Cost", value: `₹${results.cost}L`, color: "text-slate-700" },
              ].map((r, i) => (
                <div key={i} className="text-center bg-white rounded-xl p-3 shadow-sm">
                  <div className={`text-2xl font-black ${r.color}`}>{r.value}</div>
                  <div className="text-xs text-slate-400 mt-1">{r.label}</div>
                </div>
              ))}
            </div>
            <div>
              <div className="font-bold text-slate-700 text-sm mb-2">🤖 AI Recommendations:</div>
              <div className="space-y-2">
                {results.recommendations.map((r, i) => (
                  <div key={i} className="flex items-start gap-2 text-sm text-slate-600">
                    <span className="text-blue-500 mt-0.5">→</span>{r}
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

 const History = ({ addToast }) => {
   return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard icon={<span>🎯</span>} label="AI Accuracy" value="94%" trend="3%" trendDir="up" color="blue" subtitle="Predictions vs outcomes" />
        <KPICard icon={<span>⚡</span>} label="Avg Decision Time" value="4.2s" trend="0.8s" trendDir="down" color="teal" subtitle="AI response speed" />
        <KPICard icon={<span>✅</span>} label="Successful Decisions" value="87" color="purple" subtitle="All time" />
        <KPICard icon={<span>💰</span>} label="Total Savings" value="₹3.2L" trend="₹0.4L" trendDir="up" color="amber" subtitle="Cost avoidance" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-5">
          <h3 className="font-black text-slate-800 mb-4">AI Accuracy Over Time</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <YAxis domain={[70, 100]} tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.1)" }} />
              <Line type="monotone" dataKey="accuracy" stroke="#0F4C81" strokeWidth={2.5} dot={{ fill: "#0F4C81", r: 4 }} name="Accuracy %" />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-5">
          <h3 className="font-black text-slate-800 mb-4">Trains Inducted Per Month</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={performanceData} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.1)" }} />
              <Bar dataKey="trains" fill="#00C4B4" radius={[6, 6, 0, 0]} name="Trains" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <h3 className="font-black text-slate-800">Decision Records</h3>
          <div className="flex gap-2">
            <button onClick={() => exportData("csv")} className="px-4 py-2 border border-slate-200 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors flex items-center gap-1.5">
              <span>⬇</span> CSV
            </button>
            <button onClick={() => exportData("json")} className="px-4 py-2 border border-slate-200 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors flex items-center gap-1.5">
              <span>⬇</span> JSON
            </button>
          </div>
        </div>
        {loading && <p className="text-center text-slate-400 py-8">Loading trains...</p>}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                {["Decision ID", "Date", "Train", "Action", "Outcome", "AI Score", "Result", "Savings"].map(h => (
                  <th key={h} className="text-left py-3 px-3 text-xs font-bold text-slate-400 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {historyDecisions.map(d => (
                <tr key={d.id} className="border-b border-slate-50 hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 px-3 font-mono text-xs text-blue-700 font-bold">{d.id}</td>
                  <td className="py-3 px-3 text-slate-500">{d.date}</td>
                  <td className="py-3 px-3 font-bold text-slate-800">{d.train}</td>
                  <td className="py-3 px-3"><Badge variant={d.action === "Inducted" ? "success" : d.action === "Deferred" ? "warning" : "outline"}>{d.action}</Badge></td>
                  <td className="py-3 px-3 text-slate-600 text-xs">{d.outcome}</td>
                  <td className="py-3 px-3 font-black text-slate-700">{d.aiScore}</td>
                  <td className="py-3 px-3"><Badge variant={d.actual === "Success" ? "success" : d.actual === "Partial" ? "warning" : "outline"}>{d.actual}</Badge></td>
                  <td className="py-3 px-3 font-semibold text-emerald-600">{d.savings}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="p-5 bg-gradient-to-br from-slate-800 to-[#0F4C81] text-white">
        <h3 className="font-black text-lg mb-4">🤖 ML Model Insights</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: "Top Prediction Feature", value: "Fitness Certificate Status", weight: "34%" },
            { label: "Second Feature", value: "Cumulative Mileage", weight: "22%" },
            { label: "Third Feature", value: "Job Card Completion", weight: "18%" },
          ].map((m, i) => (
            <div key={i} className="bg-white/10 rounded-xl p-4">
              <div className="text-blue-200 text-xs mb-1">Feature #{i + 1}</div>
              <div className="font-bold text-sm mb-1">{m.value}</div>
              <div className="text-2xl font-black text-[#00C4B4]">{m.weight}</div>
              <div className="text-blue-300 text-xs">Model weight</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );

};
// ─── APP SHELL ────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [toasts, setToasts] = useState([]);

  const addToast = (message, type = "info") => {
    const id = Date.now();
    setToasts(t => [...t, { id, message, type }]);
  };
  const removeToast = (id) => setToasts(t => t.filter(x => x.id !== id));

  const sidebarW = collapsed ? "4rem" : "15rem";

  const pageComponents = {
    "dashboard": <Dashboard setPage={setPage} addToast={addToast} />,
    "train-data": <TrainData addToast={addToast} />,
    "induction-list": <InductionList addToast={addToast} />,
    "conflicts": <Conflicts addToast={addToast} />,
    "simulations": <Simulations addToast={addToast} />,
  };

  return (
    <div className="min-h-screen bg-[#F0F4F8] font-sans">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;700&display=swap');
        * { font-family: 'DM Sans', sans-serif; }
        .font-mono { font-family: 'JetBrains Mono', monospace; }
        @keyframes slide-up { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        .animate-slide-up { animation: slide-up 0.3s ease; }
        @keyframes spin { to { transform: rotate(360deg); } }
        .animate-spin { animation: spin 1s linear infinite; }
        input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 18px; height: 18px; border-radius: 50%; background: #0F4C81; cursor: pointer; box-shadow: 0 2px 8px rgba(15,76,129,0.4); }
      `}</style>

      <Sidebar currentPage={page} setPage={setPage} collapsed={collapsed} setCollapsed={setCollapsed} />

      <div style={{ marginLeft: sidebarW, transition: "margin-left 0.3s ease" }} className="min-h-screen flex flex-col">
        <Header page={page} />
        <main className="flex-1 p-6 max-w-7xl">
          {pageComponents[page]}
        </main>
      </div>

      {toasts.map(t => (
        <Toast key={t.id} message={t.message} type={t.type} onClose={() => removeToast(t.id)} />
      ))}
    </div>
  );
}
