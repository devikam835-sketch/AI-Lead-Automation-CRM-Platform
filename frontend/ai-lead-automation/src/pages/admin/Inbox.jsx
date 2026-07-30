import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  Filter, 
  ChevronRight, 
  Sparkles, 
  Mail, 
  CheckCircle, 
  MailWarning, 
  Reply, 
  AlertTriangle,
  BrainCircuit,
  MessageCircle,
  ThumbsUp,
  Tag,
  Paperclip,
  Check,
  Send
} from 'lucide-react';
import toast from 'react-hot-toast';
import ApiState from '../../components/ApiState';
import ConversationPanel from '../../components/ConversationPanel';

const Inbox = () => {
  const { emails, leads, markEmailStatus, bookMeeting, addNotification, apiLoading, apiError, refreshFromApi } = useApp();
  const [selectedEmailId, setSelectedEmailId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [replyText, setReplyText] = useState('');

  const selectedEmail = emails.find(e => e.id === selectedEmailId);
  const linkedLead = leads.find((l) => l.email === selectedEmail?.senderEmail || l.id === selectedEmail?.leadId);
  const ai = selectedEmail?.aiAnalysis || {
    intent: '',
    confidence: 0,
    leadScore: 0,
    sentiment: '',
    summary: '',
    keywords: [],
    suggestedAction: '',
  };

  React.useEffect(() => {
    refreshFromApi({ silent: true });
  }, [refreshFromApi]);

  React.useEffect(() => {
    if (emails.length > 0 && (!selectedEmailId || !emails.some(e => e.id === selectedEmailId))) {
      setSelectedEmailId(emails[0].id);
    }
  }, [emails, selectedEmailId]);

  // Mark selected email as read if it is "new" status
  React.useEffect(() => {
    if (selectedEmail && selectedEmail.status === 'new') {
      // Mark read after a brief delay
      const timer = setTimeout(() => {
        markEmailStatus(selectedEmailId, 'read');
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [selectedEmailId]);

  // Filtering & Sorting
  const filteredEmails = emails
    .filter(e => {
      const sender = (e.senderName || '').toLowerCase();
      const subject = (e.subject || '').toLowerCase();
      const snippet = (e.snippet || '').toLowerCase();
      const query = searchQuery.toLowerCase();
      const matchSearch = sender.includes(query) || subject.includes(query) || snippet.includes(query);
      if (filterStatus === 'all') return matchSearch;
      if (filterStatus === 'new') return matchSearch && e.status === 'new';
      return matchSearch && e.status === filterStatus;
    })
    .sort((a, b) => {
      if (sortBy === 'newest') {
        return new Date(b.receivedTime) - new Date(a.receivedTime);
      }
      // sort by AI Lead Score
      return (b.aiAnalysis?.leadScore || 0) - (a.aiAnalysis?.leadScore || 0);
    });

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'bg-danger/10 text-danger border-danger/20';
      case 'medium': return 'bg-warning/10 text-warning border-warning/20';
      case 'low':
      default:
        return 'bg-slate-100 dark:bg-slate-800 text-slate-500 border-transparent';
    }
  };

  const getIntentColor = (intent) => {
    if (!intent) return 'bg-slate-100 text-slate-500';
    if (intent.toLowerCase().includes('positive') || intent.toLowerCase().includes('meeting')) {
      return 'bg-success/15 text-success border-success/20';
    }
    if (intent.toLowerCase().includes('question') || intent.toLowerCase().includes('pricing')) {
      return 'bg-accent/15 text-accent border-accent/20';
    }
    if (intent.toLowerCase().includes('unsubscribe') || intent.toLowerCase().includes('negative')) {
      return 'bg-danger/15 text-danger border-danger/20';
    }
    return 'bg-warning/15 text-warning border-warning/20';
  };

  const handleSendReply = () => {
    if (!replyText.trim()) {
      toast.error("Please enter a reply message.");
      return;
    }
    
    // Simulate SMTP delivery
    toast.loading("Sending email via SMTP server...", { id: "smtp-send" });
    
    setTimeout(() => {
      markEmailStatus(selectedEmailId, 'replied');
      toast.success(`Reply successfully dispatched to ${selectedEmail.senderName}`, { id: "smtp-send" });
      addNotification("reply", "Outbound Email Dispatched", `Sent reply template to ${selectedEmail.senderEmail}`);
      
      // Simulate booking if a calendar scheduler was mentioned in intent
      if (selectedEmail.aiAnalysis?.intent === 'Positive Inquiry') {
        setTimeout(() => {
          bookMeeting({
            title: `AI Automatic Sync - ${selectedEmail.senderName}`,
            leadName: selectedEmail.senderName,
            company: selectedEmail.senderEmail.split('@')[1].split('.')[0],
            email: selectedEmail.senderEmail,
            date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            time: "10:30 AM",
            duration: "30 mins",
            type: "Zoom"
          });
          toast.success(`${selectedEmail.senderName} booked a demo call slot! Check your meetings.`);
        }, 3000);
      }
      
      setReplyText('');
    }, 1500);
  };

  return (
    <ApiState loading={apiLoading} error={apiError} onRetry={refreshFromApi}>
    <div className="h-[calc(100vh-8rem)] flex border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden glassmorphism bg-white/40 dark:bg-slate-900/10">
      {/* LEFT PANEL: Email List */}
      <div className="w-full md:w-5/12 border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between">
        
        {/* Inbox Sub-header */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 space-y-3 bg-white/60 dark:bg-slate-900/40">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search sender, subject, tags..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-xl text-xs placeholder-slate-400 focus:outline-none"
            />
          </div>
          
          <div className="flex items-center justify-between gap-2">
            {/* Filter buttons */}
            <div className="flex gap-1.5">
              {['all', 'new', 'replied'].map((st) => (
                <button
                  key={st}
                  onClick={() => setFilterStatus(st)}
                  className={`px-2.5 py-1 text-[10px] font-bold rounded-lg uppercase tracking-wider transition-colors ${filterStatus === st ? 'bg-primary text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-white'}`}
                >
                  {st}
                </button>
              ))}
            </div>

            {/* Sort selectors */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-transparent border border-slate-200 dark:border-slate-800 rounded-lg text-[10px] font-semibold text-slate-500 py-1 px-1.5 focus:outline-none"
            >
              <option value="newest">Newest first</option>
              <option value="score">Lead Score</option>
            </select>
          </div>
        </div>

        {/* Email Cards Container */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80">
          {filteredEmails.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center p-6 text-slate-400">
              <Mail size={32} className="mb-2" />
              <h4 className="text-xs font-bold text-slate-800 dark:text-white">
                {emails.length === 0 ? 'No emails yet' : 'Inbox Clean!'}
              </h4>
              <p className="text-[10px] text-slate-500 mt-0.5">
                {emails.length === 0
                  ? 'Waiting for n8n webhook data. POST to /api/webhooks/n8n/'
                  : 'No emails fit the selected filter criteria.'}
              </p>
              {emails.length === 0 && (
                <button
                  onClick={() => refreshFromApi()}
                  className="mt-3 px-3 py-1.5 text-[10px] font-bold rounded-lg bg-primary text-white"
                >
                  Refresh
                </button>
              )}
            </div>
          ) : (
            filteredEmails.map((email) => (
              <div
                key={email.id}
                onClick={() => setSelectedEmailId(email.id)}
                className={`
                  p-4 cursor-pointer transition-all relative flex flex-col gap-2.5 text-left border-l-4
                  ${email.id === selectedEmailId 
                    ? 'bg-slate-100/70 dark:bg-slate-800/50 border-primary' 
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/20 border-transparent'}
                `}
              >
                {/* Header row */}
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs font-bold text-slate-800 dark:text-white truncate">{email.senderName}</h4>
                  <span className="text-[9px] text-slate-400 whitespace-nowrap">
                    {new Date(email.receivedTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                
                {/* Subject & Snippet */}
                <div className="space-y-0.5 min-w-0">
                  <h5 className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 truncate">{email.subject}</h5>
                  <p className="text-[10px] text-slate-400 line-clamp-1">{email.snippet}</p>
                </div>

                {/* Metadata badges row */}
                <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {/* Priority Badge */}
                    <span className={`text-[8px] uppercase font-extrabold px-1.5 py-0.5 rounded border ${getPriorityColor(email.priority)}`}>
                      {email.priority}
                    </span>
                    
                    {/* Intent Tag */}
                    {email.aiAnalysis?.intent && (
                      <span className={`text-[8px] uppercase font-extrabold px-1.5 py-0.5 rounded border ${getIntentColor(email.aiAnalysis.intent)}`}>
                        {email.aiAnalysis.intent}
                      </span>
                    )}
                  </div>
                  
                  {email.aiAnalysis?.leadScore > 0 && (
                    <div className="flex items-center gap-1">
                      <Sparkles size={10} className="text-accent" />
                      <span className="text-[10px] font-black text-slate-700 dark:text-slate-300">
                        Score: {email.aiAnalysis.leadScore}
                      </span>
                    </div>
                  )}
                </div>

                {/* Unread circle marker */}
                {email.status === 'new' && (
                  <span className="absolute top-4 right-4 w-2 h-2 bg-primary rounded-full animate-pulse" />
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* RIGHT PANEL: AI Details & Content */}
      <div className="hidden md:flex flex-1 bg-white/30 dark:bg-slate-900/30 flex-col justify-between overflow-hidden">
        {selectedEmail ? (
          <div className="flex-1 flex flex-col justify-between overflow-hidden">
            {/* Header Subject Info */}
            <div className="p-6 border-b border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/40 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="min-w-0 text-left">
                <h2 className="text-sm font-bold text-slate-800 dark:text-white truncate">{selectedEmail.subject}</h2>
                <div className="flex items-center gap-2 mt-1.5 text-[10px] text-slate-500">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">{selectedEmail.senderName}</span>
                  <span>&lt;{selectedEmail.senderEmail}&gt;</span>
                  <span>•</span>
                  <span>{new Date(selectedEmail.receivedTime).toLocaleString()}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className="text-[10px] bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold px-2 py-1 rounded-xl text-slate-500 flex items-center gap-1 uppercase tracking-wide">
                  Status: {selectedEmail.status}
                </span>
              </div>
            </div>

            {/* Email + AI Details Content Viewport */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Original Email Card */}
                <div className="lg:col-span-2 space-y-4">
                  <div className="glassmorphism-card rounded-2xl p-5 border border-slate-200 dark:border-slate-800 text-left">
                    <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
                      <Mail className="text-slate-400" size={16} />
                      <h4 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">Original Inbound Content</h4>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                      {selectedEmail.body}
                    </p>
                  </div>
                  
                  {/* Custom SMTP Draft Reply Box */}
                  <div className="glassmorphism-card rounded-2xl p-5 border border-slate-200 dark:border-slate-800 text-left space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                      <div className="flex items-center gap-2">
                        <Reply className="text-primary dark:text-accent" size={16} />
                        <h4 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">Outbound Dispatcher</h4>
                      </div>
                      <span className="text-[9px] font-bold text-slate-400">SMTP Active</span>
                    </div>
                    
                    <textarea
                      placeholder={`Draft reply to ${selectedEmail.senderName}... (e.g., "Hi ${selectedEmail.senderName.split(' ')[0]}, I'd love to sync on Tuesday...")`}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      rows={4}
                      className="w-full bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-xs placeholder-slate-500 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary resize-none"
                    />

                    <div className="flex items-center justify-between gap-4 pt-1">
                      {/* Pre-written suggest shortcut */}
                      <button
                        onClick={() => setReplyText(`Hi ${selectedEmail.senderName.split(' ')[0]},\n\nThanks for reaching out! We'd love to discuss how LeadAI can scale workflows for ${selectedEmail.senderEmail.split('@')[1].split('.')[0]}. You can book a time directly on our scheduler: https://leadai.io/calendar/book\n\nBest regards,\nAlex Mercer`)}
                        className="text-[10px] text-accent font-semibold hover:underline"
                      >
                        Auto-fill suggestion
                      </button>
                      <button
                        onClick={handleSendReply}
                        className="px-4 py-2 bg-primary hover:bg-primary-light text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all shadow-md shadow-primary/10"
                      >
                        <span>Send Reply</span>
                        <Send size={12} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* AI Analysis Cards Pane */}
                <div className="space-y-4 text-left">
                  {/* Core AI Classification Metrics */}
                  <div className="glassmorphism-card rounded-2xl p-5 border border-primary/20 dark:border-primary/20 space-y-4">
                    <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-850 pb-3 text-primary dark:text-accent">
                      <BrainCircuit size={16} />
                      <h4 className="text-xs font-bold uppercase tracking-wider">AI Classification Results</h4>
                    </div>

                    <div className="space-y-3.5">
                      {/* Intent */}
                      <div className="space-y-1">
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Classification Intent</span>
                        <div className="text-xs font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
                          {ai.intent ? (
                            <span className={`px-2 py-0.5 rounded-lg border text-[10px] ${getIntentColor(ai.intent)}`}>
                              {ai.intent}
                            </span>
                          ) : (
                            <span className="text-[10px] text-slate-400">Pending AI analysis</span>
                          )}
                          {ai.confidence > 0 && (
                            <span className="text-[10px] text-slate-400">({ai.confidence}% Confidence)</span>
                          )}
                        </div>
                      </div>

                      {/* Lead Score */}
                      <div className="space-y-1">
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Lead Qualification Score</span>
                        <div className="flex items-center gap-2">
                          <div className="h-2 flex-1 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full ${ai.leadScore > 80 ? 'bg-success' : ai.leadScore > 50 ? 'bg-warning' : 'bg-danger'}`}
                              style={{ width: `${Math.max(ai.leadScore, 0)}%` }}
                            />
                          </div>
                          <span className="text-xs font-black text-slate-800 dark:text-white">{ai.leadScore}/100</span>
                        </div>
                      </div>

                      {/* Sentiment */}
                      <div className="space-y-1">
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Text Sentiment</span>
                        <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                          {ai.sentiment ? (
                            <>
                              <ThumbsUp size={12} className="text-emerald-500" />
                              <span>{ai.sentiment}</span>
                            </>
                          ) : (
                            <span className="text-slate-400">Not analyzed</span>
                          )}
                        </p>
                      </div>

                      {/* Summary */}
                      <div className="space-y-1">
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">AI Synopsis Summary</span>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                          {ai.summary || selectedEmail.snippet || 'No AI summary available yet.'}
                        </p>
                      </div>

                      {/* Keywords */}
                      <div className="space-y-1">
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Extracted Keywords</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {ai.keywords.length > 0 ? ai.keywords.map(kw => (
                            <span key={kw} className="text-[9px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-md flex items-center gap-0.5 border border-slate-200 dark:border-slate-700">
                              <Tag size={8} /> {kw}
                            </span>
                          )) : (
                            <span className="text-[10px] text-slate-400">No keywords extracted</span>
                          )}
                        </div>
                      </div>

                      {/* Suggested Action */}
                      <div className="space-y-1 border-t border-slate-100 dark:border-slate-800 pt-3">
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Suggested Action</span>
                        <p className="text-xs font-bold text-primary dark:text-accent mt-0.5">
                          {ai.suggestedAction || 'Review and reply manually'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

              </div>

              <div className="glassmorphism-card rounded-2xl p-5 border border-slate-200 dark:border-slate-800">
                <div className="flex flex-wrap gap-4 mb-4 text-[11px]">
                  <div><span className="text-slate-400 block text-[9px] uppercase font-bold">Pipeline Stage</span><span className="font-semibold">{linkedLead?.pipelineStage || selectedEmail.pipelineStage || 'Initial Outreach'}</span></div>
                  <div><span className="text-slate-400 block text-[9px] uppercase font-bold">Meeting Status</span><span className="font-semibold">{linkedLead?.meetingStatus || selectedEmail.meetingStatus || 'None'}</span></div>
                  <div><span className="text-slate-400 block text-[9px] uppercase font-bold">Thread ID</span><span className="font-semibold break-all">{linkedLead?.threadId || selectedEmail.threadId || '—'}</span></div>
                </div>
                <ConversationPanel lead={linkedLead} email={selectedEmail} />
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-slate-400">
            <Mail size={40} className="mb-2" />
            <h4 className="text-sm font-bold text-slate-800 dark:text-white">No Email Selected</h4>
            <p className="text-xs text-slate-500">Pick an inbound inquiry from the sidebar inbox thread.</p>
          </div>
        )}
      </div>
    </div>
    </ApiState>
  );
};

export default Inbox;
