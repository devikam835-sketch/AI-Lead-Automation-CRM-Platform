import React from 'react';
import { useApp } from '../../context/AppContext';
import { motion } from 'framer-motion';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import { 
  Mail, 
  UserCheck, 
  CalendarDays, 
  Sparkles, 
  ArrowUpRight, 
  ArrowDownRight,
  Brain,
  Activity,
  Play,
  ArrowRight
} from 'lucide-react';
import toast from 'react-hot-toast';
import ApiState from '../../components/ApiState';
import { formatPercentChange, isPositiveChange } from '../../utils/metrics';

const AdminDashboard = () => {
  const { 
    notifications, 
    runSimulation, 
    isSimulating, 
    simulationStatus,
    dashboardMetrics,
    dashboardData,
    analyticsData,
    leads,
    apiLoading,
    apiError,
    refreshFromApi,
  } = useApp();

  const sampleLead = leads[0];

  const analyticsDaily = analyticsData?.daily || dashboardData?.analyticsDaily || [];
  const intentBreakdown = analyticsData?.intentBreakdown || dashboardData?.intentBreakdown || [];
  const weekly = analyticsData?.weekly || [];

  const currentWeek = weekly[weekly.length - 1];
  const previousWeek = weekly[weekly.length - 2];

  const totalEmails = dashboardMetrics?.totalEmails ?? 0;
  const totalLeads = dashboardMetrics?.totalLeads ?? 0;
  const bookedMeetings = dashboardMetrics?.bookedMeetings ?? 0;
  const aiAccuracy = dashboardMetrics?.aiAccuracy ?? analyticsData?.aiAccuracy ?? 0;

  const cardVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 90 } }
  };

  const metrics = [
    { 
      title: "Emails Received", 
      value: totalEmails, 
      change: formatPercentChange(currentWeek?.received, previousWeek?.received), 
      isUp: isPositiveChange(currentWeek?.received, previousWeek?.received), 
      desc: "Compared to last week", 
      icon: Mail, 
      color: "text-primary bg-primary/10" 
    },
    { 
      title: "Qualified Leads", 
      value: totalLeads, 
      change: formatPercentChange(currentWeek?.qualified, previousWeek?.qualified), 
      isUp: isPositiveChange(currentWeek?.qualified, previousWeek?.qualified), 
      desc: "High score > 70 qualified", 
      icon: UserCheck, 
      color: "text-emerald-500 bg-emerald-500/10" 
    },
    { 
      title: "Meetings Booked", 
      value: bookedMeetings, 
      change: formatPercentChange(currentWeek?.meetings, previousWeek?.meetings), 
      isUp: isPositiveChange(currentWeek?.meetings, previousWeek?.meetings), 
      desc: "Via automated scheduler", 
      icon: CalendarDays, 
      color: "text-accent bg-accent/10" 
    },
    { 
      title: "AI Intent Accuracy", 
      value: `${aiAccuracy}%`, 
      change: "+0.2%", 
      isUp: true, 
      desc: "Classification rating", 
      icon: Brain, 
      color: "text-purple-500 bg-purple-500/10" 
    }
  ];

  return (
    <ApiState loading={apiLoading} error={apiError} onRetry={refreshFromApi}>
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Activity className="text-primary dark:text-accent animate-pulse" size={22} />
            <span>Admin Control Panel</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Analyze AI-driven customer conversions and background workflow configurations.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isSimulating && (
            <div className="flex items-center gap-1.5 px-3 py-1 bg-accent/10 border border-accent/20 rounded-full text-[10px] font-bold text-accent animate-pulse">
              <span className="w-1.5 h-1.5 bg-accent rounded-full animate-ping" />
              <span>n8n simulation run active</span>
            </div>
          )}
          <button 
            onClick={() => {
              runSimulation();
              toast.success("Simulation triggered: check Inbox and Notifications shortly!");
            }}
            disabled={isSimulating}
            className="flex items-center gap-2 px-4 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 text-xs font-bold rounded-xl shadow-sm transition-all disabled:opacity-50"
          >
            <Play size={14} className="fill-current" />
            <span>{isSimulating ? 'Processing...' : 'Run Outreach Simulator'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div 
              key={card.title}
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              transition={{ delay: i * 0.05 }}
              className="glassmorphism-card rounded-2xl p-5 border border-slate-200 dark:border-slate-800/80 flex items-start justify-between"
            >
              <div className="space-y-3">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500">{card.title}</span>
                <div>
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white leading-none">{card.value}</h3>
                  <div className="flex items-center gap-1.5 mt-1.5">
                    <span className={`text-[10px] font-bold flex items-center ${card.isUp ? 'text-success' : 'text-danger'}`}>
                      {card.isUp ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                      {card.change}
                    </span>
                    <span className="text-[10px] text-slate-400">{card.desc}</span>
                  </div>
                </div>
              </div>
              <div className={`p-2.5 rounded-xl ${card.color}`}>
                <Icon size={20} />
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glassmorphism-card rounded-2xl p-6 border border-slate-200 dark:border-slate-800/80 lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Outreach Engagement Volume</h3>
              <p className="text-[10px] text-slate-400 mt-0.5">Live monitoring of inbound inquiries vs. qualified meeting leads.</p>
            </div>
            <div className="flex items-center gap-3 text-[10px] font-semibold text-slate-500">
              <span className="flex items-center gap-1"><span className="w-2 h-2 bg-primary rounded-full" /> Inbound</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 bg-emerald-500 rounded-full" /> Qualified</span>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analyticsDaily} margin={{ top: 10, right: 5, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRecv" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorQual" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22C55E" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#22C55E" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" className="dark:stroke-slate-800" />
                <XAxis dataKey="day" tick={{ fontSize: 9 }} stroke="#94A3B8" />
                <YAxis tick={{ fontSize: 9 }} stroke="#94A3B8" />
                <Tooltip 
                  contentStyle={{ 
                    background: '#1E293B', 
                    border: 'none', 
                    borderRadius: '8px', 
                    fontSize: '11px',
                    color: '#F8FAFC'
                  }} 
                />
                <Area type="monotone" dataKey="received" stroke="#2563EB" strokeWidth={2} fillOpacity={1} fill="url(#colorRecv)" />
                <Area type="monotone" dataKey="qualified" stroke="#22C55E" strokeWidth={2} fillOpacity={1} fill="url(#colorQual)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glassmorphism-card rounded-2xl p-6 border border-slate-200 dark:border-slate-800/80 space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">AI Intent Classification</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Sentiment categorization percentage metrics.</p>
          </div>
          <div className="h-44 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={intentBreakdown}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {intentBreakdown.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    background: '#1E293B', 
                    border: 'none', 
                    borderRadius: '8px', 
                    fontSize: '10px',
                    color: '#F8FAFC'
                  }} 
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2 pt-2">
            {intentBreakdown.map((item) => (
              <div key={item.name} className="flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-slate-600 dark:text-slate-400 font-semibold">{item.name}</span>
                </div>
                <span className="font-bold text-slate-800 dark:text-slate-200">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glassmorphism-card rounded-2xl p-6 border border-slate-200 dark:border-slate-800/80 lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Active Pipeline logs</h3>
              <p className="text-[10px] text-slate-400 mt-0.5">Logs recorded by the n8n background webhook handler.</p>
            </div>
            <span className="text-[9px] px-2 py-0.5 bg-success/15 text-success border border-success/20 font-extrabold rounded-md flex items-center gap-1 uppercase tracking-wider">
              <span className="w-1 h-1 bg-success rounded-full animate-ping" /> Live Log
            </span>
          </div>

          <div className="space-y-4 max-h-[260px] overflow-y-auto pr-2">
            {notifications.slice(0, 5).map((log, index) => (
              <div key={log.id} className="flex gap-3 text-xs">
                <div className="flex flex-col items-center">
                  <div className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[10px] font-bold text-slate-500">
                    {index + 1}
                  </div>
                  {index < notifications.slice(0, 5).length - 1 && (
                    <div className="w-0.5 h-10 bg-slate-100 dark:bg-slate-800 my-1" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-800 dark:text-slate-200">{log.title}</span>
                    <span className="text-[9px] text-slate-400">{log.time}</span>
                  </div>
                  <p className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5 leading-relaxed">{log.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glassmorphism-card rounded-2xl p-6 border border-slate-200 dark:border-slate-800/80 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Sparkles size={16} className="text-accent" />
              <span>Connect n8n Workflows</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Our frontend is designed for seamless API connection. Each interface card binds to REST parameters exposed by your n8n workflow triggers.
            </p>
            <div className="bg-slate-100 dark:bg-slate-950/60 rounded-xl p-3 border border-slate-200 dark:border-slate-800 font-mono text-[10px] text-slate-500 dark:text-slate-400">
              <div className="text-accent font-bold">// Live webhook endpoint</div>
              <div>POST /api/webhooks/n8n/</div>
              <div>{"{"}</div>
              <div className="pl-3">"event": "google_sheets_sync",</div>
              <div className="pl-3">"email": "{sampleLead?.email || 'lead@example.com'}",</div>
              <div className="pl-3">"score": {sampleLead?.leadScore ?? dashboardMetrics?.aiAccuracy ?? 0}</div>
              <div>{"}"}</div>
            </div>
          </div>

          <button 
            onClick={(e) => {
              e.preventDefault();
              refreshFromApi();
              toast.success("Opening developer documentation details...");
            }}
            className="flex items-center justify-between text-xs text-primary dark:text-accent font-bold hover:underline group"
          >
            <span>Read integration guide</span>
            <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </div>
    </div>
    </ApiState>
  );
};

export default AdminDashboard;
