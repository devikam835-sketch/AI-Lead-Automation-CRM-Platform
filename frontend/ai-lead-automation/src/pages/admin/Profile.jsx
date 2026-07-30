import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { User, ShieldCheck, KeyRound, Clock, Save, Monitor } from 'lucide-react';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, setUser } = useApp();
  const [profileForm, setProfileForm] = useState({
    name: user.name,
    email: user.email,
    phone: user.phone,
    company: user.company,
    role: user.role
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const handleProfileSave = (e) => {
    e.preventDefault();
    setUser(prev => ({
      ...prev,
      ...profileForm
    }));
    toast.success("Profile details updated successfully!");
  };

  const handlePasswordSave = (e) => {
    e.preventDefault();
    if (!passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
      toast.error("Please fill in all password fields.");
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error("New password and confirmation fields do not match.");
      return;
    }

    toast.success("Security credentials updated! Re-authenticating.");
    setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
  };

  const sessionLogs = [
    { device: "Chrome 125 | Windows 11", location: "Mumbai, IN", time: "Active Now", ip: "103.45.201.89" },
    { device: "Firefox 124 | Windows 11", location: "Mumbai, IN", time: "2 hours ago", ip: "103.45.201.89" },
    { device: "Safari iOS | iPhone 15", location: "Pune, IN", time: "2 days ago", ip: "182.156.45.10" }
  ];

  return (
    <div className="space-y-6 text-left max-w-4xl">
      {/* Profile Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Profile & Security</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Manage system user credentials, active roles, and security authorization keys.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column: Profile Card */}
        <div className="md:col-span-2 space-y-6">
          {/* Details Form */}
          <div className="glassmorphism-card rounded-3xl p-6 border border-slate-200 dark:border-slate-800/80 space-y-4">
            <h3 className="text-xs font-bold text-slate-850 dark:text-white uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-850 pb-3">
              <User size={16} className="text-primary dark:text-accent" />
              <span>Personal Identification Details</span>
            </h3>

            <form onSubmit={handleProfileSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Full Name</label>
                <input 
                  type="text" 
                  value={profileForm.name}
                  onChange={(e) => setProfileForm(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs text-slate-850 dark:text-slate-100 focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Email Address</label>
                <input 
                  type="email" 
                  value={profileForm.email}
                  onChange={(e) => setProfileForm(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs text-slate-850 dark:text-slate-100 focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Phone Number</label>
                <input 
                  type="text" 
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm(prev => ({ ...prev, phone: e.target.value }))}
                  className="w-full bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs text-slate-850 dark:text-slate-100 focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">System Role Title</label>
                <input 
                  type="text" 
                  value={profileForm.role}
                  onChange={(e) => setProfileForm(prev => ({ ...prev, role: e.target.value }))}
                  className="w-full bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs text-slate-850 dark:text-slate-100 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2 flex items-center justify-end pt-2">
                <button
                  type="submit"
                  className="flex items-center gap-1.5 px-4 py-2 bg-primary hover:bg-primary-light text-white text-xs font-bold rounded-xl shadow-sm transition-colors"
                >
                  <Save size={14} />
                  <span>Update Details</span>
                </button>
              </div>
            </form>
          </div>

          {/* Session logs */}
          <div className="glassmorphism-card rounded-3xl p-6 border border-slate-200 dark:border-slate-800/80 space-y-4">
            <h3 className="text-xs font-bold text-slate-850 dark:text-white uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-850 pb-3">
              <Clock size={16} className="text-primary dark:text-accent" />
              <span>Active Security Access Sessions</span>
            </h3>

            <div className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
              {sessionLogs.map((log) => (
                <div key={log.time} className="py-3 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-slate-100 dark:bg-slate-800 text-slate-450 rounded-lg">
                      <Monitor size={14} />
                    </div>
                    <div>
                      <h5 className="font-semibold text-slate-800 dark:text-slate-200">{log.device}</h5>
                      <span className="text-[10px] text-slate-450">{log.location} • IP: {log.ip}</span>
                    </div>
                  </div>
                  <span className={`text-[10px] font-bold ${log.time === 'Active Now' ? 'text-success' : 'text-slate-400'}`}>
                    {log.time}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Password Card */}
        <div className="space-y-6">
          <div className="glassmorphism-card rounded-3xl p-6 border border-slate-200 dark:border-slate-800/80 space-y-4">
            <h3 className="text-xs font-bold text-slate-850 dark:text-white uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-850 pb-3">
              <KeyRound size={16} className="text-primary dark:text-accent" />
              <span>Reset Credentials</span>
            </h3>

            <form onSubmit={handlePasswordSave} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Current Password</label>
                <input 
                  type="password"
                  placeholder="••••••••••••"
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm(prev => ({ ...prev, currentPassword: e.target.value }))}
                  className="w-full bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">New Password</label>
                <input 
                  type="password"
                  placeholder="••••••••••••"
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm(prev => ({ ...prev, newPassword: e.target.value }))}
                  className="w-full bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Confirm New Password</label>
                <input 
                  type="password"
                  placeholder="••••••••••••"
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                  className="w-full bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-primary text-white text-xs font-bold rounded-xl shadow-sm transition-colors mt-2"
              >
                Reset Password
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
