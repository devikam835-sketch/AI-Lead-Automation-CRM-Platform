import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AdminLayout from '../layouts/AdminLayout';
import ClientLayout from '../layouts/ClientLayout';

// Global / Shared Views
import Landing from '../pages/Landing';
import Login from '../pages/Login';
import NotFound from '../pages/NotFound';

// Unified / Reused Dashboard Pages
import AdminDashboard from '../pages/admin/AdminDashboard';
import ClientDashboard from '../pages/client/ClientDashboard';
import Inbox from '../pages/admin/Inbox';
import Leads from '../pages/admin/Leads';
import CRM from '../pages/admin/CRM';
import Automation from '../pages/admin/Automation';
import Templates from '../pages/admin/Templates';
import Analytics from '../pages/admin/Analytics';
import Reports from '../pages/admin/Reports';
import Settings from '../pages/admin/Settings';
import Profile from '../pages/admin/Profile';
import Meetings from '../pages/client/Meetings';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Marketing / Authentication */}
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />

      {/* Admin Dashboard Area */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="inbox" element={<Inbox />} />
        <Route path="leads" element={<Leads />} />
        <Route path="crm" element={<CRM />} />
        <Route path="automation" element={<Automation />} />
        <Route path="templates" element={<Templates />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="reports" element={<Reports />} />
        <Route path="settings" element={<Settings />} />
        <Route path="profile" element={<Profile />} />
      </Route>

      {/* Client Dashboard Area */}
      <Route path="/client" element={<ClientLayout />}>
        <Route index element={<Navigate to="/client/dashboard" replace />} />
        <Route path="dashboard" element={<ClientDashboard />} />
        <Route path="inbox" element={<Inbox />} />
        <Route path="leads" element={<Leads />} />
        <Route path="meetings" element={<Meetings />} />
        <Route path="automation" element={<Automation />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="profile" element={<Profile />} />
      </Route>

      {/* Error Fallbacks */}
      <Route path="/404" element={<NotFound />} />
      <Route path="*" element={<Navigate to="/404" replace />} />
    </Routes>
  );
};

export default AppRoutes;
