import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, Legend, LineChart, Line
} from 'recharts';
import { 
  BarChart3, 
  Mail, 
  Calendar, 
  ArrowUpRight, 
  MousePointerClick,
} from 'lucide-react';
import ApiState from '../../components/ApiState';
import { formatPercentChange } from '../../utils/metrics';

const Analytics = () => {
  const { analyticsData, apiLoading, apiError, refreshFromApi } = useApp();
  const [timeframe, setTimeframe] = useState('daily');

  const chartData = timeframe === 'daily'
    ? (analyticsData?.daily || [])
    : (analyticsData?.weekly || []);
  const xAxisKey = timeframe === 'daily' ? 'day' : 'week';
  const totals = timeframe === 'daily'
    ? analyticsData?.dailyTotals
    : analyticsData?.weeklyTotals;
  const intentBreakdown = analyticsData?.intentBreakdown || [];
  const aiAccuracy = analyticsData?.aiAccuracy ?? 0;

  const weekly = analyticsData?.weekly || [];
  const currentWeek = weekly[weekly.length - 1];
  const previousWeek = weekly[weekly.length - 2];

  const accuracyChartData = (analyticsData?.daily || []).map((d) => ({
    ...d,
    accuracy: aiAccuracy,
  }));

  const stats = [
    { label: "Emails Received", value: String(totals?.received ?? 0), change: formatPercentChange(currentWeek?.received, previousWeek?.received), icon: Mail },
    { label: "Interested Leads", value: String(totals?.qualified ?? 0), change: formatPercentChange(currentWeek?.qualified, previousWeek?.qualified), icon: MousePointerClick },
    { label: "Meetings Confirmed", value: String(totals?.meetings ?? 0), change: formatPercentChange(currentWeek?.meetings, previousWeek?.meetings), icon: Calendar }
  ];

  return (
    <ApiState loading={apiLoading} error={apiError} onRetry={refreshFromApi}>
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BarChart3 className="text-primary dark:text-accent" size={22} />
            <span>Interactive Platform Analytics</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Real-time charts illustrating inbox classifications, qualification percentages, and conversion pipelines.
          </p>
        </div>

        <div className="bg-slate-100 dark:bg-slate-800 p-1.5 rounded-xl border border-slate-200 dark:border-slate-700/80 flex items-center gap-1">
          <button
            onClick={() => setTimeframe('daily')}
            className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${timeframe === 'daily' ? 'bg-primary text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}
          >
            Daily Log
          </button>
          <button
            onClick={() => setTimeframe('weekly')}
            className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${timeframe === 'weekly' ? 'bg-primary text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}
          >
            Weekly Log
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="glassmorphism-card rounded-2xl p-5 border border-slate-200 dark:border-slate-800/80 flex items-center justify-between text-left">
              <div className="space-y-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{s.label}</span>
                <div className="flex items-baseline gap-2">
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white">{s.value}</h3>
                  <span className="text-[10px] text-success font-bold flex items-center gap-0.5">
                    <ArrowUpRight size={10} /> {s.change}
                  </span>
                </div>
              </div>
              <div className="p-2.5 bg-primary/10 text-primary dark:text-accent rounded-xl">
                <Icon size={18} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glassmorphism-card rounded-2xl p-6 border border-slate-200 dark:border-slate-800/80 space-y-4">
          <div className="flex items-center justify-between text-left">
            <div>
              <h3 className="text-xs font-bold text-slate-950 dark:text-white uppercase tracking-wider">Outreach Growth Area</h3>
              <p className="text-[10px] text-slate-400">Total inbounds compared to qualified leads over timeframe.</p>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 5, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorAreaRecv" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorAreaQual" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22C55E" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#22C55E" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" className="dark:stroke-slate-800" />
                <XAxis dataKey={xAxisKey} tick={{ fontSize: 9 }} stroke="#94A3B8" />
                <YAxis tick={{ fontSize: 9 }} stroke="#94A3B8" />
                <Tooltip contentStyle={{ background: '#1E293B', border: 'none', borderRadius: '8px', fontSize: '10px', color: '#F8FAFC' }} />
                <Legend wrapperStyle={{ fontSize: 10, paddingTop: 10 }} />
                <Area type="monotone" name="Inbound Messages" dataKey="received" stroke="#2563EB" strokeWidth={2.5} fillOpacity={1} fill="url(#colorAreaRecv)" />
                <Area type="monotone" name="Qualified Leads" dataKey="qualified" stroke="#22C55E" strokeWidth={2.5} fillOpacity={1} fill="url(#colorAreaQual)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glassmorphism-card rounded-2xl p-6 border border-slate-200 dark:border-slate-800/80 space-y-4">
          <div className="flex items-center justify-between text-left">
            <div>
              <h3 className="text-xs font-bold text-slate-950 dark:text-white uppercase tracking-wider">Outreach Conversion Rates</h3>
              <p className="text-[10px] text-slate-400">Total inbounds compared to booked calendar demo syncs.</p>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 5, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" className="dark:stroke-slate-800" />
                <XAxis dataKey={xAxisKey} tick={{ fontSize: 9 }} stroke="#94A3B8" />
                <YAxis tick={{ fontSize: 9 }} stroke="#94A3B8" />
                <Tooltip contentStyle={{ background: '#1E293B', border: 'none', borderRadius: '8px', fontSize: '10px', color: '#F8FAFC' }} />
                <Legend wrapperStyle={{ fontSize: 10, paddingTop: 10 }} />
                <Bar name="Replies Received" dataKey="replies" fill="#38BDF8" radius={[4, 4, 0, 0]} />
                <Bar name="Meetings Scheduled" dataKey="meetings" fill="#22C55E" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glassmorphism-card rounded-2xl p-6 border border-slate-200 dark:border-slate-800/80 space-y-4 text-left">
          <div>
            <h3 className="text-xs font-bold text-slate-950 dark:text-white uppercase tracking-wider">Intent Distribution Breakdown</h3>
            <p className="text-[10px] text-slate-400">Analysis breakdown of inbound messages sentiment tags.</p>
          </div>
          
          <div className="h-44 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={intentBreakdown}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={65}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {intentBreakdown.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: '#1E293B', border: 'none', borderRadius: '8px', fontSize: '10px', color: '#F8FAFC' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          
          <div className="grid grid-cols-2 gap-2 text-[10px]">
            {intentBreakdown.map(item => (
              <div key={item.name} className="flex items-center gap-1.5 font-medium">
                <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-slate-500 truncate">{item.name}: <strong>{item.value}%</strong></span>
              </div>
            ))}
          </div>
        </div>

        <div className="glassmorphism-card rounded-2xl p-6 border border-slate-200 dark:border-slate-800/80 lg:col-span-2 space-y-4 text-left">
          <div>
            <h3 className="text-xs font-bold text-slate-950 dark:text-white uppercase tracking-wider">AI Accuracy rating trend</h3>
            <p className="text-[10px] text-slate-400">Monitors the consistency score of intent classifications.</p>
          </div>

          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={accuracyChartData} margin={{ top: 10, right: 5, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" className="dark:stroke-slate-800" />
                <XAxis dataKey="day" tick={{ fontSize: 9 }} stroke="#94A3B8" />
                <YAxis domain={[90, 100]} tick={{ fontSize: 9 }} stroke="#94A3B8" />
                <Tooltip contentStyle={{ background: '#1E293B', border: 'none', borderRadius: '8px', fontSize: '10px', color: '#F8FAFC' }} />
                <Line type="monotone" name="Intent Accuracy %" dataKey="accuracy" stroke="#A855F7" strokeWidth={3} dot={{ stroke: '#A855F7', strokeWidth: 2, r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
    </ApiState>
  );
};

export default Analytics;
