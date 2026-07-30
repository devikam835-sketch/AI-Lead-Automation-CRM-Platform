import React from 'react';
import { useApp } from '../../context/AppContext';
import { Save, ShieldCheck, Mail, Sliders, Bell, Globe } from 'lucide-react';
import toast from 'react-hot-toast';

const Settings = () => {
  const { settings, setSettings } = useApp();

  const handleSliderChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: Number(value) }));
  };

  const handleInputChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleToggleChange = (key) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSaveSettings = (e) => {
    e.preventDefault();
    toast.success("Platform settings updated successfully!");
  };

  return (
    <div className="space-y-6 text-left max-w-4xl">
      {/* Settings Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Platform Configurations</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Configure automation delays, reply-detection timers, and outgoing SMTP channels.</p>
      </div>

      <form onSubmit={handleSaveSettings} className="space-y-6">
        
        {/* Automation Timers sliders */}
        <div className="glassmorphism-card rounded-3xl p-6 border border-slate-200 dark:border-slate-800/80 space-y-5">
          <h3 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-850 pb-3">
            <Sliders size={16} className="text-primary dark:text-accent" />
            <span>AI Automation Triggers</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            {/* Delay before outreach */}
            <div className="space-y-2">
              <div className="flex justify-between font-bold text-slate-700 dark:text-slate-200">
                <span>Outreach Qualification Delay</span>
                <span className="text-primary dark:text-accent">{settings.automationDelay} minutes</span>
              </div>
              <input 
                type="range" 
                min="1" max="60" 
                value={settings.automationDelay}
                onChange={(e) => handleSliderChange('automationDelay', e.target.value)}
                className="w-full h-1 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-primary"
              />
              <p className="text-[10px] text-slate-400">Delay between receiving an email and sending an automated qualifier invitation response.</p>
            </div>

            {/* Wait time before follow-up */}
            <div className="space-y-2">
              <div className="flex justify-between font-bold text-slate-700 dark:text-slate-200">
                <span>Reply-Detection Wait Limit</span>
                <span className="text-primary dark:text-accent">{settings.replyDetectionTime} hours</span>
              </div>
              <input 
                type="range" 
                min="1" max="48" 
                value={settings.replyDetectionTime}
                onChange={(e) => handleSliderChange('replyDetectionTime', e.target.value)}
                className="w-full h-1 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-primary"
              />
              <p className="text-[10px] text-slate-400">Total waiting time after sending a scheduler link before executing follow-up campaigns.</p>
            </div>
          </div>
        </div>

        {/* Outgoing Mail SMTP settings */}
        <div className="glassmorphism-card rounded-3xl p-6 border border-slate-200 dark:border-slate-800/80 space-y-4">
          <h3 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-850 pb-3">
            <Mail size={16} className="text-primary dark:text-accent" />
            <span>SMTP Outgoing Mail Settings</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">SMTP Server Host</label>
              <input 
                type="text" 
                value={settings.smtpHost}
                onChange={(e) => handleInputChange('smtpHost', e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs text-slate-850 dark:text-slate-100 focus:outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">SMTP Port</label>
              <input 
                type="text" 
                value={settings.smtpPort}
                onChange={(e) => handleInputChange('smtpPort', e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs text-slate-850 dark:text-slate-100 focus:outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">SMTP Username</label>
              <input 
                type="text" 
                value={settings.smtpUser}
                onChange={(e) => handleInputChange('smtpUser', e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs text-slate-850 dark:text-slate-100 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Notifications and Localization */}
        <div className="glassmorphism-card rounded-3xl p-6 border border-slate-200 dark:border-slate-800/80 space-y-4">
          <h3 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-850 pb-3">
            <Bell size={16} className="text-primary dark:text-accent" />
            <span>Alerts & Notifications Config</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
            {/* Toggles list */}
            <div className="space-y-3">
              {[
                { key: 'notifyOnMeeting', title: 'Meeting Scheduled Notifications', desc: 'Trigger alerts when client books discovery demo.' },
                { key: 'notifyOnReply', title: 'Customer Reply Alerts', desc: 'Trigger notifications when a reply is detected.' },
                { key: 'notifyOnQualify', title: 'Automated Lead Qualification Alerts', desc: 'Notify when lead score exceeds qualifying limits.' }
              ].map(item => (
                <div key={item.key} className="flex items-start justify-between gap-4">
                  <div className="space-y-0.5">
                    <span className="font-semibold text-slate-855 dark:text-slate-200">{item.title}</span>
                    <p className="text-[10px] text-slate-400">{item.desc}</p>
                  </div>
                  <input 
                    type="checkbox"
                    checked={settings[item.key]}
                    onChange={() => handleToggleChange(item.key)}
                    className="w-4 h-4 rounded border-slate-200 dark:border-white/10 text-primary cursor-pointer mt-1"
                  />
                </div>
              ))}
            </div>

            {/* Language */}
            <div className="space-y-3 border-t sm:border-t-0 sm:border-l border-slate-100 dark:border-slate-850/80 pt-4 sm:pt-0 sm:pl-6 space-y-2">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 font-bold uppercase tracking-wider">
                <Globe size={14} />
                <span>Localization Settings</span>
              </div>
              <p className="text-[10px] text-slate-400">Configure date formats and system translation files.</p>
              
              <select
                value={settings.language}
                onChange={(e) => handleInputChange('language', e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-xs font-semibold focus:outline-none"
              >
                <option value="en">English (US)</option>
                <option value="es">Español (ES)</option>
                <option value="de">Deutsch (DE)</option>
                <option value="fr">Français (FR)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Form Action */}
        <div className="flex items-center justify-end">
          <button
            type="submit"
            className="flex items-center gap-1.5 px-6 py-3 bg-primary hover:bg-primary-light text-white text-xs font-bold rounded-xl shadow-lg shadow-primary/10 transition-colors"
          >
            <Save size={14} />
            <span>Save Configuration Settings</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default Settings;
