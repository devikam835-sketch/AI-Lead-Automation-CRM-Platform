import React from 'react';
import { useApp } from '../../context/AppContext';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Users, 
  CalendarDays, 
  Sparkles, 
  Clock, 
  ArrowRight, 
  Video, 
  MonitorPlay,
  Play
} from 'lucide-react';
import toast from 'react-hot-toast';
import ApiState from '../../components/ApiState';

const ClientDashboard = () => {
  const { leads, meetings, runSimulation, isSimulating, dashboardMetrics, apiLoading, apiError, refreshFromApi } = useApp();

  const qualifiedLeadsCount = dashboardMetrics?.totalLeads ?? leads.length;
  const upcomingMeetings = meetings.filter(m => m.status === 'Confirmed');

  return (
    <ApiState loading={apiLoading} error={apiError} onRetry={refreshFromApi}>
    <div className="space-y-6 text-left">
      {/* Client Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span>Client Workspace Overview</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Track qualified sales lead schedules and upcoming calendar meetings.
          </p>
        </div>

        {/* Simulator Widget */}
        <button
          onClick={() => {
            runSimulation();
            toast.success("Simulation triggered: qualified lead incoming shortly!");
          }}
          disabled={isSimulating}
          className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary-light text-white text-xs font-bold rounded-xl shadow-sm transition-all disabled:opacity-50"
        >
          <Play size={14} className="fill-current" />
          <span>{isSimulating ? 'Simulating n8n...' : 'Simulate Inbound Lead'}</span>
        </button>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {/* Metric 1 */}
        <div className="glassmorphism-card rounded-2xl p-5 border border-slate-200 dark:border-slate-800/80 flex items-start justify-between">
          <div className="space-y-3">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500">Qualified Leads</span>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white leading-none">{qualifiedLeadsCount}</h3>
            <p className="text-[10px] text-slate-400">Total qualified leads matching threshold.</p>
          </div>
          <div className="p-2.5 bg-emerald-500/10 text-emerald-500 rounded-xl">
            <Users size={18} />
          </div>
        </div>

        {/* Metric 2 */}
        <div className="glassmorphism-card rounded-2xl p-5 border border-slate-200 dark:border-slate-800/80 flex items-start justify-between">
          <div className="space-y-3">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500">Booked Demo Calls</span>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white leading-none">{upcomingMeetings.length}</h3>
            <p className="text-[10px] text-slate-400">Confirmed scheduling calendar events.</p>
          </div>
          <div className="p-2.5 bg-primary/10 text-primary dark:text-accent rounded-xl">
            <CalendarDays size={18} />
          </div>
        </div>

        {/* Metric 3 */}
        <div className="glassmorphism-card rounded-2xl p-5 border border-slate-200 dark:border-slate-800/80 flex items-start justify-between">
          <div className="space-y-3">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500">Uptime SLA Status</span>
            <h3 className="text-2xl font-black text-success leading-none">99.9%</h3>
            <p className="text-[10px] text-slate-400">Active background webhooks connections.</p>
          </div>
          <div className="p-2.5 bg-success/10 text-success rounded-xl">
            <Sparkles size={18} />
          </div>
        </div>
      </div>

      {/* Main layout splitting: Today's meetings vs Automation details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Meetings Calendar events */}
        <div className="glassmorphism-card rounded-2xl p-6 border border-slate-200 dark:border-slate-800/80 lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-850 dark:text-white">Upcoming Consultations</h3>
            <Link to="/client/meetings" className="text-xs text-primary dark:text-accent font-semibold hover:underline">View Calendar</Link>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {upcomingMeetings.map((meet) => (
              <div key={meet.id} className="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-xs">
                <div className="space-y-1 min-w-0">
                  <h4 className="font-bold text-slate-850 dark:text-white truncate">{meet.title}</h4>
                  <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-400">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{meet.date} • {meet.time}</span>
                    <span>•</span>
                    <span>Platform: {meet.type}</span>
                  </div>
                </div>
                
                <a 
                  href={meet.link} 
                  target="_blank" 
                  rel="noreferrer"
                  onClick={() => toast.success("Opening mock conference sync link...")}
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 dark:bg-slate-800 hover:bg-slate-850 dark:hover:bg-slate-700 text-white rounded-xl text-[10px] font-bold shadow-sm transition-all"
                >
                  <Video size={12} />
                  <span>Join Call</span>
                </a>
              </div>
            ))}
          </div>
        </div>

        {/* Automation Status log */}
        <div className="glassmorphism-card rounded-2xl p-6 border border-slate-200 dark:border-slate-800/80 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-850 dark:text-white flex items-center gap-1.5">
              <MonitorPlay size={16} className="text-accent" />
              <span>Sequencer Status</span>
            </h3>
            <p className="text-xs text-slate-550 dark:text-slate-400 leading-relaxed">
              Your background AI is scanning incoming emails, qualifying target companies, and sending out calendar links.
            </p>
            <div className="space-y-2 pt-2 text-xs">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-500">Inbound Mail Channels</span>
                <span className="font-semibold text-success">Connected</span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-500">Google Calendar Hook</span>
                <span className="font-semibold text-success">Active</span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-500">n8n Workflow Execution</span>
                <span className="font-semibold text-success">Online</span>
              </div>
            </div>
          </div>

          <Link
            to="/client/automation"
            className="flex items-center justify-between text-xs text-primary dark:text-accent font-bold hover:underline group"
          >
            <span>View flowchart details</span>
            <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

      </div>
    </div>
    </ApiState>
  );
};

export default ClientDashboard;
