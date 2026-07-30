import React from 'react';
import { useApp } from '../context/AppContext';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Bell, Calendar, Mail, CheckCircle2, ShieldAlert, Sparkles, Check } from 'lucide-react';

const NotificationsDrawer = ({ isOpen, onClose }) => {
  const { notifications, markAllNotificationsRead } = useApp();

  const getIcon = (type) => {
    switch (type) {
      case 'meeting':
        return <div className="bg-success/15 text-success p-2 rounded-xl"><Calendar size={18} /></div>;
      case 'reply':
        return <div className="bg-primary/15 text-primary p-2 rounded-xl"><Mail size={18} /></div>;
      case 'qualify':
        return <div className="bg-accent/15 text-accent p-2 rounded-xl"><Sparkles size={18} /></div>;
      case 'system':
      default:
        return <div className="bg-warning/15 text-warning p-2 rounded-xl"><CheckCircle2 size={18} /></div>;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop Click Trigger */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black z-40"
          />

          {/* Drawer Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl z-50 flex flex-col justify-between"
          >
            {/* Header */}
            <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell size={20} className="text-primary dark:text-accent" />
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Activity Notification Logs</h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={markAllNotificationsRead}
                  className="text-xs text-primary dark:text-accent font-semibold hover:underline flex items-center gap-1"
                >
                  <Check size={14} /> Mark all read
                </button>
                <button
                  onClick={onClose}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center p-6">
                  <div className="bg-slate-100 dark:bg-slate-800 text-slate-400 p-4 rounded-full mb-4">
                    <Bell size={32} />
                  </div>
                  <h4 className="text-slate-800 dark:text-white font-semibold">All Caught Up!</h4>
                  <p className="text-xs text-slate-500 mt-1 max-w-[200px]">No new automation logs recorded at this time.</p>
                </div>
              ) : (
                notifications.map((item) => (
                  <div 
                    key={item.id} 
                    className={`
                      flex gap-4 p-4 rounded-2xl border transition-all duration-200
                      ${item.read 
                        ? 'bg-slate-50/50 dark:bg-slate-900/40 border-slate-100 dark:border-slate-800/80' 
                        : 'bg-primary/5 dark:bg-primary/10 border-primary/20 dark:border-primary/20 ring-1 ring-primary/5'}
                    `}
                  >
                    <div className="flex-shrink-0">
                      {getIcon(item.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-sm font-semibold text-slate-800 dark:text-white truncate">{item.title}</h4>
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 whitespace-nowrap">{item.time}</span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer Status Summary */}
            <div className="p-6 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 flex items-center justify-between text-xs text-slate-500">
              <span>System Status: <strong className="text-success font-semibold">Active & Listening</strong></span>
              <span>n8n Core Version: v1.42.0</span>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default NotificationsDrawer;
