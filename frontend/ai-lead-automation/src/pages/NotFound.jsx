import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HelpCircle, ArrowLeft, AlertCircle } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="min-h-screen text-slate-100 flex items-center justify-center p-6 mesh-gradient-dark select-none overflow-hidden">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 100 }}
        className="w-full max-w-md bg-slate-900/60 border border-white/10 rounded-3xl p-8 backdrop-blur-xl shadow-2xl text-center space-y-6 relative"
      >
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
        
        {/* Animated Icon graphic */}
        <div className="mx-auto bg-danger/10 text-danger p-4 rounded-full w-fit animate-bounce">
          <AlertCircle size={48} />
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-black text-white">404 Error</h1>
          <h2 className="text-sm font-semibold text-slate-300">Page Not Found</h2>
          <p className="text-xs text-slate-500 leading-relaxed max-w-xs mx-auto">
            The page you are looking for does not exist or has been shifted. Verify your navigation credentials.
          </p>
        </div>

        {/* Action Button */}
        <div className="pt-2">
          <Link 
            to="/" 
            className="inline-flex items-center gap-2 px-5 py-3 bg-primary hover:bg-primary-light text-white text-xs font-semibold rounded-xl shadow-lg shadow-primary/20 transition-all group"
          >
            <ArrowLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
            <span>Return to Landing Page</span>
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default NotFound;
