/**
 * Production AI classifier + pipeline stage detection (Workflow 2).
 */
const PERSONAL_DOMAINS = new Set([
  'gmail.com', 'googlemail.com', 'yahoo.com', 'hotmail.com', 'outlook.com',
  'live.com', 'msn.com', 'icloud.com', 'me.com', 'aol.com', 'protonmail.com',
]);

const PIPELINE_MAP = {
  initial_outreach: 'Initial Outreach',
  customer_reply: 'Customer Reply',
  meeting_request: 'Meeting Request',
  meeting_booked: 'Meeting Booked',
  pricing_request: 'Pricing Request',
  proposal_discussion: 'Proposal Discussion',
  negotiation: 'Negotiation',
  closed_won: 'Closed Won',
  closed_lost: 'Closed Lost',
};

const RULES = [
  { type: 'closed_lost', keywords: ['not interested', 'no budget', 'pass for now', 'unsubscribe', 'opt-out'] },
  { type: 'closed_won', keywords: ['signed', 'deal closed', 'purchase order', 'contract signed'] },
  { type: 'negotiation', keywords: ['negotiate', 'discount', 'final terms', 'counter offer'] },
  { type: 'proposal_discussion', keywords: ['proposal', 'scope of work', 'statement of work', 'sow'] },
  { type: 'meeting_booked', keywords: ['booked a slot', 'scheduled a call', 'meeting booked', 'calendar invite'] },
  { type: 'meeting_request', keywords: ['schedule a call', 'book a meeting', 'available for a demo', 'set up a meeting'] },
  { type: 'pricing_request', keywords: ['pricing', 'price', 'cost', 'quote', 'seats', 'licensing', 'tier', 'budget'] },
];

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

function detectEmailType(text, isReply) {
  if (isReply) {
    for (const rule of RULES) {
      if (rule.keywords.some((kw) => text.includes(kw))) return rule.type;
    }
    return 'customer_reply';
  }
  for (const rule of RULES) {
    if (rule.keywords.some((kw) => text.includes(kw))) return rule.type;
  }
  return 'initial_outreach';
}

function classify(text, name, company, subject, isReply) {
  const haystack = `${subject || ''} ${text || ''}`.toLowerCase();
  const emailType = detectEmailType(haystack, isReply);
  const pipelineStage = PIPELINE_MAP[emailType] || 'Initial Outreach';
  let score = emailType === 'meeting_booked' ? 96 : emailType === 'pricing_request' ? 82 : emailType === 'initial_outreach' ? 88 : 68;
  if (haystack.includes('enterprise') || haystack.includes('this quarter')) score = Math.min(score + 4, 98);
  const confidence = Math.min(72 + (haystack.length > 40 ? 12 : 4), 97);
  const interest = score >= 80 ? 'High' : score >= 50 ? 'Medium' : 'Low';
  const summary = `${name || 'Contact'}${company && company !== 'Unknown' ? ` from ${company}` : ''}: ${(text || subject || '').slice(0, 120)}`;
  const aiResearch = `Intent: ${pipelineStage} | Score: ${score}/100 | Confidence: ${confidence}% | Type: ${emailType.replace(/_/g, ' ')}`;
  return {
    lead_score: score,
    intent: pipelineStage,
    confidence,
    interest_level: interest,
    summary,
    ai_research: aiResearch,
    pipeline_stage: pipelineStage,
    email_type: emailType,
    meeting_status: pipelineStage === 'Meeting Booked' ? 'Confirmed' : pipelineStage === 'Meeting Request' ? 'Suggested' : 'None',
    sentiment: score >= 80 ? 'Positive / Highly Interested' : 'Neutral / Curious',
    suggestedAction: `Advance to ${pipelineStage}`,
    keywords: (haystack.match(/[a-z]{4,}/g) || []).slice(0, 5),
  };
}

return $input.all().map((item) => {
  const json = item.json;
  const email = String(json.email || '').toLowerCase();
  const name = json.lead_name || json.name || 'Unknown';
  const subject = json.subject || '';
  const body = json.body || json.textHtml || json.textPlain || json.text || '';
  const snippet = String(json.snippet || body).slice(0, 500);
  const company = inferCompany(email, json.company);
  const isReply = Boolean(json.is_customer_reply || json.isCustomerReply);
  const ai = classify(`${snippet} ${body}`, name, company, subject, isReply);

  return {
    json: {
      lead_name: name,
      email,
      company,
      subject,
      snippet,
      body: String(body).slice(0, 8000),
      customer_reply: String(body || snippet).slice(0, 8000),
      outbound_email: '',
      thread_id: json.thread_id || json.threadId || '',
      message_id: json.message_id || json.messageId || '',
      status: json.status || 'New Lead',
      follow_up_sent: json.follow_up_sent ?? false,
      workflow: json.workflow || 'Workflow 2',
      date: new Date().toISOString().slice(0, 10),
      ...ai,
    },
  };
});
