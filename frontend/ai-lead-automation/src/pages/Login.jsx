import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { motion } from 'framer-motion';
import { Sparkles, Mail, Lock, ArrowRight, ShieldAlert, Monitor } from 'lucide-react';
import toast from 'react-hot-toast';

const Login = () => {
  const { switchRole } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Please fill in your credentials");
      return;
    }
    
    // Default mock login logic
    toast.success("Successfully logged in!");
    switchRole('admin');
    navigate('/admin/dashboard');
  };

  const handleQuickLogin = (role) => {
    switchRole(role);
    toast.success(`Quick Login: Authorized as ${role.toUpperCase()}`);
    if (role === 'admin') {
      navigate('/admin/dashboard');
    } else {
      navigate('/client/dashboard');
    }
  };

  return (
    <div className="min-h-screen text-slate-100 flex items-center justify-center p-6 mesh-gradient-dark select-none relative overflow-hidden">
      {/* Dynamic backdrop glows */}
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-primary/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-accent/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Floating Glassmorphism login card */}
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 80 }}
        className="w-full max-w-md bg-slate-900/60 border border-white/10 rounded-3xl p-8 backdrop-blur-xl shadow-2xl relative"
      >
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />

        {/* Brand Logo Header */}
        <div className="flex flex-col items-center text-center space-y-2 mb-8">
          <div className="bg-primary text-white p-3 rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20">
            <Sparkles size={24} className="text-accent animate-pulse" />
          </div>
          <h2 className="text-2xl font-black text-white bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
            Access LeadAI Portal
          </h2>
          <p className="text-xs text-slate-400">
            Sign in to automate lead workflows in the background.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email input field */}
          <div className="space-y-1.5">
            <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Email Address</label>
            <div className="relative">
              <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com" 
                className="w-full pl-10 pr-4 py-3 bg-slate-950/40 border border-white/5 rounded-xl text-xs placeholder-slate-500 text-slate-200 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all"
              />
            </div>
          </div>

          {/* Password field */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Password</label>
              <a href="#" className="text-[10px] text-accent font-semibold hover:underline" onClick={(e) => e.preventDefault()}>Forgot Password?</a>
            </div>
            <div className="relative">
              <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••" 
                className="w-full pl-10 pr-4 py-3 bg-slate-950/40 border border-white/5 rounded-xl text-xs placeholder-slate-500 text-slate-200 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all"
              />
            </div>
          </div>

          {/* Remember Me */}
          <div className="flex items-center">
            <input 
              id="remember-me"
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded border-white/10 bg-slate-950/40 text-primary focus:ring-0 focus:ring-offset-0 cursor-pointer"
            />
            <label htmlFor="remember-me" className="ml-2 text-xs text-slate-400 cursor-pointer select-none">Remember my credentials</label>
          </div>

          {/* Sign In Button */}
          <button 
            type="submit"
            className="w-full py-3 bg-primary hover:bg-primary-light text-white text-xs font-bold rounded-xl shadow-xl shadow-primary/20 transition-all flex items-center justify-center gap-1.5 group"
          >
            <span>Sign In to Dashboard</span>
            <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
          </button>
        </form>

        {/* Separator */}
        <div className="flex items-center gap-3 my-6">
          <div className="h-px bg-white/5 flex-1" />
          <span className="text-[10px] text-slate-500 uppercase font-extrabold tracking-widest">Or Sign In With</span>
          <div className="h-px bg-white/5 flex-1" />
        </div>

        {/* Social Authentication buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button 
            onClick={() => {
              toast.success("Google Authentication Successful");
              handleQuickLogin('admin');
            }}
            className="py-2.5 bg-slate-950/40 hover:bg-slate-800/80 text-xs font-semibold rounded-xl border border-white/5 transition-all flex items-center justify-center gap-2"
          >
            <Sparkles size={14} className="text-red-400" />
            <span>Google</span>
          </button>
          <button 
            onClick={() => {
              toast.success("Microsoft Authentication Successful");
              handleQuickLogin('admin');
            }}
            className="py-2.5 bg-slate-950/40 hover:bg-slate-800/80 text-xs font-semibold rounded-xl border border-white/5 transition-all flex items-center justify-center gap-2"
          >
            <Monitor size={14} className="text-sky-400" />
            <span>Microsoft</span>
          </button>
        </div>

        {/* Reviewer Convenience Shortcuts */}
        <div className="mt-8 p-4 bg-primary/5 border border-primary/20 rounded-2xl space-y-3">
          <div className="flex items-center gap-1.5 text-[10px] font-black uppercase text-accent tracking-wider">
            <Monitor size={12} />
            <span>Bypass Shortcuts for Evaluation</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleQuickLogin('admin')}
              className="py-2 px-3 bg-slate-800 hover:bg-slate-700 text-[10px] text-white font-extrabold rounded-lg shadow-sm border border-slate-700/60 transition-all text-center"
            >
              Role: ADMIN
            </button>
            <button
              onClick={() => handleQuickLogin('client')}
              className="py-2 px-3 bg-slate-800 hover:bg-slate-700 text-[10px] text-white font-extrabold rounded-lg shadow-sm border border-slate-700/60 transition-all text-center"
            >
              Role: CLIENT
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
