import React from 'react';
import { useApp } from '../../context/AppContext';
import { motion, LayoutGroup } from 'framer-motion';
import { 
  ArrowLeft, 
  ArrowRight, 
  Sparkles, 
  Mail, 
  Calendar,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  UserCheck
} from 'lucide-react';
import toast from 'react-hot-toast';
import ApiState from '../../components/ApiState';

const CRM = () => {
  const { leads, updateLeadStatus, PIPELINE_STAGES, apiLoading, apiError, refreshFromApi } = useApp();

  const handleMoveCard = (leadId, currentStatus, direction) => {
    const currentIndex = PIPELINE_STAGES.indexOf(currentStatus);
    let nextIndex = currentIndex;
    
    if (direction === 'forward' && currentIndex < PIPELINE_STAGES.length - 1) {
      nextIndex = currentIndex + 1;
    } else if (direction === 'backward' && currentIndex > 0) {
      nextIndex = currentIndex - 1;
    }
    
    if (nextIndex !== currentIndex) {
      const nextStatus = PIPELINE_STAGES[nextIndex];
      updateLeadStatus(leadId, nextStatus);
      toast.success(`Pipeline Sync: Shifted lead to '${nextStatus}'`);
    }
  };

  const getInterestDot = (interest) => {
    switch (interest) {
      case 'High': return 'bg-success';
      case 'Medium': return 'bg-accent';
      case 'Low':
      default:
        return 'bg-slate-400';
    }
  };

  return (
    <ApiState loading={apiLoading} error={apiError} onRetry={refreshFromApi}>
    <div className="space-y-6 select-none h-[calc(100vh-8rem)] flex flex-col justify-between overflow-hidden">
      {/* Kanban Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span>Sales Pipeline Kanban Board</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Drag-simulated interactive lanes. Shift leads through sales cycles to trigger background notifications.
          </p>
        </div>
        
        {/* Legends */}
        <div className="flex items-center gap-4 text-[10px] font-semibold text-slate-500 bg-slate-100 dark:bg-slate-800/40 p-2 rounded-xl border border-slate-200 dark:border-slate-800/80">
          <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 bg-success rounded-full" /> High Interest</span>
          <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 bg-accent rounded-full" /> Medium</span>
          <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 bg-slate-400 rounded-full" /> Low</span>
        </div>
      </div>

      {/* Kanban Pipeline lanes viewport container */}
      <LayoutGroup>
        <div className="flex-1 flex gap-4 overflow-x-auto pb-4 pt-1 items-stretch">
          {PIPELINE_STAGES.map((stage) => {
            const stageLeads = leads.filter(l => (l.pipelineStage || l.status) === stage);
            
            return (
              <div 
                key={stage}
                className="w-72 flex-shrink-0 bg-slate-100/50 dark:bg-slate-900/30 border border-slate-200 dark:border-slate-800/60 rounded-3xl p-4 flex flex-col justify-between overflow-hidden"
              >
                {/* Column header */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-850 mb-3 flex-shrink-0">
                  <h3 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">{stage}</h3>
                  <span className="text-[10px] font-extrabold bg-slate-200 dark:bg-slate-800 px-2 py-0.5 rounded-md text-slate-500 dark:text-slate-400">
                    {stageLeads.length}
                  </span>
                </div>

                {/* Column Card Lists */}
                <div className="flex-grow overflow-y-auto space-y-3 pr-1">
                  {stageLeads.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center p-4 border border-dashed border-slate-200 dark:border-slate-800/80 rounded-2xl text-slate-400 min-h-[120px]">
                      <span className="text-[10px] text-slate-400 select-none">No active leads</span>
                    </div>
                  ) : (
                    stageLeads.map((lead) => (
                      <motion.div
                        layout
                        key={lead.id}
                        initial={{ scale: 0.96, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.96, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 100 }}
                        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 p-4 rounded-2xl shadow-sm hover:shadow-md transition-shadow relative text-left space-y-3 group"
                      >
                        {/* Card header */}
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-800 dark:text-white text-xs truncate max-w-[140px]">{lead.name}</span>
                          <div className="flex items-center gap-1.5">
                            <span className={`w-1.5 h-1.5 rounded-full ${getInterestDot(lead.interestLevel)}`} />
                            <span className="text-[9px] font-black text-slate-700 dark:text-slate-300 flex items-center gap-0.5">
                              <Sparkles size={8} className="text-accent" /> {lead.leadScore}
                            </span>
                          </div>
                        </div>
                        
                        {/* Company & snippet */}
                        <div className="space-y-1">
                          <p className="text-[10px] text-slate-500 font-semibold">{lead.company}</p>
                          <p className="text-[10px] text-slate-400 line-clamp-1">{lead.notes || 'Inbound inquiry qualified.'}</p>
                        </div>

                        {/* Interactive Move Controls */}
                        <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-850">
                          {/* Move Left */}
                          <button
                            onClick={() => handleMoveCard(lead.id, stage, 'backward')}
                            disabled={stage === PIPELINE_STAGES[0]}
                            className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-primary transition-colors disabled:opacity-30"
                            title="Shift to previous stage"
                          >
                            <ChevronLeft size={14} />
                          </button>

                          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Sync State</span>

                          {/* Move Right */}
                          <button
                            onClick={() => handleMoveCard(lead.id, stage, 'forward')}
                            disabled={stage === PIPELINE_STAGES[PIPELINE_STAGES.length - 1]}
                            className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-primary transition-colors disabled:opacity-30"
                            title="Shift to next stage"
                          >
                            <ChevronRight size={14} />
                          </button>
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>

              </div>
            );
          })}
        </div>
      </LayoutGroup>
    </div>
    </ApiState>
  );
};

export default CRM;
