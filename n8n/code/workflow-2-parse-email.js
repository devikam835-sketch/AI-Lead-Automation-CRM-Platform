/**
 * Parse Gmail IMAP trigger output into normalized lead fields (Workflow 2).
 * Handles string "Name <email@domain.com>" and structured from.value[] shapes.
 */
const PERSONAL_DOMAINS = new Set([
  'gmail.com', 'googlemail.com', 'yahoo.com', 'hotmail.com', 'outlook.com',
  'live.com', 'msn.com', 'icloud.com', 'me.com', 'aol.com', 'protonmail.com',
  'proton.me', 'mail.com', 'yandex.com', 'zoho.com',
]);

function parseFrom(raw) {
  if (!raw) return { name: '', email: '' };
  if (typeof raw === 'string') {
    const m = raw.match(/^(?:"?([^"<]*)"?\s)?<?([^>\s]+@[^>\s]+)>?$/);
    if (m) return { name: (m[1] || '').trim(), email: (m[2] || '').trim().toLowerCase() };
    if (raw.includes('@')) return { name: '', email: raw.trim().toLowerCase() };
    return { name: raw.trim(), email: '' };
  }
  const nested = raw.value?.[0] || raw;
  return {
    name: String(nested.name || raw.name || '').trim(),
    email: String(nested.address || nested.email || raw.address || '').trim().toLowerCase(),
  };
}

function deriveName(name, email) {
  if (name && !['unknown', 'contact', 'n/a'].includes(name.toLowerCase())) return name;
  if (!email || !email.includes('@')) return 'Unknown';
  const local = email.split('@')[0].split('+')[0];
  return local.replace(/[._-]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

function inferCompany(email, explicit) {
  const cleaned = String(explicit || '').trim();
  if (cleaned && !['unknown', 'n/a', 'none'].includes(cleaned.toLowerCase())) return cleaned;
  if (!email || !email.includes('@')) return 'Unknown';
  const domain = email.split('@')[1].toLowerCase();
  if (PERSONAL_DOMAINS.has(domain)) return 'Unknown';
  const parts = domain.split('.');
  let org = parts.length >= 2 ? parts[parts.length - 2] : parts[0];
  if (['mail', 'email', 'smtp', 'inbox', 'corp', 'group'].includes(org)) org = parts[0];
  org = org.replace(/[-_]/g, ' ').trim();
  if (!org || ['com', 'org', 'net', 'io', 'ai'].includes(org)) return 'Unknown';
  return org.replace(/\b\w/g, (c) => c.toUpperCase());
}

function stripHtml(html) {
  return String(html || '')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

return $input.all().map((item) => {
  const j = item.json;
  const from = parseFrom(j.from || j.headers?.from || j.envelope?.from);
  const email = (j.email || from.email || '').toLowerCase();
  const leadName = deriveName(j.lead_name || from.name, email);
  const plain = j.textPlain || j.text || stripHtml(j.textHtml) || '';
  const body = j.body || j.textHtml || plain || '';
  const subject = j.subject || j.headers?.subject || '';
  const snippet = String(j.snippet || plain || body).slice(0, 500);
  const threadId = j.thread_id || j.threadId || j.headers?.['message-id'] || j.metadata?.threadId || '';
  const messageId = j.message_id || j.messageId || j.headers?.['message-id'] || j.metadata?.messageId || j.uid || '';

  return {
    json: {
      lead_name: leadName,
      email,
      company: inferCompany(email, j.company),
      subject,
      snippet,
      body: String(body).slice(0, 8000),
      thread_id: String(threadId),
      message_id: String(messageId),
      is_customer_reply: Boolean(j.inReplyTo || j.headers?.['in-reply-to'] || j.references),
      status: j.status || 'New Lead',
      follow_up_sent: j.follow_up_sent ?? false,
      workflow: 'Workflow 2',
    },
  };
});
