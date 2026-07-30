/**
 * Workflow 1 payload normalizer — preserves outbound vs customer reply separation.
 */
const PERSONAL_DOMAINS = new Set([
  'gmail.com', 'googlemail.com', 'yahoo.com', 'hotmail.com', 'outlook.com',
  'live.com', 'msn.com', 'icloud.com', 'me.com', 'aol.com', 'protonmail.com',
]);

function inferCompany(email, explicit) {
  const cleaned = String(explicit || '').trim();
  if (cleaned && !['unknown', 'n/a', 'none'].includes(cleaned.toLowerCase())) return cleaned;
  if (!email || !email.includes('@')) return 'Unknown';
  const domain = email.split('@')[1].toLowerCase();
  if (PERSONAL_DOMAINS.has(domain)) return 'Unknown';
  const parts = domain.split('.');
  let org = parts.length >= 2 ? parts[parts.length - 2] : parts[0];
  org = org.replace(/[-_]/g, ' ').trim();
  if (!org || ['com', 'org', 'net', 'io'].includes(org)) return 'Unknown';
  return org.replace(/\b\w/g, (c) => c.toUpperCase());
}

return $input.all().map((item) => {
  const j = item.json;
  const email = String(j.email || j.sender_email || '').toLowerCase();
  const leadName = j.lead_name || j.name || '';
  const customerReply = j.customer_reply || j.customerReply || j.body || j.snippet || '';
  const outboundEmail = j.outbound_email || j.outboundEmail || j.generated_email || '';

  return {
    json: {
      lead_name: leadName,
      email,
      company: inferCompany(email, j.company),
      subject: j.subject || '',
      snippet: String(j.snippet || customerReply).slice(0, 500),
      body: String(customerReply).slice(0, 8000),
      customer_reply: String(customerReply).slice(0, 8000),
      outbound_email: String(outboundEmail).slice(0, 8000),
      thread_id: j.thread_id || j.threadId || '',
      message_id: j.message_id || j.messageId || '',
      lead_score: j.lead_score ?? j.leadScore ?? 0,
      intent: j.intent || '',
      confidence: j.confidence ?? 0,
      ai_research: j.ai_research || j.aiResearch || j.summary || '',
      pipeline_stage: j.pipeline_stage || j.pipelineStage || 'Initial Outreach',
      meeting_status: j.meeting_status || j.meetingStatus || 'None',
      status: j.status || 'Follow-up',
      follow_up_sent: j.follow_up_sent ?? j.followUpSent ?? true,
      workflow: j.workflow || 'Workflow 1',
      interest_level: j.interest_level || j.interestLevel || 'Medium',
      date: new Date().toISOString().slice(0, 10),
    },
  };
});
