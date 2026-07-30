import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Sparkles, 
  ArrowRight, 
  Play, 
  ShieldCheck, 
  TrendingUp, 
  MailCheck, 
  MessagesSquare, 
  Zap,
  CheckCircle,
  Globe,
  Quote
} from 'lucide-react';

const Landing = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100 } }
  };

  return (
    <div className="min-h-screen text-slate-100 mesh-gradient-dark select-none overflow-x-hidden">
      {/* Navbar Header */}
      <nav className="max-w-7xl mx-auto px-6 py-6 flex items-center justify-between border-b border-white/5 bg-slate-950/40 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="bg-primary text-white p-2 rounded-xl">
            <Sparkles size={18} className="text-accent" />
          </div>
          <span className="font-extrabold text-lg tracking-wide bg-gradient-to-r from-white to-accent bg-clip-text text-transparent">LeadAI</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-xs font-semibold text-slate-400">
          <a href="#features" className="hover:text-white transition-colors">Features</a>
          <a href="#statistics" className="hover:text-white transition-colors">Performance</a>
          <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
          <a href="#testimonials" className="hover:text-white transition-colors">Testimonials</a>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/login" className="text-xs font-semibold text-slate-300 hover:text-white px-4 py-2 rounded-xl hover:bg-white/5 transition-all">Sign In</Link>
          <Link to="/login" className="text-xs font-semibold bg-primary hover:bg-primary-light text-white px-4 py-2.5 rounded-xl shadow-lg shadow-primary/25 transition-all flex items-center gap-1.5">
            <span>Get Started</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 pt-20 pb-24 text-center relative">
        {/* Decorative ambient glowing background */}
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] pointer-events-none -z-10" />

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-6 max-w-4xl mx-auto"
        >
          {/* Tagline Badge */}
          <motion.div variants={itemVariants} className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-primary/10 border border-primary/25 rounded-full text-xs font-bold text-accent">
            <Sparkles size={14} className="animate-spin-slow" />
            <span>AI Lead Automation Platform</span>
          </motion.div>

          {/* Headline */}
          <motion.h1 variants={itemVariants} className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-[1.1] md:leading-[1.15]">
            Automate Your Entire <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-primary-light via-accent to-emerald-400 bg-clip-text text-transparent">Lead Engagement</span> using AI
          </motion.h1>

          {/* Subtitle */}
          <motion.p variants={itemVariants} className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Automatically detect interested customers, trigger smart meeting invitations, monitor reply behaviors, and send intelligent follow-ups without write-up latency.
          </motion.p>

          {/* Call to Actions */}
          <motion.div variants={itemVariants} className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <Link 
              to="/login" 
              className="px-6 py-3.5 bg-primary hover:bg-primary-light text-white text-sm font-semibold rounded-xl shadow-xl shadow-primary/20 transition-all flex items-center gap-2 group"
            >
              <span>Start Free Trial</span>
              <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
            </Link>
            <Link 
              to="/login"
              className="px-6 py-3.5 bg-slate-800/80 hover:bg-slate-700 text-slate-200 hover:text-white text-sm font-semibold rounded-xl border border-slate-700/60 transition-all flex items-center gap-2"
            >
              <Play size={16} className="fill-slate-200" />
              <span>Watch Product Demo</span>
            </Link>
          </motion.div>
        </motion.div>

        {/* Floating Email Cards Demo Graphics */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, type: "spring", stiffness: 50 }}
          className="mt-16 relative mx-auto max-w-5xl rounded-2xl border border-white/10 bg-slate-900/60 p-4 shadow-2xl backdrop-blur-md"
        >
          <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
          
          {/* Simulated Browser Bar */}
          <div className="flex items-center justify-between pb-3 border-b border-white/5 text-slate-500 text-xs px-2">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-danger/55" />
              <span className="w-2.5 h-2.5 rounded-full bg-warning/55" />
              <span className="w-2.5 h-2.5 rounded-full bg-success/55" />
            </div>
            <div className="bg-slate-950/60 px-6 py-1 rounded-md text-[10px] tracking-wide text-slate-400 select-none">
              app.leadai.io/automation
            </div>
            <Globe size={14} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
            {/* Simulation Card 1 */}
            <div className="bg-slate-950/40 p-4 rounded-xl border border-white/5 text-left space-y-3 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-16 h-16 bg-primary/5 rounded-bl-full pointer-events-none" />
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-500 uppercase">Incoming Inbound</span>
                <span className="px-2 py-0.5 bg-primary/10 border border-primary/20 text-accent text-[9px] font-extrabold rounded-md">Sarah Jenkins</span>
              </div>
              <h4 className="text-xs font-semibold text-white">Inquiry about automated outreach</h4>
              <p className="text-[10px] text-slate-400 line-clamp-2">“I saw your product demonstration. We are looking to scale our lead generation workflows for Q3...”</p>
              <div className="flex items-center gap-2 pt-1 border-t border-white/5 text-[9px] text-slate-500">
                <span>Confidence: 96%</span>
                <span>•</span>
                <span>Sentiment: Positive</span>
              </div>
            </div>

            {/* Simulation Card 2 - AI Processing */}
            <div className="bg-slate-950/40 p-4 rounded-xl border border-primary/30 text-left space-y-3 relative overflow-hidden group shadow-lg shadow-primary/5">
              <div className="absolute top-0 right-0 w-16 h-16 bg-accent/10 rounded-bl-full pointer-events-none" />
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-accent uppercase flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-accent rounded-full animate-ping" />
                  AI Classifier Running
                </span>
                <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[9px] font-extrabold rounded-md">Score: 92%</span>
              </div>
              <h4 className="text-xs font-semibold text-white">Intent: Positive Inquiry</h4>
              <p className="text-[10px] text-slate-400">Automatic categorization complete. CRM record created in 'Interested' column. Meeting invitation draft generated.</p>
              <div className="flex items-center gap-2 pt-1 border-t border-white/5 text-[9px] text-accent">
                <span>Suggested Action: Auto-Send Scheduler</span>
              </div>
            </div>

            {/* Simulation Card 3 - Response */}
            <div className="bg-slate-950/40 p-4 rounded-xl border border-white/5 text-left space-y-3 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-500/5 rounded-bl-full pointer-events-none" />
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-500 uppercase">n8n Outreach</span>
                <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[9px] font-extrabold rounded-md">Action Sent</span>
              </div>
              <h4 className="text-xs font-semibold text-white">Subject: Demo Call schedule</h4>
              <p className="text-[10px] text-slate-400 line-clamp-2">“Hi Sarah, thanks for reaching out. Could you pick a convenient slot on my calendar link here: calendar_link...”</p>
              <div className="flex items-center gap-2 pt-1 border-t border-white/5 text-[9px] text-emerald-400 flex items-center gap-1">
                <ShieldCheck size={10} />
                <span>Scheduler Hook Armed</span>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section id="features" className="max-w-7xl mx-auto px-6 py-20 border-t border-white/5 relative">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white">The Zero-Effort Lead Automation Engine</h2>
          <p className="text-slate-400 text-xs sm:text-sm max-w-xl mx-auto">Everything technical happens in the background. Keep your pipeline full while focusing exclusively on qualified, confirmed meetings.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Feature 1 */}
          <div className="bg-slate-900/40 p-6 rounded-2xl border border-white/5 space-y-4 hover:border-primary/30 transition-all group">
            <div className="bg-primary/10 text-accent p-3 rounded-xl w-fit group-hover:bg-primary group-hover:text-white transition-all">
              <Zap size={20} />
            </div>
            <h3 className="text-sm font-bold text-white">Instant AI Reading</h3>
            <p className="text-xs text-slate-400 leading-relaxed">Reads inbound mails instantly. Evaluates sentiment, details, and score values without delay.</p>
          </div>

          {/* Feature 2 */}
          <div className="bg-slate-900/40 p-6 rounded-2xl border border-white/5 space-y-4 hover:border-primary/30 transition-all group">
            <div className="bg-primary/10 text-accent p-3 rounded-xl w-fit group-hover:bg-primary group-hover:text-white transition-all">
              <MessagesSquare size={20} />
            </div>
            <h3 className="text-sm font-bold text-white">Intent Classification</h3>
            <p className="text-xs text-slate-400 leading-relaxed">Differentiates organic customer inquiries from junk subscriptions, filtering positive interests with 98.4% accuracy.</p>
          </div>

          {/* Feature 3 */}
          <div className="bg-slate-900/40 p-6 rounded-2xl border border-white/5 space-y-4 hover:border-primary/30 transition-all group">
            <div className="bg-primary/10 text-accent p-3 rounded-xl w-fit group-hover:bg-primary group-hover:text-white transition-all">
              <MailCheck size={20} />
            </div>
            <h3 className="text-sm font-bold text-white">Intelligent Follow-ups</h3>
            <p className="text-xs text-slate-400 leading-relaxed">Monitors inbox replies. If a prospect hasn't scheduled in 48 hours, the system drafts and sends a polite follow-up nudge.</p>
          </div>

          {/* Feature 4 */}
          <div className="bg-slate-900/40 p-6 rounded-2xl border border-white/5 space-y-4 hover:border-primary/30 transition-all group">
            <div className="bg-primary/10 text-accent p-3 rounded-xl w-fit group-hover:bg-primary group-hover:text-white transition-all">
              <ShieldCheck size={20} />
            </div>
            <h3 className="text-sm font-bold text-white">Enterprise CRM Sync</h3>
            <p className="text-xs text-slate-400 leading-relaxed">Out-of-the-box integrations with Salesforce, HubSpot, or n8n webhooks. Sync lead statuses automatically.</p>
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section id="statistics" className="bg-slate-950/60 border-y border-white/5 py-16">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
          <div className="space-y-2">
            <h3 className="text-4xl sm:text-5xl font-black text-white bg-gradient-to-r from-primary-light to-accent bg-clip-text text-transparent">85%</h3>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Outreach Delay Reduction</p>
            <p className="text-[11px] text-slate-500 max-w-[200px] mx-auto">Emails analyzed and acted on within 90 seconds of arriving.</p>
          </div>
          <div className="space-y-2 border-y sm:border-y-0 sm:border-x border-white/5 py-8 sm:py-0">
            <h3 className="text-4xl sm:text-5xl font-black text-emerald-400">3.2x</h3>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Meetings Booked Increase</p>
            <p className="text-[11px] text-slate-500 max-w-[200px] mx-auto">Continuous automated schedulers optimize sales calendars.</p>
          </div>
          <div className="space-y-2">
            <h3 className="text-4xl sm:text-5xl font-black text-white bg-gradient-to-r from-accent to-emerald-400 bg-clip-text text-transparent">98.4%</h3>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">AI Intent Accuracy</p>
            <p className="text-[11px] text-slate-500 max-w-[200px] mx-auto">Advanced linguistic parsing identifies interested leads.</p>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">Loved by Sales Operations</h2>
          <p className="text-slate-400 text-xs sm:text-sm">Hear from hyper-growth teams automated by our AI workflow solutions.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Card 1 */}
          <div className="bg-slate-900/40 p-6 rounded-2xl border border-white/5 space-y-6 text-left relative">
            <Quote size={32} className="text-primary/25 absolute top-6 right-6" />
            <p className="text-xs sm:text-sm text-slate-300 italic leading-relaxed">
              “Our sales development team spent hours reading emails and scheduling meetings. The n8n + LeadAI combination automated the top 60% of our funnel completely. Best ROI of the year.”
            </p>
            <div className="flex items-center gap-3">
              <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100" alt="Sarah" className="w-10 h-10 rounded-full object-cover" />
              <div>
                <h5 className="text-xs font-bold text-white">Sarah Jenkins</h5>
                <p className="text-[10px] text-slate-500">VP of Sales Operations | Enterprise Tech</p>
              </div>
            </div>
          </div>

          {/* Card 2 */}
          <div className="bg-slate-900/40 p-6 rounded-2xl border border-white/5 space-y-6 text-left relative">
            <Quote size={32} className="text-primary/25 absolute top-6 right-6" />
            <p className="text-xs sm:text-sm text-slate-300 italic leading-relaxed">
              “The AI categorization was something we were highly skeptical about. After thousands of processing runs, the system has proven to be cleaner and more accurate than junior Senders.”
            </p>
            <div className="flex items-center gap-3">
              <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=100" alt="Sarah" className="w-10 h-10 rounded-full object-cover" />
              <div>
                <h5 className="text-xs font-bold text-white">David Miller</h5>
                <p className="text-[10px] text-slate-500">Director of Growth | Apex Corp</p>
              </div>
            </div>
          </div>

          {/* Card 3 */}
          <div className="bg-slate-900/40 p-6 rounded-2xl border border-white/5 space-y-6 text-left relative">
            <Quote size={32} className="text-primary/25 absolute top-6 right-6" />
            <p className="text-xs sm:text-sm text-slate-300 italic leading-relaxed">
              “Set up our SMTP, pre-designed templates, and custom webhook in under 30 minutes. We've seen our meeting booking rate triple in the first three weeks of deploying.”
            </p>
            <div className="flex items-center gap-3">
              <img src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=100" alt="Sarah" className="w-10 h-10 rounded-full object-cover" />
              <div>
                <h5 className="text-xs font-bold text-white">Elena Rostova</h5>
                <p className="text-[10px] text-slate-500">COO | Nordic Ventures</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Cards */}
      <section id="pricing" className="max-w-7xl mx-auto px-6 py-20 border-t border-white/5">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">Simple, Transparent Pricing</h2>
          <p className="text-slate-400 text-xs sm:text-sm">Deploy on our cloud infrastructure or connect to your own endpoints.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {/* Plan 1 */}
          <div className="bg-slate-900/40 p-8 rounded-2xl border border-white/5 space-y-6 text-left flex flex-col justify-between">
            <div className="space-y-4">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-800/50 px-2.5 py-1 rounded">Starter</span>
              <div className="flex items-baseline gap-1">
                <h3 className="text-3xl font-black text-white">$49</h3>
                <span className="text-xs text-slate-500">/ month</span>
              </div>
              <p className="text-xs text-slate-400">Great for individual operators or founders starting outbound automations.</p>
              <div className="h-px bg-white/5" />
              <ul className="text-xs text-slate-300 space-y-3">
                <li className="flex items-center gap-2"><CheckCircle size={14} className="text-primary" /> <span>500 emails processed / mo</span></li>
                <li className="flex items-center gap-2"><CheckCircle size={14} className="text-primary" /> <span>1 active automation workflow</span></li>
                <li className="flex items-center gap-2"><CheckCircle size={14} className="text-primary" /> <span>Standard SMTP connection</span></li>
                <li className="flex items-center gap-2"><CheckCircle size={14} className="text-primary" /> <span>Community support docs</span></li>
              </ul>
            </div>
            <Link to="/login" className="w-full text-center py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold mt-6 block transition-colors">Start Free Trial</Link>
          </div>

          {/* Plan 2 - Recommended */}
          <div className="bg-slate-900/60 p-8 rounded-2xl border border-primary/40 space-y-6 text-left flex flex-col justify-between relative shadow-xl shadow-primary/5">
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-primary px-3 py-1 rounded-full text-[9px] font-black uppercase text-white tracking-widest shadow-md">
              Most Popular
            </div>
            <div className="space-y-4">
              <span className="text-[10px] font-bold text-accent uppercase tracking-widest bg-primary/10 px-2.5 py-1 rounded">Growth</span>
              <div className="flex items-baseline gap-1">
                <h3 className="text-3xl font-black text-white">$149</h3>
                <span className="text-xs text-slate-500">/ month</span>
              </div>
              <p className="text-xs text-slate-400">Designed for growing sales departments scaling client books.</p>
              <div className="h-px bg-white/5" />
              <ul className="text-xs text-slate-300 space-y-3">
                <li className="flex items-center gap-2"><CheckCircle size={14} className="text-accent" /> <span>5,000 emails processed / mo</span></li>
                <li className="flex items-center gap-2"><CheckCircle size={14} className="text-accent" /> <span>5 active automation workflows</span></li>
                <li className="flex items-center gap-2"><CheckCircle size={14} className="text-accent" /> <span>Salesforce & HubSpot CRM integration</span></li>
                <li className="flex items-center gap-2"><CheckCircle size={14} className="text-accent" /> <span>AI Intent Custom Training</span></li>
                <li className="flex items-center gap-2"><CheckCircle size={14} className="text-accent" /> <span>24/7 priority email support</span></li>
              </ul>
            </div>
            <Link to="/login" className="w-full text-center py-2.5 bg-primary hover:bg-primary-light text-white rounded-xl text-xs font-semibold mt-6 block transition-colors shadow-lg shadow-primary/20">Start Growth Trial</Link>
          </div>

          {/* Plan 3 */}
          <div className="bg-slate-900/40 p-8 rounded-2xl border border-white/5 space-y-6 text-left flex flex-col justify-between">
            <div className="space-y-4">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-800/50 px-2.5 py-1 rounded">Enterprise</span>
              <div className="flex items-baseline gap-1">
                <h3 className="text-3xl font-black text-white">Custom</h3>
                <span className="text-xs text-slate-500">/ pricing</span>
              </div>
              <p className="text-xs text-slate-400">High-volume sales organizations requiring dedicated, customized models.</p>
              <div className="h-px bg-white/5" />
              <ul className="text-xs text-slate-300 space-y-3">
                <li className="flex items-center gap-2"><CheckCircle size={14} className="text-primary" /> <span>Unlimited processed messages</span></li>
                <li className="flex items-center gap-2"><CheckCircle size={14} className="text-primary" /> <span>Unlimited active sequences</span></li>
                <li className="flex items-center gap-2"><CheckCircle size={14} className="text-primary" /> <span>Custom model fine-tuning</span></li>
                <li className="flex items-center gap-2"><CheckCircle size={14} className="text-primary" /> <span>Dedicated account manager & n8n support</span></li>
                <li className="flex items-center gap-2"><CheckCircle size={14} className="text-primary" /> <span>99.9% uptime SLA guarantee</span></li>
              </ul>
            </div>
            <Link to="/login" className="w-full text-center py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold mt-6 block transition-colors">Contact Enterprise</Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-6 py-12 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-6 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <div className="bg-primary/20 text-accent p-1.5 rounded-lg">
            <Sparkles size={14} />
          </div>
          <span className="font-bold text-white tracking-wider">LeadAI</span>
        </div>
        <p>© 2026 LeadAI, Inc. All rights reserved. Platform powered by advanced n8n workflow systems.</p>
        <div className="flex items-center gap-4">
          <a href="#" className="hover:underline">Privacy Policy</a>
          <a href="#" className="hover:underline">Terms of Service</a>
          <a href="#" className="hover:underline">Documentation</a>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
