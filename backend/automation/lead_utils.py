"""Shared helpers for normalizing inbound lead/email data from n8n and Gmail."""

import re

PERSONAL_EMAIL_DOMAINS = {
    'gmail.com', 'googlemail.com', 'yahoo.com', 'hotmail.com', 'outlook.com',
    'live.com', 'msn.com', 'icloud.com', 'me.com', 'aol.com', 'protonmail.com',
    'proton.me', 'mail.com', 'yandex.com', 'zoho.com',
}

GENERIC_LOCAL_PARTS = {'info', 'hello', 'contact', 'support', 'sales', 'admin', 'noreply', 'no-reply'}


def clean_text(value, *, default=''):
    if value is None:
        return default
    return str(value).strip()


def parse_email_address(raw):
    """Extract display name and email from n8n/Gmail strings or structured objects."""
    if not raw:
        return '', ''

    if isinstance(raw, dict):
        nested = raw.get('value')
        if isinstance(nested, list) and nested:
            raw = nested[0]
        elif isinstance(nested, dict):
            raw = nested
        if isinstance(raw, dict):
            name = clean_text(raw.get('name') or raw.get('displayName'))
            email = clean_text(raw.get('address') or raw.get('email'))
            return name, email.lower()

    text = clean_text(raw)
    if not text:
        return '', ''

    match = re.match(r'^(?:"?([^"<]*)"?\s)?<?([^>\s]+@[^>\s]+)>?$', text)
    if match:
        name = clean_text(match.group(1))
        email = clean_text(match.group(2)).lower()
        return name, email

    if '@' in text and ' ' not in text:
        return '', text.lower()

    return text, ''


def derive_display_name(name, email):
    name = clean_text(name)
    if name and name.lower() not in {'unknown', 'contact', 'n/a', 'none'}:
        return name

    if email and '@' in email:
        local = email.split('@')[0]
        local = local.split('+')[0]
        if local.lower() not in GENERIC_LOCAL_PARTS:
            return local.replace('.', ' ').replace('_', ' ').replace('-', ' ').title()

    return 'Unknown'


def infer_company_from_email(email, explicit_company=''):
    explicit = clean_text(explicit_company)
    if explicit and explicit.lower() not in {'unknown', 'n/a', 'none', ''}:
        return explicit

    email = clean_text(email).lower()
    if not email or '@' not in email:
        return 'Unknown'

    domain = email.split('@', 1)[1]
    if domain in PERSONAL_EMAIL_DOMAINS:
        return 'Unknown'

    parts = domain.split('.')
    if len(parts) >= 3 and len(parts[-1]) == 2 and parts[-2] in {'co', 'com', 'org', 'net', 'ac'}:
        org = parts[-3]
    elif len(parts) >= 2:
        org = parts[-2]
    else:
        org = parts[0]

    if org in {'mail', 'email', 'smtp', 'inbox', 'corp', 'group'}:
        org = parts[0]

    org = org.replace('-', ' ').replace('_', ' ').strip()
    if not org or org in {'com', 'org', 'net', 'io', 'ai'}:
        return 'Unknown'

    return org.title()


def normalize_inbound_payload(data):
    """
    Normalize flat n8n webhook payloads into consistent lead/email fields.
    Accepts Gmail IMAP shapes and flat HTTP Request bodies.
    """
    data = data or {}

    name_raw = data.get('lead_name') or data.get('name') or data.get('sender_name') or data.get('senderName')
    email_raw = data.get('email') or data.get('sender_email') or data.get('senderEmail')
    from_name, from_email = parse_email_address(data.get('from'))
    if not clean_text(name_raw) and from_name:
        name_raw = from_name
    if not clean_text(email_raw) and from_email:
        email_raw = from_email

    email = clean_text(email_raw).lower()
    name = derive_display_name(name_raw, email)
    company = infer_company_from_email(email, data.get('company') or data.get('Company'))

    subject = clean_text(data.get('subject') or data.get('Subject'))
    body = clean_text(
        data.get('body') or data.get('textHtml') or data.get('textPlain') or data.get('text') or data.get('message')
    )
    snippet = clean_text(data.get('snippet') or data.get('Snippet') or body)[:500]

    lead_score = data.get('lead_score') or data.get('leadScore') or 0
    intent = clean_text(data.get('intent') or data.get('Intent'))
    confidence = data.get('confidence') or data.get('Confidence') or 0
    interest_level = clean_text(data.get('interest_level') or data.get('interestLevel'))

    try:
        lead_score = int(lead_score)
    except (TypeError, ValueError):
        lead_score = 0
    try:
        confidence = int(confidence)
    except (TypeError, ValueError):
        confidence = 0

    return {
        'name': name,
        'email': email,
        'company': company,
        'subject': subject,
        'snippet': snippet,
        'body': body,
        'lead_score': lead_score,
        'intent': intent,
        'confidence': confidence,
        'interest_level': interest_level,
        'status': data.get('status') or data.get('lead_status') or 'New Lead',
        'follow_up_sent': data.get('follow_up_sent') or data.get('followUpSent'),
        'workflow': data.get('workflow') or data.get('workflow_name') or 'Workflow 2',
        'lead_id': data.get('lead_id') or data.get('leadId'),
        'email_id': data.get('email_id') or data.get('emailId'),
        'thread_id': clean_text(
            data.get('thread_id') or data.get('threadId') or data.get('threadID') or data.get('gmailThreadId')
        ),
        'message_id': clean_text(
            data.get('message_id') or data.get('messageId') or data.get('messageID') or data.get('gmailMessageId')
        ),
        'outbound_email': clean_text(
            data.get('outbound_email') or data.get('outboundEmail') or data.get('generated_email') or ''
        ),
        'customer_reply': clean_text(
            data.get('customer_reply') or data.get('customerReply') or ''
        ),
        'ai_research': clean_text(data.get('ai_research') or data.get('aiResearch') or data.get('summary') or ''),
        'pipeline_stage': clean_text(data.get('pipeline_stage') or data.get('pipelineStage') or ''),
        'meeting_status': clean_text(data.get('meeting_status') or data.get('meetingStatus') or ''),
        'email_type': clean_text(data.get('email_type') or data.get('emailType') or ''),
    }
