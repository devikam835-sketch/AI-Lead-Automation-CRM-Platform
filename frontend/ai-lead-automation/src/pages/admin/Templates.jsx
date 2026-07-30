import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { motion } from 'framer-motion';
import { 
  FileCode, 
  Eye, 
  Save, 
  Sparkles, 
  HelpCircle, 
  Laptop,
  CheckCircle,
  Undo
} from 'lucide-react';
import toast from 'react-hot-toast';

const Templates = () => {
  const { templates, updateTemplate } = useApp();
  const [selectedTemplateId, setSelectedTemplateId] = useState(templates[0]?.id || null);
  
  const selectedTemplate = templates.find(t => t.id === selectedTemplateId);

  // Edit fields
  const [editSubject, setEditSubject] = useState('');
  const [editBody, setEditBody] = useState('');

  // Sync edits when selected template changes
  React.useEffect(() => {
    if (selectedTemplate) {
      setEditSubject(selectedTemplate.subject);
      setEditBody(selectedTemplate.body);
    }
  }, [selectedTemplateId]);

  const handleSave = () => {
    updateTemplate(selectedTemplateId, {
      subject: editSubject,
      body: editBody
    });
    toast.success("Outreach Template saved successfully!");
  };

  const handleInsertTag = (tag) => {
    setEditBody(prev => prev + ` ${tag}`);
  };

  // Compile Body text replacements for preview
  const compilePreviewBody = (text) => {
    if (!text) return '';
    return text
      .replace(/\{\{lead_name\}\}/g, 'Sarah Jenkins')
      .replace(/\{\{company\}\}/g, 'Enterprise Tech')
      .replace(/\{\{calendar_link\}\}/g, 'https://leadai.io/book/meeting-slots')
      .replace(/\{\{onboarding_link\}\}/g, 'https://leadai.io/onboarding-get-started');
  };

  const compilePreviewSubject = (text) => {
    if (!text) return '';
    return text.replace(/\{\{company\}\}/g, 'Enterprise Tech');
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden glassmorphism bg-white/40 dark:bg-slate-900/10">
      
      {/* LEFT PANEL: Selector & Editor */}
      <div className="w-full md:w-6/12 border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between overflow-hidden text-left bg-white/60 dark:bg-slate-900/40">
        
        {/* Selector Header */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 space-y-3 flex-shrink-0">
          <label className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Select Outreach Template</label>
          <div className="flex flex-wrap gap-2">
            {templates.map((temp) => (
              <button
                key={temp.id}
                onClick={() => setSelectedTemplateId(temp.id)}
                className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all ${temp.id === selectedTemplateId ? 'bg-primary text-white border-primary shadow-sm' : 'bg-slate-50 dark:bg-slate-800 text-slate-400 hover:text-white border-slate-200 dark:border-slate-700/80'}`}
              >
                {temp.name}
              </button>
            ))}
          </div>
        </div>

        {/* Editor Form */}
        {selectedTemplate ? (
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {/* Subject Input */}
            <div className="space-y-1.5">
              <label className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Email Subject</label>
              <input 
                type="text" 
                value={editSubject}
                onChange={(e) => setEditSubject(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs text-slate-800 dark:text-slate-100 focus:outline-none"
              />
            </div>

            {/* Merge Tag Helpers */}
            <div className="space-y-1.5">
              <label className="text-[9px] font-black uppercase text-slate-400 tracking-wider block">Insert AI Variables</label>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { tag: '{{lead_name}}', desc: 'Lead Name' },
                  { tag: '{{company}}', desc: 'Company' },
                  { tag: '{{calendar_link}}', desc: 'Calendar Link' },
                  { tag: '{{onboarding_link}}', desc: 'Onboarding Link' }
                ].map(t => (
                  <button
                    key={t.tag}
                    onClick={() => handleInsertTag(t.tag)}
                    className="px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-white border border-slate-200 dark:border-slate-700 rounded-lg text-[10px] font-semibold transition-all"
                  >
                    {t.desc}
                  </button>
                ))}
              </div>
            </div>

            {/* Body TextArea Editor */}
            <div className="space-y-1.5">
              <label className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Email Body (Rich text markdown format)</label>
              <textarea
                value={editBody}
                onChange={(e) => setEditBody(e.target.value)}
                rows={11}
                className="w-full bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 text-xs font-mono text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary resize-none leading-relaxed"
              />
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center p-6 text-slate-400">
            <span>Select a template to configure editor.</span>
          </div>
        )}

        {/* Save Footer bar */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 flex items-center justify-between flex-shrink-0">
          <span className="text-[10px] text-slate-400 font-semibold">Changes are autosaved locally in Context.</span>
          <button
            onClick={handleSave}
            className="flex items-center gap-1.5 px-4 py-2 bg-primary hover:bg-primary-light text-white text-xs font-bold rounded-xl shadow-md shadow-primary/10 transition-colors"
          >
            <Save size={14} />
            <span>Save Template</span>
          </button>
        </div>
      </div>

      {/* RIGHT PANEL: Live Mail Mock Preview */}
      <div className="hidden md:flex flex-1 bg-white/20 dark:bg-slate-900/20 flex-col overflow-hidden text-left p-6">
        <div className="flex items-center gap-2 mb-4 border-b border-slate-200 dark:border-slate-850 pb-3">
          <Eye size={16} className="text-slate-400" />
          <h3 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">Live CRM Outreach Preview</h3>
        </div>

        {/* Mock Browser/Email Frame */}
        <div className="flex-1 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-2xl flex flex-col shadow-lg overflow-hidden select-text">
          {/* Email header mock */}
          <div className="p-4 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-850 space-y-2 text-xs">
            <div className="flex items-center gap-2 text-slate-400">
              <span className="w-16 font-semibold">From:</span>
              <span className="text-slate-700 dark:text-slate-200 font-medium">LeadAI Automation Engine &lt;outreach@leadai.io&gt;</span>
            </div>
            <div className="flex items-center gap-2 text-slate-400">
              <span className="w-16 font-semibold">To:</span>
              <span className="text-slate-700 dark:text-slate-200 font-medium">Sarah Jenkins &lt;sarah.j@enterprise-tech.io&gt;</span>
            </div>
            <div className="flex items-center gap-2 text-slate-400">
              <span className="w-16 font-semibold">Subject:</span>
              <span className="text-slate-800 dark:text-white font-bold">{compilePreviewSubject(editSubject) || '(No Subject)'}</span>
            </div>
          </div>

          {/* Email Body Mock Rendering */}
          <div className="flex-grow p-6 overflow-y-auto whitespace-pre-line text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
            {compilePreviewBody(editBody) || '(Body is empty)'}
          </div>

          {/* Email Footer mock branding */}
          <div className="p-4 bg-slate-50 dark:bg-slate-900/30 border-t border-slate-100 dark:border-slate-850 text-[10px] text-slate-400 flex items-center justify-between">
            <span>Sent automatically via LeadAI n8n Webhook</span>
            <span className="text-slate-300 dark:text-slate-700">Unsubscribe</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Templates;
