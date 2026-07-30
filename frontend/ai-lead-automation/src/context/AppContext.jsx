import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { INITIAL_TEMPLATES, AUTOMATION_SIMULATION_STEPS, PIPELINE_STAGES } from '../constants/mockData';
import api from '../services/api';
import { normalizeEmailList } from '../utils/normalizeApi';
import { normalizeLeadList } from '../utils/normalizeLead';

const AppContext = createContext(undefined);

export const AppProvider = ({ children }) => {
  const [activeRole, setActiveRole] = useState(() => {
    return localStorage.getItem('app_role') || 'admin';
  });

  const [user, setUser] = useState({
    name: "Alex Mercer",
    email: "alex.mercer@leadai.io",
    phone: "+1 (555) 234-5678",
    company: "SaaS Rocket Inc.",
    role: "Senior System Architect",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100"
  });

  const [emails, setEmails] = useState([]);
  const [leads, setLeads] = useState([]);
  const [meetings, setMeetings] = useState([]);
  const [templates, setTemplates] = useState(() => {
    const saved = localStorage.getItem('app_templates');
    return saved ? JSON.parse(saved) : INITIAL_TEMPLATES;
  });

  const [dashboardData, setDashboardData] = useState(null);
  const [dashboardMetrics, setDashboardMetrics] = useState(null);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [apiLoading, setApiLoading] = useState(true);
  const [apiError, setApiError] = useState(null);

  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('app_settings');
    return saved ? JSON.parse(saved) : {
      automationDelay: 15,
      replyDetectionTime: 10,
      smtpHost: "smtp.mailgun.org",
      smtpPort: "587",
      smtpUser: "postmaster@leadai.io",
      theme: "dark",
      language: "en",
      notifyOnMeeting: true,
      notifyOnReply: true,
      notifyOnQualify: true
    };
  });

  const [theme, setTheme] = useState(settings.theme || 'dark');
  const [simulationSteps, setSimulationSteps] = useState(AUTOMATION_SIMULATION_STEPS);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationStatus, setSimulationStatus] = useState("idle");
  const hasLoadedOnce = useRef(false);

  const refreshFromApi = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setApiLoading(true);
    }
    setApiError(null);

    try {
      const [dashboardResult, leadsResult, emailsResult, analyticsResult] = await Promise.allSettled([
        api.getDashboard(),
        api.getLeads(),
        api.getEmails(),
        api.getAnalytics(),
      ]);

      const errors = [];

      if (dashboardResult.status === 'fulfilled') {
        const dashboard = dashboardResult.value;
        setDashboardData(dashboard);
        setDashboardMetrics(dashboard.metrics);
        setMeetings(dashboard.meetings || []);
        setNotifications(dashboard.notifications || []);
        setSimulationStatus(dashboard.workflowStatus || 'idle');
        if (emailsResult.status !== 'fulfilled') {
          setEmails(normalizeEmailList(dashboard.emails));
        }
      } else {
        errors.push(dashboardResult.reason?.message || 'Dashboard failed');
      }

      if (leadsResult.status === 'fulfilled') {
        setLeads(normalizeLeadList(leadsResult.value || []));
      } else {
        errors.push(leadsResult.reason?.message || 'Leads failed');
      }

      if (emailsResult.status === 'fulfilled') {
        setEmails(emailsResult.value || []);
      } else {
        errors.push(emailsResult.reason?.message || 'Emails failed');
      }

      if (analyticsResult.status === 'fulfilled') {
        setAnalyticsData(analyticsResult.value);
      } else {
        errors.push(analyticsResult.reason?.message || 'Analytics failed');
      }

      if (emailsResult.status !== 'fulfilled' && dashboardResult.status !== 'fulfilled') {
        setApiError(errors.join(' · ') || 'Failed to connect to backend');
      } else if (errors.length > 0) {
        console.warn('Partial API errors:', errors);
      }

      hasLoadedOnce.current = true;
    } catch (err) {
      console.error('API fetch failed:', err);
      setApiError(err.message || 'Failed to connect to backend');
    } finally {
      setApiLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshFromApi();
    const interval = setInterval(() => refreshFromApi({ silent: true }), 10000);
    const onFocus = () => refreshFromApi({ silent: true });
    window.addEventListener('focus', onFocus);
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', onFocus);
    };
  }, [refreshFromApi]);

  useEffect(() => {
    localStorage.removeItem('app_leads');
    localStorage.removeItem('app_emails');
    localStorage.removeItem('app_meetings');
  }, []);

  useEffect(() => {
    localStorage.setItem('app_role', activeRole);
  }, [activeRole]);

  useEffect(() => {
    localStorage.setItem('app_templates', JSON.stringify(templates));
  }, [templates]);

  useEffect(() => {
    localStorage.setItem('app_settings', JSON.stringify(settings));
    setTheme(settings.theme);
  }, [settings]);

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      document.body.classList.add('dark');
    } else {
      root.classList.remove('dark');
      document.body.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setSettings(prev => ({ ...prev, theme: nextTheme }));
  };

  const switchRole = (role) => {
    setActiveRole(role);
  };

  const markEmailStatus = (emailId, status) => {
    setEmails(prev => prev.map(e => e.id === emailId ? { ...e, status } : e));
  };

  const addLead = (lead) => {
    setLeads(prev => [lead, ...prev]);
  };

  const updateLeadStatus = (leadId, newStatus) => {
    setLeads(prev => prev.map(l => {
      if (l.id === leadId) {
        const activities = [
          {
            id: `act-${Date.now()}`,
            type: "status_change",
            content: `Status updated to '${newStatus}'`,
            date: new Date().toISOString().replace('T', ' ').slice(0, 16)
          },
          ...(l.activities || [])
        ];
        return {
          ...l,
          status: newStatus,
          updatedDate: new Date().toISOString().split('T')[0],
          activities
        };
      }
      return l;
    }));
  };

  const updateLeadNotes = (leadId, notes) => {
    setLeads(prev => prev.map(l => l.id === leadId ? { ...l, notes, updatedDate: new Date().toISOString().split('T')[0] } : l));
  };

  const addNotification = (type, title, desc) => {
    const newNotif = {
      id: `not-${Date.now()}`,
      type,
      title,
      desc,
      time: "Just now",
      read: false
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const markAllNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const bookMeeting = (meeting) => {
    const newMeeting = {
      id: `mt-${Date.now()}`,
      ...meeting,
      status: "Confirmed"
    };
    setMeetings(prev => [...prev, newMeeting]);
    addNotification("meeting", "Meeting Booked", `${meeting.leadName} booked a demo via CRM scheduler`);
  };

  const updateTemplate = (id, updatedFields) => {
    setTemplates(prev => prev.map(t => t.id === id ? { ...t, ...updatedFields } : t));
  };

  const runSimulation = async () => {
    if (isSimulating) return;

    setIsSimulating(true);
    setSimulationStatus("running");

    setSimulationSteps(prev => prev.map((s, idx) => ({
      ...s,
      status: idx === 0 ? "running" : "waiting"
    })));

    const delayBetweenSteps = 1800;
    let currentStepIndex = 0;

    const runNextStep = () => {
      if (currentStepIndex >= AUTOMATION_SIMULATION_STEPS.length) {
        setIsSimulating(false);
        setSimulationStatus("completed");
        refreshFromApi();
        return;
      }

      setSimulationSteps(prev => prev.map((step, idx) => {
        if (idx === currentStepIndex) {
          return { ...step, status: "completed" };
        }
        if (idx === currentStepIndex + 1) {
          return { ...step, status: "running" };
        }
        return step;
      }));

      currentStepIndex++;
      setTimeout(runNextStep, delayBetweenSteps);
    };

    try {
      await api.startWorkflow({ trigger: 'dashboard_simulation' });
      addNotification("system", "Workflow Triggered", "n8n outreach workflow started via API.");
    } catch (err) {
      console.error('Workflow trigger failed:', err);
      addNotification("system", "Workflow Queued Locally", "Workflow started locally. Configure N8N_WEBHOOK_URL for live n8n sync.");
    }

    setTimeout(runNextStep, delayBetweenSteps);
  };

  return (
    <AppContext.Provider value={{
      activeRole,
      switchRole,
      user,
      setUser,
      emails,
      setEmails,
      leads,
      setLeads,
      meetings,
      setMeetings,
      templates,
      setTemplates,
      settings,
      setSettings,
      theme,
      toggleTheme,
      notifications,
      markAllNotificationsRead,
      addNotification,
      simulationSteps,
      isSimulating,
      simulationStatus,
      runSimulation,
      markEmailStatus,
      addLead,
      updateLeadStatus,
      updateLeadNotes,
      bookMeeting,
      updateTemplate,
      dashboardData,
      dashboardMetrics,
      analyticsData,
      apiLoading,
      apiError,
      refreshFromApi,
      PIPELINE_STAGES,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
