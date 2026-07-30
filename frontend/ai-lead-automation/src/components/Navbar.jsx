import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Search, 
  Bell, 
  Sun, 
  Moon, 
  ChevronDown, 
  Play, 
  UserPlus, 
  MailWarning,
  Command,
  Monitor
} from 'lucide-react';
import NotificationsDrawer from './NotificationsDrawer';

const Navbar = () => {
  const { 
    theme, 
    toggleTheme, 
    notifications, 
    activeRole, 
    switchRole, 
    user,
    runSimulation,
    isSimulating
  } = useApp();

  const [notifOpen, setNotifOpen] = useState(false);
  const [actionsOpen, setActionsOpen] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <header className="sticky top-0 h-16 bg-white/75 dark:bg-[#090D16]/75 border-b border-slate-200 dark:border-slate-800 backdrop-blur-md z-20 px-6 flex items-center justify-between">
      {/* Left side: Global Search */}
      <div className="flex-1 max-w-md">
        <div className="relative group">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" />
          <input 
            type="text" 
            placeholder="Search email snippets, qualified CRM leads, reports..." 
            className="w-full pl-10 pr-12 py-2 bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-xl text-xs placeholder-slate-400 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all"
          />
          <div className="absolute right-3.5 top-1/2 -translate-y-1/2 flex items-center gap-0.5 pointer-events-none text-[10px] text-slate-400 font-semibold bg-slate-200/50 dark:bg-slate-700/50 px-1.5 py-0.5 rounded">
            <Command size={10} /> K
          </div>
        </div>
      </div>

      {/* Right side: Actions & User Panel */}
      <div className="flex items-center gap-4">
        {/* Quick Actions Dropdown */}
        <div className="relative">
          <button 
            onClick={() => setActionsOpen(!actionsOpen)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-primary text-white hover:bg-primary-light text-xs font-semibold rounded-xl shadow-sm transition-all"
          >
            <span>Quick Actions</span>
            <ChevronDown size={14} />
          </button>
          
          {actionsOpen && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setActionsOpen(false)} />
              <div className="absolute right-0 mt-2 w-52 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl z-40 p-1.5">
                <button
                  onClick={() => {
                    runSimulation();
                    setActionsOpen(false);
                  }}
                  disabled={isSimulating}
                  className="w-full flex items-center gap-2 px-3 py-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium rounded-xl text-left transition-colors disabled:opacity-50"
                >
                  <Play size={14} className="text-accent fill-accent" />
                  <span>{isSimulating ? 'Simulating...' : 'Run n8n Simulation'}</span>
                </button>
                
                <div className="h-px bg-slate-100 dark:bg-slate-800 my-1" />

                <div className="px-3 py-2 text-[10px] uppercase font-bold text-slate-400">
                  Quick View Switching
                </div>
                
                <button
                  onClick={() => {
                    switchRole('admin');
                    setActionsOpen(false);
                  }}
                  className={`w-full flex items-center gap-2 px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium rounded-xl text-left transition-colors ${activeRole === 'admin' ? 'text-primary dark:text-accent bg-primary/5' : 'text-slate-700 dark:text-slate-200'}`}
                >
                  <Monitor size={14} />
                  <span>Admin Dashboard</span>
                </button>
                
                <button
                  onClick={() => {
                    switchRole('client');
                    setActionsOpen(false);
                  }}
                  className={`w-full flex items-center gap-2 px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium rounded-xl text-left transition-colors ${activeRole === 'client' ? 'text-primary dark:text-accent bg-primary/5' : 'text-slate-700 dark:text-slate-200'}`}
                >
                  <Monitor size={14} />
                  <span>Client Dashboard</span>
                </button>
              </div>
            </>
          )}
        </div>

        {/* Theme Switcher Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all"
          title="Toggle Color Theme"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* Notification Bell */}
        <button
          onClick={() => setNotifOpen(true)}
          className="p-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl relative transition-all"
        >
          <Bell size={18} />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 bg-danger text-white text-[9px] font-bold rounded-full flex items-center justify-center animate-bounce">
              {unreadCount}
            </span>
          )}
        </button>

        {/* Vertical Separator */}
        <div className="h-6 w-px bg-slate-200 dark:bg-slate-800" />

        {/* User Account Button */}
        <div className="flex items-center gap-2">
          <div className="text-right hidden sm:block">
            <h5 className="text-xs font-semibold text-slate-800 dark:text-white leading-none">{user.name}</h5>
            <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mt-0.5 block">{activeRole}</span>
          </div>
          <img 
            src={user.avatar} 
            alt="Profile Avatar" 
            className="w-8 h-8 rounded-xl object-cover ring-2 ring-slate-100 dark:ring-slate-800"
          />
        </div>
      </div>

      {/* Notifications Side Drawer overlay */}
      <NotificationsDrawer isOpen={notifOpen} onClose={() => setNotifOpen(false)} />
    </header>
  );
};

export default Navbar;
