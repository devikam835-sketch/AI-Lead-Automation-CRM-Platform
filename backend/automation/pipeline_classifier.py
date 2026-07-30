"""
Pipeline stage and email-type classification for production CRM automation.
"""

import re

PIPELINE_STAGES = [
    'Initial Outreach',
    'Customer Reply',
    'Meeting Request',
    'Meeting Booked',
    'Pricing Request',
    'Proposal Discussion',
    'Negotiation',
    'Closed Won',
    'Closed Lost',
]

EMAIL_TYPE_TO_PIPELINE = {
    'initial_outreach': 'Initial Outreach',
    'customer_reply': 'Customer Reply',
    'meeting_request': 'Meeting Request',
    'meeting_booked': 'Meeting Booked',
    'pricing_request': 'Pricing Request',
    'proposal_discussion': 'Proposal Discussion',
    'negotiation': 'Negotiation',
    'closed_won': 'Closed Won',
    'closed_lost': 'Closed Lost',
}

PIPELINE_TO_LEAD_STATUS = {
    'Initial Outreach': 'New Lead',
    'Customer Reply': 'Interested',
    'Meeting Request': 'Interested',
    'Meeting Booked': 'Meeting Scheduled',
    'Pricing Request': 'Interested',
    'Proposal Discussion': 'Follow-up',
    'Negotiation': 'Follow-up',
    'Closed Won': 'Closed',
    'Closed Lost': 'Closed',
}

PIPELINE_TO_MEETING_STATUS = {
    'Meeting Request': 'Suggested',
    'Meeting Booked': 'Confirmed',
    'Closed Won': 'Completed',
}

CLASSIFICATION_RULES = [
    ('closed_lost', ['not interested', 'no budget', 'pass for now', 'unsubscribe', 'opt-out', 'remove me']),
    ('closed_won', ['signed', 'deal closed', 'purchase order', 'contract signed', 'we are moving forward']),
    ('negotiation', ['negotiate', 'discount', 'final terms', 'counter offer', 'best and final']),
    ('proposal_discussion', ['proposal', 'scope of work', 'statement of work', 'sow', 'quote attached']),
    ('meeting_booked', ['booked a slot', 'scheduled a call', 'meeting booked', 'calendar invite', 'see you on']),
    ('meeting_request', ['schedule a call', 'book a meeting', 'available for a demo', 'set up a meeting', 'calendar']),
    ('pricing_request', ['pricing', 'price', 'cost', 'quote', 'seats', 'licensing', 'tier', 'budget']),
    ('customer_reply', []),  # handled by reply detection
    ('initial_outreach', []),
]


def _normalize_text(*parts):
    return ' '.join(str(p or '') for p in parts).lower()


def detect_email_type(*, subject='', body='', snippet='', intent='', is_customer_reply=False):
    text = _normalize_text(subject, snippet, body, intent)

    if is_customer_reply:
        for email_type, keywords in CLASSIFICATION_RULES:
            if email_type in {'customer_reply', 'initial_outreach'}:
                continue
            if any(kw in text for kw in keywords):
                return email_type
        return 'customer_reply'

    for email_type, keywords in CLASSIFICATION_RULES:
        if email_type in {'customer_reply', 'initial_outreach'}:
            continue
        if any(kw in text for kw in keywords):
            return email_type

    if any(kw in text for kw in ['interested', 'inquiry', 'demo', 'partnership', 'looking to']):
        return 'initial_outreach'

    return 'initial_outreach'


def classify_pipeline(*, subject='', body='', snippet='', intent='', is_customer_reply=False, existing_pipeline=''):
    email_type = detect_email_type(
        subject=subject,
        body=body,
        snippet=snippet,
        intent=intent,
        is_customer_reply=is_customer_reply,
    )
    pipeline_stage = EMAIL_TYPE_TO_PIPELINE[email_type]

    # Do not regress closed deals unless explicitly reopened
    if existing_pipeline in {'Closed Won', 'Closed Lost'} and pipeline_stage not in {'Closed Won', 'Closed Lost'}:
        return existing_pipeline, email_type

    return pipeline_stage, email_type


def pipeline_to_lead_status(pipeline_stage):
    return PIPELINE_TO_LEAD_STATUS.get(pipeline_stage, 'New Lead')


def pipeline_to_meeting_status(pipeline_stage, current='None'):
    return PIPELINE_TO_MEETING_STATUS.get(pipeline_stage, current or 'None')


def build_ai_research(*, intent='', confidence=0, lead_score=0, summary='', email_type=''):
    parts = []
    if intent:
        parts.append(f'Intent: {intent}')
    if lead_score:
        parts.append(f'Score: {lead_score}/100')
    if confidence:
        parts.append(f'Confidence: {confidence}%')
    if email_type:
        parts.append(f'Type: {email_type.replace("_", " ").title()}')
    if summary:
        parts.append(summary)
    return ' | '.join(parts) if parts else summary or intent or 'AI analysis complete'
