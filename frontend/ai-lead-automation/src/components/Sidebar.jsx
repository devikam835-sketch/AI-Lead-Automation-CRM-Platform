import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, 
  Mail, 
  Users, 
  GitBranch, 
  Calendar, 
  FileCode, 
  BarChart3, 
  FileSpreadsheet, 
  Settings, 
  User, 
  LogOut, 
  ChevronLeft, 
  ChevronRight,
  Sparkles,
  ShieldCheck
} from 'lucide-react';

const Sidebar = () => {
  const { activeRole, switchRole, user } = useApp();
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    // Simulate log out
    navigate('/login');
  };

  // Menu items based on active role
  const adminMenuItems = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Inbox', path: '/admin/inbox', icon: Mail },
    { name: 'Leads CRM', path: '/admin/leads', icon: Users },
    { name: 'Pipeline (CRM)', path: '/admin/crm', icon: LayoutDashboard },
    { name: 'AI Automation', path: '/admin/automation', icon: GitBranch },
    { name: 'Email Templates', path: '/admin/templates', icon: FileCode },
    { name: 'Analytics', path: '/admin/analytics', icon: BarChart3 },
    { name: 'Reports', path: '/admin/reports', icon: FileSpreadsheet },
    { name: 'Settings', path: '/admin/settings', icon: Settings },
    { name: 'Profile', path: '/admin/profile', icon: User }
  ];

  const clientMenuItems = [
    { name: 'Dashboard', path: '/client/dashboard', icon: LayoutDashboard },
    { name: 'Inbox', path: '/client/inbox', icon: Mail },
    { name: 'Automation Status', path: '/client/automation', icon: GitBranch },
    { name: 'Meetings', path: '/client/meetings', icon: Calendar },
    { name: 'Leads List', path: '/client/leads', icon: Users },
    { name: 'Analytics', path: '/client/analytics', icon: BarChart3 },
    { name: 'Profile', path: '/client/profile', icon: User }
  ];

  const menuItems = activeRole === 'admin' ? adminMenuItems : clientMenuItems;

  return (
    <motion.div 
      className={`relative h-screen bg-slate-900 border-r border-slate-800 text-slate-300 flex flex-col justify-between transition-all duration-300 z-30 ${collapsed ? 'w-20' : 'w-64'}`}
      animate={{ width: collapsed ? 80 : 256 }}
    >
      {/* Collapse Toggle Button */}
      <button 
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-6 bg-primary hover:bg-primary-light text-white rounded-full p-1 border border-slate-800 shadow-md transition-colors"
      >
        {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
      </button>

      <div>
        {/* Brand Logo Header */}
        <div className={`p-6 flex items-center gap-3 border-b border-slate-800/80 ${collapsed ? 'justify-center' : ''}`}>
          <div className="bg-primary hover:bg-primary-light text-white p-2 rounded-xl flex items-center justify-center transition-colors">
            <Sparkles size={20} className="text-accent animate-pulse" />
          </div>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
            >
              <h1 className="font-extrabold text-lg text-white leading-none tracking-wide bg-gradient-to-r from-white via-slate-200 to-accent bg-clip-text text-transparent">
                LeadAI
              </h1>
              <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-widest mt-1">Platform</p>
            </motion.div>
          )}
        </div>

        {/* Navigation list */}
        <nav className="p-4 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => `
                  flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group relative
                  ${isActive 
                    ? 'bg-gradient-to-r from-primary/20 to-primary/5 text-primary-light border-l-4 border-primary font-medium' 
                    : 'hover:bg-slate-800/50 hover:text-white text-slate-400 border-l-4 border-transparent'}
                `}
              >
                <Icon size={20} className="flex-shrink-0 transition-transform group-hover:scale-105" />
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-sm whitespace-nowrap overflow-hidden"
                  >
                    {item.name}
                  </motion.span>
                )}
                {/* Tooltip on Collapsed */}
                {collapsed && (
                  <div className="absolute left-20 scale-0 group-hover:scale-100 bg-slate-950 text-white text-xs px-2.5 py-1.5 rounded-md shadow-lg pointer-events-none whitespace-nowrap transition-transform duration-150 z-50 border border-slate-800">
                    {item.name}
                  </div>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Footer Profile & Logout */}
      <div className="p-4 border-t border-slate-800/80 space-y-3">
        {/* Role Quick Badge Indicator */}
        {!collapsed && (
          <div className="bg-slate-800/60 rounded-xl p-2.5 flex items-center justify-between border border-slate-800">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-accent">
              <ShieldCheck size={14} />
              <span>{activeRole} view</span>
            </div>
            <button 
              onClick={() => switchRole(activeRole === 'admin' ? 'client' : 'admin')}
              className="text-[10px] bg-slate-700 hover:bg-primary hover:text-white px-2 py-1 rounded-md text-slate-300 font-bold transition-colors"
            >
              Switch
            </button>
          </div>
        )}

        <div className={`flex items-center gap-3 ${collapsed ? 'justify-center' : ''}`}>
          <img 
            src={user.avatar} 
            alt="Profile Avatar" 
            className="w-10 h-10 rounded-xl object-cover ring-2 ring-slate-800 flex-shrink-0"
          />
          {!collapsed && (
            <motion.div 
              className="overflow-hidden min-w-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <h4 className="text-sm font-semibold text-white truncate">{user.name}</h4>
              <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
            </motion.div>
          )}
        </div>

        <button
          onClick={handleLogout}
          className={`
            w-full flex items-center gap-3 px-3 py-3 text-slate-400 hover:text-danger hover:bg-danger/10 rounded-xl transition-all duration-200 group relative
            ${collapsed ? 'justify-center' : ''}
          `}
        >
          <LogOut size={20} className="flex-shrink-0" />
          {!collapsed && <span className="text-sm font-medium">Log out</span>}
          {collapsed && (
            <div className="absolute left-20 scale-0 group-hover:scale-100 bg-slate-950 text-danger text-xs px-2.5 py-1.5 rounded-md shadow-lg pointer-events-none whitespace-nowrap transition-transform duration-150 z-50 border border-slate-800">
              Log out
            </div>
          )}
        </button>
      </div>
    </motion.div>
  );
};

export default Sidebar;
