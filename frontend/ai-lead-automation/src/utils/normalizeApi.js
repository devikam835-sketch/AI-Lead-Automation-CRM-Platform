/** Normalize backend email JSON (camelCase or snake_case) for React components. */

export function normalizeAiAnalysis(raw) {
  const data = raw && typeof raw === 'object' ? raw : {};
  return {
    intent: data.intent || '',
    confidence: data.confidence ?? data.Confidence ?? 0,
    leadScore: data.leadScore ?? data.lead_score ?? data.score ?? 0,
    sentiment: data.sentiment || '',
    summary: data.summary || '',
    keywords: Array.isArray(data.keywords) ? data.keywords : [],
    suggestedAction: data.suggestedAction || data.suggested_action || '',
  };
}

export function normalizeEmail(raw) {
  if (!raw || typeof raw !== 'object') return null;

  const aiRaw = raw.aiAnalysis ?? raw.ai_analysis ?? {};

  return {
    id: raw.id || raw.external_id || `em-${Date.now()}`,
    senderName: raw.senderName || raw.sender_name || 'Unknown',
    senderEmail: raw.senderEmail || raw.sender_email || '',
    subject: raw.subject || 'No subject',
    snippet: raw.snippet || '',
    body: raw.body || raw.snippet || '',
    receivedTime: raw.receivedTime || raw.received_time || new Date().toISOString(),
    status: raw.status || 'new',
    priority: raw.priority || 'medium',
    isAiProcessed: Boolean(raw.isAiProcessed ?? raw.is_ai_processed),
    outboundEmail: raw.outboundEmail || raw.outbound_email || '',
    customerReply: raw.customerReply || raw.customer_reply || '',
    aiResearch: raw.aiResearch || raw.ai_research || '',
    pipelineStage: raw.pipelineStage || raw.pipeline_stage || '',
    meetingStatus: raw.meetingStatus || raw.meeting_status || 'None',
    threadId: raw.threadId || raw.thread_id || '',
    messageId: raw.messageId || raw.message_id || '',
    leadId: raw.leadId || raw.lead_id || null,
    conversation: Array.isArray(raw.conversation)
      ? raw.conversation.map((msg) => ({
          id: msg.id,
          direction: msg.direction,
          subject: msg.subject,
          body: msg.body,
          threadId: msg.threadId || msg.thread_id,
          messageId: msg.messageId || msg.message_id,
          createdAt: msg.createdAt || msg.created_at,
        }))
      : [],
  };
}

export function normalizeEmailList(payload) {
  if (Array.isArray(payload)) {
    return payload.map(normalizeEmail).filter(Boolean);
  }
  if (payload && Array.isArray(payload.results)) {
    return payload.results.map(normalizeEmail).filter(Boolean);
  }
  if (payload && Array.isArray(payload.emails)) {
    return payload.emails.map(normalizeEmail).filter(Boolean);
  }
  return [];
}
