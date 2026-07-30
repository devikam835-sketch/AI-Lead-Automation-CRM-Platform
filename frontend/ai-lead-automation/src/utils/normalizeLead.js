/** Normalize backend lead JSON for React CRM components. */

export function normalizeConversationMessage(raw) {
  if (!raw || typeof raw !== 'object') return null;
  return {
    id: raw.id || raw.external_id || `msg-${Date.now()}`,
    direction: raw.direction || 'inbound',
    subject: raw.subject || '',
    body: raw.body || '',
    threadId: raw.threadId || raw.thread_id || '',
    messageId: raw.messageId || raw.message_id || '',
    createdAt: raw.createdAt || raw.created_at || new Date().toISOString(),
  };
}

export function normalizeLead(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const conversation = Array.isArray(raw.conversation)
    ? raw.conversation.map(normalizeConversationMessage).filter(Boolean)
    : [];

  return {
    id: raw.id || raw.external_id || `ld-${Date.now()}`,
    name: raw.name || raw.lead_name || 'Unknown',
    company: raw.company || 'Unknown',
    email: raw.email || '',
    phone: raw.phone || '',
    leadScore: raw.leadScore ?? raw.lead_score ?? 0,
    interestLevel: raw.interestLevel || raw.interest_level || 'Medium',
    status: raw.status || 'New Lead',
    meetingStatus: raw.meetingStatus || raw.meeting_status || 'None',
    followUpSent: raw.followUpSent ?? raw.follow_up_sent ?? 0,
    createdDate: raw.createdDate || raw.created_date || '',
    updatedDate: raw.updatedDate || raw.updated_date || '',
    notes: raw.notes || '',
    activities: Array.isArray(raw.activities) ? raw.activities : [],
    threadId: raw.threadId || raw.thread_id || '',
    messageId: raw.messageId || raw.message_id || '',
    aiResearch: raw.aiResearch || raw.ai_research || '',
    outboundEmail: raw.outboundEmail || raw.outbound_email || raw.latestOutboundEmail || '',
    customerReply: raw.customerReply || raw.customer_reply || raw.latestCustomerReply || '',
    pipelineStage: raw.pipelineStage || raw.pipeline_stage || 'Initial Outreach',
    intent: raw.intent || raw.aiAnalysis?.intent || '',
    confidence: raw.confidence ?? raw.aiAnalysis?.confidence ?? 0,
    conversation,
  };
}

export function normalizeLeadList(payload) {
  if (Array.isArray(payload)) {
    return payload.map(normalizeLead).filter(Boolean);
  }
  return [];
}
