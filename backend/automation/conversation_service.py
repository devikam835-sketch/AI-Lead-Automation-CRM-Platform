"""Conversation timeline helpers for leads."""

import uuid

from django.utils import timezone

from .models import ConversationMessage, Lead, LeadActivity
from .pipeline_classifier import (
    build_ai_research,
    classify_pipeline,
    pipeline_to_lead_status,
    pipeline_to_meeting_status,
)


ACTIVITY_LABELS = {
    'received_initial': 'Received initial inquiry',
    'ai_analyzed': 'AI analyzed email',
    'outbound_sent': 'Outbound email sent',
    'customer_replied': 'Customer replied',
    'meeting_booked': 'Meeting booked',
    'proposal_sent': 'Proposal sent',
    'negotiation': 'Negotiation in progress',
    'deal_won': 'Deal won',
    'deal_lost': 'Deal lost',
    'status_change': 'Pipeline updated',
}


def log_activity(lead, activity_type, content=None):
    label = ACTIVITY_LABELS.get(activity_type, activity_type.replace('_', ' ').title())
    LeadActivity.objects.create(
        external_id=f'act-{uuid.uuid4().hex[:12]}',
        lead=lead,
        activity_type=activity_type,
        content=content or label,
    )


def add_conversation_message(
    lead,
    *,
    direction,
    subject='',
    body='',
    thread_id='',
    message_id='',
):
    msg = ConversationMessage.objects.create(
        external_id=f'msg-{uuid.uuid4().hex[:12]}',
        lead=lead,
        direction=direction,
        subject=subject,
        body=body,
        thread_id=thread_id or lead.thread_id,
        message_id=message_id or '',
    )
    return msg


def resolve_lead(*, email='', thread_id=''):
    email = (email or '').strip().lower()
    thread_id = (thread_id or '').strip()
    if thread_id:
        lead = Lead.objects.filter(thread_id=thread_id).first()
        if lead:
            return lead
    if email and '@' in email:
        return Lead.objects.filter(email__iexact=email).first()
    return None


def apply_inbound_message(
    lead,
    *,
    subject='',
    body='',
    snippet='',
    intent='',
    confidence=0,
    lead_score=0,
    thread_id='',
    message_id='',
    summary='',
):
    is_reply = bool(lead.outbound_email or lead.customer_reply or lead.follow_up_sent > 0)
    pipeline_stage, email_type = classify_pipeline(
        subject=subject,
        body=body,
        snippet=snippet,
        intent=intent,
        is_customer_reply=is_reply,
        existing_pipeline=lead.pipeline_stage,
    )

    lead.customer_reply = body or snippet or subject
    if thread_id:
        lead.thread_id = thread_id
    if message_id:
        lead.message_id = message_id
    lead.pipeline_stage = pipeline_stage
    lead.status = pipeline_to_lead_status(pipeline_stage)
    lead.meeting_status = pipeline_to_meeting_status(pipeline_stage, lead.meeting_status)
    if lead_score:
        lead.lead_score = int(lead_score)
    lead.ai_research = build_ai_research(
        intent=intent,
        confidence=confidence,
        lead_score=lead_score or lead.lead_score,
        summary=summary,
        email_type=email_type,
    )
    lead.save()

    add_conversation_message(
        lead,
        direction='inbound',
        subject=subject,
        body=body or snippet,
        thread_id=thread_id,
        message_id=message_id,
    )

    if is_reply:
        log_activity(lead, 'customer_replied', f'Customer replied: {subject or snippet[:120]}')
    else:
        log_activity(lead, 'received_initial', f'Initial inquiry received: {subject or snippet[:120]}')

    log_activity(
        lead,
        'ai_analyzed',
        f'AI analyzed email — intent {intent or "classified"}, score {lead_score or lead.lead_score}',
    )

    if pipeline_stage == 'Meeting Booked':
        log_activity(lead, 'meeting_booked', 'Meeting booked')
    elif pipeline_stage == 'Proposal Discussion':
        log_activity(lead, 'proposal_sent', 'Proposal discussion started')
    elif pipeline_stage == 'Negotiation':
        log_activity(lead, 'negotiation', 'Negotiation in progress')
    elif pipeline_stage == 'Closed Won':
        log_activity(lead, 'deal_won', 'Deal won')
    elif pipeline_stage == 'Closed Lost':
        log_activity(lead, 'deal_lost', 'Deal lost')
    else:
        log_activity(lead, 'status_change', f'Pipeline stage: {pipeline_stage}')

    return lead, email_type


def apply_outbound_message(
    lead,
    *,
    outbound_email,
    subject='',
    thread_id='',
    message_id='',
):
    lead.outbound_email = outbound_email
    if thread_id:
        lead.thread_id = thread_id
    if message_id:
        lead.message_id = message_id
    if lead.pipeline_stage in {'', 'Initial Outreach', 'Customer Reply'}:
        lead.pipeline_stage = 'Initial Outreach' if not lead.customer_reply else lead.pipeline_stage
    lead.status = pipeline_to_lead_status(lead.pipeline_stage)
    lead.follow_up_sent = (lead.follow_up_sent or 0) + 1
    lead.save()

    add_conversation_message(
        lead,
        direction='outbound',
        subject=subject,
        body=outbound_email,
        thread_id=thread_id,
        message_id=message_id,
    )
    log_activity(lead, 'outbound_sent', f'Outbound email sent: {subject or "Follow-up"}')
    return lead
