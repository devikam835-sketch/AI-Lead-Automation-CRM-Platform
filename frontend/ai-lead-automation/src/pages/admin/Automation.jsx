import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { motion } from 'framer-motion';
import { 
  Play, 
  Activity, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  HelpCircle,
  Cpu,
  MailOpen,
  UserCheck,
  Send,
  CalendarCheck,
  RotateCcw,
  Sparkles,
  Workflow
} from 'lucide-react';
import toast from 'react-hot-toast';

const Automation = () => {
  const { simulationSteps, runSimulation, isSimulating, simulationStatus } = useApp();
  const [errorSimulated, setErrorSimulated] = useState(false);

  // Custom step mapping with icons
  const getStepIcon = (id) => {
    switch (id) {
      case 'step-1': return <MailOpen size={16} />;
      case 'step-2': return <Cpu size={16} />;
      case 'step-3': return <Sparkles size={16} />;
      case 'step-4': return <UserCheck size={16} />;
      case 'step-5': return <Workflow size={16} />;
      case 'step-6': return <Send size={16} />;
      case 'step-7': return <Clock size={16} />;
      case 'step-8': return <Activity size={16} />;
      case 'step-9': return <CalendarCheck size={16} />;
      default: return <HelpCircle size={16} />;
    }
  };

  const getStatusBadge = (status) => {
    // If errorSimulated is toggled, force step-6 or step-9 to show error for UI verification
    switch (status) {
      case 'completed':
        return (
          <span className="flex items-center gap-1 text-[9px] uppercase font-extrabold px-2 py-0.5 bg-success/10 border border-success/20 text-success rounded-md">
            <CheckCircle2 size={10} /> Completed
          </span>
        );
      case 'running':
        return (
          <span className="flex items-center gap-1 text-[9px] uppercase font-extrabold px-2 py-0.5 bg-accent/15 border border-accent/20 text-accent rounded-md pulse-running">
            <Activity size={10} className="animate-spin-slow" /> Running
          </span>
        );
      case 'error':
        return (
          <span className="flex items-center gap-1 text-[9px] uppercase font-extrabold px-2 py-0.5 bg-danger/10 border border-danger/20 text-danger rounded-md">
            <AlertCircle size={10} /> Error
          </span>
        );
      case 'waiting':
      default:
        return (
          <span className="flex items-center gap-1 text-[9px] uppercase font-extrabold px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-400 border-transparent rounded-md">
            <Clock size={10} /> Waiting
          </span>
        );
    }
  };

  const handleStartSimulation = () => {
    runSimulation();
    toast.success("Simulation sequence initialized. Watch data packets flow!");
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span>Workflow Automation Map (n8n Engine)</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Visual tracking of your active AI lead outreach sequence. Every transaction maps to a background API hook.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Simulate error toggle */}
          <button
            onClick={() => {
              setErrorSimulated(!errorSimulated);
              toast.success(`Error Simulation state: ${!errorSimulated ? 'Enabled' : 'Disabled'}`);
            }}
            className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all ${errorSimulated ? 'bg-danger/15 text-danger border-danger/35' : 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-transparent'}`}
          >
            Simulate SMTP Error
          </button>
          
          <button 
            onClick={handleStartSimulation}
            disabled={isSimulating}
            className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary-light text-white text-xs font-bold rounded-xl shadow-sm transition-all disabled:opacity-50"
          >
            <Play size={14} className="fill-current" />
            <span>{isSimulating ? 'Simulation Active' : 'Start Simulation'}</span>
          </button>
        </div>
      </div>

      {/* Main Flowchart visualizer container */}
      <div className="glassmorphism-card rounded-3xl p-8 border border-slate-200 dark:border-slate-800/80 flex flex-col items-center">
        
        {/* Connection pipeline stats */}
        <div className="flex items-center gap-6 text-xs text-slate-500 font-medium mb-12 border-b border-slate-100 dark:border-slate-800/80 pb-4 w-full justify-center">
          <span>Engine Status: <strong className="text-success">Listening</strong></span>
          <span>•</span>
          <span>Simulation Mode: <strong className="text-accent">{simulationStatus.toUpperCase()}</strong></span>
          <span>•</span>
          <span>Webhook Endpoints: <strong className="text-slate-700 dark:text-slate-300">Armed</strong></span>
        </div>

        {/* Steps Flow Nodes list */}
        <div className="w-full max-w-lg space-y-6 relative">
          
          {simulationSteps.map((step, index) => {
            const Icon = getStepIcon(step.id);
            // If errorSimulated and we reach step-6 (Meeting Invitation), mock an error
            const adjustedStatus = errorSimulated && index === 5 ? 'error' : step.status;
            
            return (
              <div key={step.id} className="relative flex flex-col items-center">
                {/* SVG Connecting Dashed Line down to next node */}
                {index < simulationSteps.length - 1 && (
                  <div className="absolute top-16 bottom-0 w-1 flex justify-center -z-10 h-10">
                    <svg className="w-1 h-12" overflow="visible">
                      <line 
                        x1="0" y1="0" 
                        x2="0" y2="40" 
                        stroke={adjustedStatus === 'completed' ? '#22C55E' : adjustedStatus === 'running' ? '#38BDF8' : '#334155'}
                        strokeWidth="2.5" 
                        strokeDasharray={isSimulating && adjustedStatus === 'running' ? "5, 5" : "none"}
                        className={isSimulating && adjustedStatus === 'running' ? "animate-[dash_1s_linear_infinite]" : ""}
                      />
                    </svg>
                  </div>
                )}

                {/* Node card */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`
                    w-full bg-white dark:bg-slate-900 border p-4 rounded-2xl flex items-center justify-between shadow-sm relative transition-all duration-200
                    ${adjustedStatus === 'running' ? 'border-primary shadow-md shadow-primary/5 ring-1 ring-primary/20' : ''}
                    ${adjustedStatus === 'completed' ? 'border-success/30' : ''}
                    ${adjustedStatus === 'error' ? 'border-danger/30' : 'border-slate-200 dark:border-slate-800/80'}
                  `}
                >
                  <div className="flex items-center gap-3.5 text-left min-w-0">
                    <div className={`
                      p-3 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors
                      ${adjustedStatus === 'completed' ? 'bg-success/10 text-success' : ''}
                      ${adjustedStatus === 'running' ? 'bg-primary/10 text-primary-light animate-pulse' : ''}
                      ${adjustedStatus === 'error' ? 'bg-danger/10 text-danger' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}
                    `}>
                      {Icon}
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-slate-800 dark:text-white">{step.label}</h4>
                      <p className="text-[10px] text-slate-400 mt-0.5 truncate max-w-[240px] sm:max-w-xs">{step.desc}</p>
                    </div>
                  </div>

                  <div className="flex-shrink-0 ml-4">
                    {getStatusBadge(adjustedStatus)}
                  </div>
                </motion.div>
              </div>
            );
          })}

        </div>
      </div>
      
      {/* Styles for dashed lines */}
      <style>{`
        @keyframes dash {
          to {
            stroke-dashoffset: -20;
          }
        }
      `}</style>
    </div>
  );
};

export default Automation;
