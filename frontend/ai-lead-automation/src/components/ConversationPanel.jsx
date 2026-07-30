import { ArrowDownLeft, ArrowUpRight, Clock3 } from 'lucide-react';

const formatTime = (value) => {
  if (!value) return 'Just now';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
};

export default function ConversationPanel({ lead, email }) {
  const conversation = lead?.conversation?.length
    ? lead.conversation
    : email?.conversation || [];

  const outbound = conversation.filter((m) => m.direction === 'outbound');
  const inbound = conversation.filter((m) => m.direction === 'inbound');
  const activities = lead?.activities || [];

  return (
    <div className="space-y-4 text-left">
      <div className="grid grid-cols-1 gap-3">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-3 bg-slate-50 dark:bg-slate-950/40">
          <p className="text-[9px] font-black uppercase tracking-wider text-slate-400 mb-1">Latest Customer Reply</p>
          <p className="text-xs text-slate-700 dark:text-slate-200 whitespace-pre-wrap">
            {lead?.customerReply || email?.customerReply || email?.body || 'No customer reply yet.'}
          </p>
        </div>
        <div className="rounded-2xl border border-primary/20 dark:border-accent/20 p-3 bg-primary/5 dark:bg-accent/5">
          <p className="text-[9px] font-black uppercase tracking-wider text-primary dark:text-accent mb-1">Latest AI Outbound Email</p>
          <p className="text-xs text-slate-700 dark:text-slate-200 whitespace-pre-wrap">
            {lead?.outboundEmail || email?.outboundEmail || 'No outbound email sent yet.'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-3">
          <p className="text-[9px] font-black uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1">
            <ArrowUpRight size={10} /> Outgoing Emails
          </p>
          <div className="space-y-2 max-h-32 overflow-y-auto">
            {outbound.length ? outbound.map((msg) => (
              <div key={msg.id} className="text-[11px] text-slate-600 dark:text-slate-300 border-l-2 border-primary pl-2">
                <p className="font-semibold">{msg.subject || 'Outbound message'}</p>
                <p className="line-clamp-3 whitespace-pre-wrap">{msg.body}</p>
              </div>
            )) : <p className="text-[11px] text-slate-400">None yet</p>}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-3">
          <p className="text-[9px] font-black uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1">
            <ArrowDownLeft size={10} /> Incoming Replies
          </p>
          <div className="space-y-2 max-h-32 overflow-y-auto">
            {inbound.length ? inbound.map((msg) => (
              <div key={msg.id} className="text-[11px] text-slate-600 dark:text-slate-300 border-l-2 border-accent pl-2">
                <p className="font-semibold">{msg.subject || 'Customer reply'}</p>
                <p className="line-clamp-3 whitespace-pre-wrap">{msg.body}</p>
              </div>
            )) : <p className="text-[11px] text-slate-400">None yet</p>}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-3">
        <p className="text-[9px] font-black uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1">
          <Clock3 size={10} /> Activity Timeline
        </p>
        <div className="space-y-3 max-h-40 overflow-y-auto">
          {activities.length ? activities.map((act) => (
            <div key={act.id} className="flex gap-2 text-[11px]">
              <div className="w-2 h-2 rounded-full bg-primary mt-1 flex-shrink-0" />
              <div>
                <p className="font-semibold text-slate-700 dark:text-slate-200">{act.content}</p>
                <p className="text-slate-400">{act.date}</p>
              </div>
            </div>
          )) : conversation.map((msg) => (
            <div key={msg.id} className="flex gap-2 text-[11px]">
              <div className="w-2 h-2 rounded-full bg-accent mt-1 flex-shrink-0" />
              <div>
                <p className="font-semibold text-slate-700 dark:text-slate-200">
                  {msg.direction === 'outbound' ? 'Outbound email sent' : 'Customer replied'}
                </p>
                <p className="text-slate-400">{formatTime(msg.createdAt)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
