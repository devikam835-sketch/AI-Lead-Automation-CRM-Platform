import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import { useApp } from '../context/AppContext';
import { motion } from 'framer-motion';

const ClientLayout = () => {
  const { activeRole } = useApp();

  // Route security simulator
  if (activeRole !== 'client') {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 dark:bg-[#090D16] transition-colors duration-300">
      {/* Collapsible Sidebar */}
      <Sidebar />

      {/* Main viewport area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Navbar */}
        <Navbar />

        {/* Content body with Framer Motion slide-fade transition */}
        <motion.main 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="flex-1 overflow-y-auto p-6 focus:outline-none"
        >
          <Outlet />
        </motion.main>
      </div>
    </div>
  );
};

export default ClientLayout;
