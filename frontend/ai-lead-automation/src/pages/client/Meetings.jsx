import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Calendar as CalIcon, 
  Video, 
  Plus, 
  ChevronLeft, 
  ChevronRight,
  Clock,
  User,
  X,
  Link as LinkIcon
} from 'lucide-react';
import toast from 'react-hot-toast';

const Meetings = () => {
  const { meetings, bookMeeting } = useApp();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [formState, setFormState] = useState({
    title: '', leadName: '', company: '', email: '', date: '', time: '10:00 AM', duration: '30 mins', type: 'Zoom', link: 'https://zoom.us/j/mock-event'
  });

  const handleBook = (e) => {
    e.preventDefault();
    if (!formState.title || !formState.leadName || !formState.date) {
      toast.error("Please fill in Title, Lead Name, and Date");
      return;
    }

    bookMeeting({
      ...formState,
      status: "Confirmed"
    });
    
    setIsAddOpen(false);
    setFormState({
      title: '', leadName: '', company: '', email: '', date: '', time: '10:00 AM', duration: '30 mins', type: 'Zoom', link: 'https://zoom.us/j/mock-event'
    });
    toast.success("Meeting booked successfully! Listed on calendar.");
  };

  // Basic monthly calendar dates generation
  const daysInMonth = Array.from({ length: 30 }, (_, i) => i + 1);

  return (
    <div className="space-y-6 text-left">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Meetings & Consultations</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Manage scheduled demo synch events and calendar conference configurations.
          </p>
        </div>

        <button
          onClick={() => setIsAddOpen(true)}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-primary hover:bg-primary-light text-white rounded-xl text-xs font-semibold shadow-sm transition-all"
        >
          <Plus size={14} />
          <span>Book manual meeting</span>
        </button>
      </div>

      {/* Grid split: Calendar Grid vs Meetings List */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Calendar Grid card */}
        <div className="glassmorphism-card rounded-3xl p-6 border border-slate-200 dark:border-slate-800/80 lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-950 dark:text-white uppercase tracking-wider">June 2026</h3>
            <div className="flex items-center gap-1">
              <button className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400"><ChevronLeft size={16} /></button>
              <button className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400"><ChevronRight size={16} /></button>
            </div>
          </div>

          {/* Day tags */}
          <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-slate-850 pb-2">
            <span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span>
          </div>

          {/* Dates list */}
          <div className="grid grid-cols-7 gap-2 text-center text-xs">
            {/* Blank tags for offsets */}
            <span className="p-3 text-transparent">28</span>
            <span className="p-3 text-transparent">29</span>
            <span className="p-3 text-transparent">30</span>
            <span className="p-3 text-transparent">31</span>
            
            {daysInMonth.map((day) => {
              const dateStr = `2026-06-${day.toString().padStart(2, '0')}`;
              const dayMeetings = meetings.filter(m => m.date === dateStr);
              const hasMeeting = dayMeetings.length > 0;
              
              return (
                <div 
                  key={day} 
                  className={`
                    p-2 rounded-xl relative flex flex-col items-center justify-between min-h-[50px] border transition-colors
                    ${hasMeeting 
                      ? 'border-primary/20 bg-primary/5 text-primary-light font-bold shadow-sm' 
                      : 'border-slate-100 dark:border-slate-850/50 hover:bg-slate-50 dark:hover:bg-slate-900/60 text-slate-700 dark:text-slate-300'}
                  `}
                >
                  <span className="text-[10px]">{day}</span>
                  {hasMeeting && (
                    <span className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse mb-1" />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Calendar details list */}
        <div className="glassmorphism-card rounded-3xl p-6 border border-slate-200 dark:border-slate-800/80 space-y-4">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-bold uppercase tracking-wider">
            <Clock size={14} />
            <span>Consultation Schedules</span>
          </div>

          <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
            {meetings.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-slate-400 text-center">
                <CalIcon size={28} className="mb-2" />
                <h4 className="text-xs font-bold text-slate-800 dark:text-white">Calendar Empty</h4>
                <p className="text-[10px] text-slate-500">Book a meeting above or sync leads.</p>
              </div>
            ) : (
              meetings.map((meet) => (
                <div 
                  key={meet.id} 
                  className="p-4 bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-850 rounded-2xl space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-slate-850 dark:text-white truncate">{meet.title}</h4>
                      <p className="text-[9px] text-slate-500 font-medium mt-0.5">{meet.leadName} • {meet.company}</p>
                    </div>
                    <span className="text-[8px] bg-success/15 border border-success/20 text-success uppercase font-black px-1.5 py-0.5 rounded">
                      {meet.status}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-slate-400 border-t border-slate-100 dark:border-slate-850/60 pt-2.5">
                    <span>{meet.date} • {meet.time}</span>
                    <a 
                      href={meet.link} 
                      target="_blank" 
                      rel="noreferrer"
                      onClick={() => toast.success("Opening conference scheduler link...")}
                      className="text-primary dark:text-accent font-semibold flex items-center gap-0.5 hover:underline"
                    >
                      <Video size={10} /> Link
                    </a>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* manual booking modal popup */}
      <AnimatePresence>
        {isAddOpen && (
          <div className="fixed inset-0 flex items-center justify-center p-6 z-50">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAddOpen(false)}
              className="fixed inset-0 bg-black"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-md rounded-3xl p-6 relative z-50 text-left space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <h3 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
                  <CalIcon size={16} /> Book Manual Sync Appointment
                </h3>
                <button onClick={() => setIsAddOpen(false)} className="text-slate-400 hover:text-white">
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleBook} className="space-y-4 text-xs">
                <div className="space-y-1">
                  <label className="text-[9px] font-bold uppercase text-slate-400 tracking-wider">Appointment Title</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Discovery Sync - Sarah Jenkins"
                    value={formState.title}
                    onChange={(e) => setFormState(prev => ({ ...prev, title: e.target.value }))}
                    className="w-full bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold uppercase text-slate-400 tracking-wider">Lead Name</label>
                    <input 
                      type="text" 
                      placeholder="Sarah Jenkins"
                      value={formState.leadName}
                      onChange={(e) => setFormState(prev => ({ ...prev, leadName: e.target.value }))}
                      className="w-full bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold uppercase text-slate-400 tracking-wider">Company</label>
                    <input 
                      type="text" 
                      placeholder="Enterprise Tech"
                      value={formState.company}
                      onChange={(e) => setFormState(prev => ({ ...prev, company: e.target.value }))}
                      className="w-full bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold uppercase text-slate-400 tracking-wider">Appointment Date</label>
                    <input 
                      type="date" 
                      value={formState.date}
                      onChange={(e) => setFormState(prev => ({ ...prev, date: e.target.value }))}
                      className="w-full bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl p-2 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold uppercase text-slate-400 tracking-wider">Scheduled Time</label>
                    <select
                      value={formState.time}
                      onChange={(e) => setFormState(prev => ({ ...prev, time: e.target.value }))}
                      className="w-full bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 focus:outline-none"
                    >
                      <option value="09:00 AM">09:00 AM</option>
                      <option value="10:00 AM">10:00 AM</option>
                      <option value="11:00 AM">11:00 AM</option>
                      <option value="02:30 PM">02:30 PM</option>
                    </select>
                  </div>
                </div>

                <button 
                  type="submit" 
                  className="w-full py-2.5 bg-primary text-white text-xs font-bold rounded-xl shadow-md shadow-primary/10 transition-colors"
                >
                  Onboard Meeting Event
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Meetings;
