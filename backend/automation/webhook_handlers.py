import logging
import uuid

from django.utils import timezone
from django.utils.dateparse import parse_date

from .ai_classifier import is_analysis_complete, run_classification, _score_interest_level
from .conversation_service import apply_inbound_message, apply_outbound_message, log_activity, resolve_lead
from .lead_utils import derive_display_name, infer_company_from_email, normalize_inbound_payload, parse_email_address
from .pipeline_classifier import build_ai_research, classify_pipeline, pipeline_to_lead_status, pipeline_to_meeting_status
from .models import InboundEmail, Lead, LeadActivity, Meeting, Notification, WebhookLog, WorkflowRun

logger = logging.getLogger('automation.webhooks')


def _get_workflow(workflow_id):
    if not workflow_id:
        return WorkflowRun.objects.filter(status='running').order_by('-created_at').first()
    try:
        return WorkflowRun.objects.get(external_id=workflow_id)
    except WorkflowRun.DoesNotExist:
        logger.warning('Workflow not found: %s', workflow_id)
        return None


def _get_lead(lead_id, email=None, thread_id=None):
    if lead_id:
        try:
            return Lead.objects.get(external_id=lead_id)
        except Lead.DoesNotExist:
            logger.warning('Lead not found: %s', lead_id)
    if thread_id:
        lead = Lead.objects.filter(thread_id=thread_id).first()
        if lead:
            return lead
    if email:
        return Lead.objects.filter(email__iexact=email).first()
    return None


def _log_webhook(event, payload, status='processed', error_message='', raw_body=''):
    WebhookLog.objects.create(
        external_id=f'wh-{uuid.uuid4().hex[:12]}',
        event_type=event,
        workflow_id=payload.get('workflow_id', ''),
        payload=payload if payload else {'raw_body': raw_body[:2000]},
        status=status,
        error_message=error_message,
    )


def _infer_event(data):
    """Detect event type from explicit field or n8n flat payload shape."""
    explicit = data.get('event')
    if explicit and explicit not in ('workflow_update',):
        return explicit

    if data.get('lead'):
        return 'lead_inbound'
    if data.get('row') or data.get('sheet_row') or data.get('sheetRow'):
        return 'google_sheets_sync'
    if data.get('email') and isinstance(data.get('email'), dict):
        return 'email_inbound'
    if data.get('ai_analysis') or data.get('aiAnalysis'):
        return 'ai_analysis'

    n8n_flat_keys = {
        'lead_name', 'email', 'company', 'subject', 'snippet', 'body',
        'message', 'intent', 'lead_score', 'leadScore', 'sender_email',
        'sender_name', 'follow_up_sent', 'confidence', 'from',
        'outbound_email', 'customer_reply', 'thread_id', 'message_id',
        'pipeline_stage', 'ai_research', 'meeting_status',
    }
    if n8n_flat_keys.intersection(data.keys()):
        has_sender = isinstance(data.get('email'), str) or data.get('lead_name') or data.get('from')
        if has_sender:
            return 'n8n_sync'

    if data.get('meeting') or data.get('meeting_status'):
        return 'meeting_status'

    if n8n_flat_keys.intersection(data.keys()):
        return 'n8n_sync'

    return explicit or 'workflow_update'


def handle_webhook_payload(data, raw_body=''):
    """
    Route n8n JSON payloads to the appropriate handler.
    Returns a dict with processing results (always HTTP 200 at view layer).
    """
    event = _infer_event(data)
    workflow_id = data.get('workflow_id', '')

    logger.info(
        'n8n webhook received | event=%s workflow_id=%s keys=%s body_len=%s',
        event,
        workflow_id or '(none)',
        list(data.keys()),
        len(raw_body),
    )
    _log_webhook(event, data, status='received', raw_body=raw_body)

    result = {'event': event, 'handled': False, 'details': {}}

    try:
        handlers = {
            'workflow_update': _handle_workflow_update,
            'step_update': _handle_step_update,
            'workflow_complete': _handle_workflow_complete,
            'workflow_error': _handle_workflow_error,
            'ai_analysis': _handle_ai_analysis,
            'meeting_status': _handle_meeting_status,
            'meeting_booked': _handle_meeting_status,
            'follow_up_status': _handle_follow_up_status,
            'lead_inbound': _handle_lead_inbound,
            'email_inbound': _handle_email_inbound,
            'google_sheets_sync': _handle_google_sheets_sync,
            'sheet_row_sync': _handle_google_sheets_sync,
            'n8n_sync': _handle_n8n_sync,
        }

        handler = handlers.get(event, _handle_workflow_update)
        result['details'] = handler(data) or {}
        result['handled'] = True
        _log_webhook(event, data, status='processed')
        logger.info('n8n webhook processed | event=%s workflow_id=%s', event, workflow_id)

    except Exception as exc:
        logger.exception('n8n webhook failed | event=%s error=%s', event, exc)
        _log_webhook(event, data, status='error', error_message=str(exc))
        result['handled'] = False
        result['error'] = str(exc)

    return result


def _handle_workflow_update(data):
    workflow = _get_workflow(data.get('workflow_id'))
    if not workflow:
        return {'workflow': None, 'message': 'No matching workflow run'}

    new_status = data.get('status')
    if new_status:
        workflow.status = new_status
        workflow.save(update_fields=['status'])

    if data.get('steps'):
        workflow.steps = data['steps']
        workflow.save(update_fields=['steps'])

    return {'workflow_id': workflow.external_id, 'status': workflow.status}


def _handle_step_update(data):
    workflow = _get_workflow(data.get('workflow_id'))
    if not workflow:
        return {'message': 'Workflow not found for step_update'}

    step_id = data.get('step_id')
    step_status = data.get('status', 'completed')
    steps = list(workflow.steps or [])

    for step in steps:
        if step.get('id') == step_id:
            step['status'] = step_status
            if data.get('desc'):
                step['desc'] = data['desc']

    workflow.steps = steps
    workflow.status = 'running'
    workflow.save(update_fields=['steps', 'status'])

    logger.info(
        'Workflow step updated | workflow_id=%s step_id=%s status=%s',
        workflow.external_id,
        step_id,
        step_status,
    )
    return {'workflow_id': workflow.external_id, 'step_id': step_id, 'status': step_status}


def _handle_workflow_complete(data):
    workflow = _get_workflow(data.get('workflow_id'))
    if not workflow:
        return {'message': 'Workflow not found for workflow_complete'}

    workflow.status = 'completed'
    workflow.completed_at = timezone.now()
    if data.get('steps'):
        workflow.steps = data['steps']
    workflow.save()

    Notification.objects.create(
        external_id=f'not-{uuid.uuid4().hex[:12]}',
        notification_type='system',
        title='Workflow Completed',
        description=f'n8n workflow {workflow.external_id} finished successfully.',
    )

    logger.info('Workflow completed | workflow_id=%s', workflow.external_id)
    return {'workflow_id': workflow.external_id, 'status': 'completed'}


def _handle_workflow_error(data):
    workflow = _get_workflow(data.get('workflow_id'))
    if not workflow:
        return {'message': 'Workflow not found for workflow_error'}

    workflow.status = 'error'
    workflow.error_message = data.get('error', data.get('error_message', 'Unknown error'))
    workflow.completed_at = timezone.now()
    workflow.save()

    logger.error(
        'Workflow error | workflow_id=%s error=%s',
        workflow.external_id,
        workflow.error_message,
    )
    return {'workflow_id': workflow.external_id, 'status': 'error', 'error': workflow.error_message}


def _auto_classify_lead(lead_id, email_id=None, context=None):
    """Run AI classifier immediately after webhook save and persist results."""
    context = context or {}
    lead = _get_lead(lead_id)
    if not lead:
        logger.warning('Auto classify skipped: lead not found %s', lead_id)
        return None

    email = None
    if email_id:
        email = InboundEmail.objects.filter(external_id=email_id).first()
    if not email:
        email = InboundEmail.objects.filter(lead=lead).order_by('-received_time').first()
    if not email and lead.email:
        email = InboundEmail.objects.filter(sender_email__iexact=lead.email).order_by('-received_time').first()

    partial = dict(email.ai_analysis) if email and email.ai_analysis else {}
    partial.update(context.get('ai_analysis') or context.get('aiAnalysis') or {})
    if context.get('intent'):
        partial.setdefault('intent', context.get('intent'))
    if context.get('confidence'):
        partial.setdefault('confidence', context.get('confidence'))
    if context.get('lead_score') or context.get('leadScore'):
        partial.setdefault('leadScore', context.get('lead_score') or context.get('leadScore'))

    analysis = run_classification(
        name=lead.name,
        company=lead.company,
        subject=context.get('subject') or (email.subject if email else ''),
        snippet=context.get('snippet') or (email.snippet if email else ''),
        body=context.get('body') or (email.body if email else ''),
        notes=lead.notes or context.get('notes', ''),
        partial=partial,
    )

    if not email:
        email_result = _sync_lead_to_inbox_email(lead, context)
        email = InboundEmail.objects.filter(external_id=email_result['email_id']).first()

    logger.info(
        'Auto AI classify | lead_id=%s email_id=%s intent=%s score=%s confidence=%s',
        lead.external_id,
        email.external_id if email else None,
        analysis.get('intent'),
        analysis.get('leadScore'),
        analysis.get('confidence'),
    )

    return _handle_ai_analysis({
        'lead_id': lead.external_id,
        'email_id': email.external_id if email else None,
        'ai_analysis': analysis,
    })


def _handle_ai_analysis(data):
    """Store AI intent/sentiment analysis on an inbound email and linked lead."""
    analysis = data.get('ai_analysis') or data.get('aiAnalysis') or {}
    email_id = data.get('email_id') or data.get('emailId')
    lead_id = data.get('lead_id') or data.get('leadId')

    email = None
    if email_id:
        email = InboundEmail.objects.filter(external_id=email_id).first()

    if not email and data.get('email'):
        email_data = data['email']
        email, _ = InboundEmail.objects.update_or_create(
            external_id=email_data.get('id') or f'em-{uuid.uuid4().hex[:12]}',
            defaults={
                'sender_name': email_data.get('senderName', email_data.get('sender_name', '')),
                'sender_email': email_data.get('senderEmail', email_data.get('sender_email', '')),
                'subject': email_data.get('subject', 'n8n inbound'),
                'snippet': email_data.get('snippet', ''),
                'body': email_data.get('body', ''),
                'status': email_data.get('status', 'new'),
                'priority': email_data.get('priority', 'medium'),
            },
        )

    if not email:
        raise ValueError('ai_analysis event requires email_id or email object')

    email.ai_analysis = analysis
    email.is_ai_processed = True
    email.save(update_fields=['ai_analysis', 'is_ai_processed'])

    lead = _get_lead(lead_id, email=email.sender_email)
    lead_score = analysis.get('leadScore', analysis.get('lead_score'))
    intent = analysis.get('intent', '')

    if lead and lead_score is not None:
        try:
            lead_score = int(lead_score)
        except (TypeError, ValueError):
            lead_score = 0
        lead.lead_score = lead_score
        lead.interest_level = _score_interest_level(lead_score)
        if intent and 'AI intent:' not in (lead.notes or ''):
            lead.notes = f'{lead.notes}\nAI intent: {intent}'.strip()
        if lead_score >= 70 and lead.status == 'New Lead':
            lead.status = 'Interested'
        lead.save(update_fields=['lead_score', 'interest_level', 'status', 'notes', 'updated_at'])

        LeadActivity.objects.create(
            external_id=f'act-{uuid.uuid4().hex[:12]}',
            lead=lead,
            activity_type='ai_analysis',
            content=(
                f"AI analysis stored. Score: {lead_score}, "
                f"Intent: {intent or 'N/A'}, "
                f"Confidence: {analysis.get('confidence', 'N/A')}%"
            ),
        )
        email.lead = lead
        email.save(update_fields=['lead'])

    Notification.objects.create(
        external_id=f'not-{uuid.uuid4().hex[:12]}',
        notification_type='qualify',
        title='AI Analysis Received',
        description=f"Intent: {intent or 'processed'} — confidence {analysis.get('confidence', 'N/A')}%",
    )

    logger.info(
        'AI analysis stored | email_id=%s lead_id=%s intent=%s score=%s',
        email.external_id,
        lead.external_id if lead else None,
        intent,
        lead_score,
    )
    return {
        'email_id': email.external_id,
        'lead_id': lead.external_id if lead else None,
        'intent': intent,
        'lead_score': lead_score,
    }


def _handle_meeting_status(data):
    """Store or update meeting booking status from n8n."""
    meeting_data = data.get('meeting') or data
    meeting_id = meeting_data.get('id') or data.get('meeting_id') or f'mt-{uuid.uuid4().hex[:12]}'
    lead_id = data.get('lead_id') or data.get('leadId') or meeting_data.get('leadId')
    meeting_status = (
        data.get('meeting_status')
        or data.get('meetingStatus')
        or meeting_data.get('status')
        or 'Pending'
    )

    lead = _get_lead(lead_id, email=meeting_data.get('email'))
    date_str = meeting_data.get('date')
    parsed_date = parse_date(date_str) if date_str else timezone.now().date()

    meeting, created = Meeting.objects.update_or_create(
        external_id=meeting_id,
        defaults={
            'title': meeting_data.get('title', f'Meeting — {meeting_data.get("leadName", "Lead")}'),
            'lead_name': meeting_data.get('leadName', meeting_data.get('lead_name', lead.name if lead else '')),
            'company': meeting_data.get('company', lead.company if lead else ''),
            'email': meeting_data.get('email', lead.email if lead else ''),
            'date': parsed_date,
            'time': meeting_data.get('time', '10:00 AM'),
            'duration': meeting_data.get('duration', '30 mins'),
            'status': meeting_status,
            'link': meeting_data.get('link', ''),
            'meeting_type': meeting_data.get('type', meeting_data.get('meeting_type', 'Zoom')),
            'lead': lead,
        },
    )

    if lead:
        lead.meeting_status = meeting_status
        if meeting_status == 'Confirmed':
            lead.status = 'Meeting Scheduled'
        lead.save(update_fields=['meeting_status', 'status', 'updated_at'])

        LeadActivity.objects.create(
            external_id=f'act-{uuid.uuid4().hex[:12]}',
            lead=lead,
            activity_type='meeting',
            content=f"Meeting status updated to '{meeting_status}' via n8n.",
        )

    Notification.objects.create(
        external_id=f'not-{uuid.uuid4().hex[:12]}',
        notification_type='meeting',
        title='Meeting Status Updated',
        description=f"{meeting.lead_name} — {meeting_status}",
    )

    logger.info(
        'Meeting status stored | meeting_id=%s lead_id=%s status=%s created=%s',
        meeting.external_id,
        lead.external_id if lead else None,
        meeting_status,
        created,
    )
    return {
        'meeting_id': meeting.external_id,
        'lead_id': lead.external_id if lead else None,
        'meeting_status': meeting_status,
        'created': created,
    }


def _handle_follow_up_status(data):
    """Store follow-up sequence status on a lead."""
    lead_id = data.get('lead_id') or data.get('leadId')
    lead_data = data.get('lead') or {}
    email = lead_data.get('email') or data.get('email')

    lead = _get_lead(lead_id, email=email)
    if not lead:
        raise ValueError('follow_up_status event requires a valid lead_id or email')

    follow_up_sent = data.get('follow_up_sent', data.get('followUpSent'))
    follow_up_status = data.get('follow_up_status', data.get('followUpStatus'))
    lead_status = data.get('status')

    update_fields = ['updated_at']
    if follow_up_sent is not None:
        lead.follow_up_sent = int(follow_up_sent)
        update_fields.append('follow_up_sent')
    if lead_status:
        lead.status = lead_status
        update_fields.append('status')
    elif follow_up_status == 'sent' or (follow_up_sent and follow_up_sent > 0):
        lead.status = 'Follow-up'
        update_fields.append('status')

    lead.save(update_fields=update_fields)

    LeadActivity.objects.create(
        external_id=f'act-{uuid.uuid4().hex[:12]}',
        lead=lead,
        activity_type='email_send',
        content=(
            f"Follow-up #{lead.follow_up_sent} recorded. "
            f"Status: {follow_up_status or lead.status}"
        ),
    )

    Notification.objects.create(
        external_id=f'not-{uuid.uuid4().hex[:12]}',
        notification_type='reply',
        title='Follow-up Status Updated',
        description=f"{lead.name} — follow-up #{lead.follow_up_sent} ({lead.status})",
    )

    logger.info(
        'Follow-up status stored | lead_id=%s follow_up_sent=%s status=%s',
        lead.external_id,
        lead.follow_up_sent,
        lead.status,
    )
    return {
        'lead_id': lead.external_id,
        'follow_up_sent': lead.follow_up_sent,
        'status': lead.status,
        'follow_up_status': follow_up_status,
    }


def _sync_lead_to_inbox_email(lead, lead_data):
    """Create or update an InboundEmail so the React Inbox shows the lead."""
    subject = (
        lead_data.get('subject')
        or lead_data.get('Subject')
        or f"Inbound: {lead.name}"
    )
    body = lead_data.get('body') or lead_data.get('message') or lead_data.get('textPlain') or ''
    snippet = (
        lead_data.get('snippet')
        or body
        or lead.notes
        or f"New lead from {lead.company or lead.name}"
    )
    ai_analysis = _build_ai_analysis_from_payload(lead_data)

    email_id = _resolve_email_external_id(
        lead.external_id,
        lead.email,
        lead_data.get('email_id') or lead_data.get('emailId'),
    )

    return _handle_email_inbound({
        'email': {
            'id': email_id,
            'senderName': lead.name,
            'senderEmail': lead.email,
            'subject': subject,
            'snippet': str(snippet)[:500],
            'body': str(body or snippet),
            'status': 'new',
            'priority': lead_data.get('priority', 'medium'),
            'aiAnalysis': ai_analysis,
            'threadId': lead_data.get('thread_id') or lead.thread_id,
            'messageId': lead_data.get('message_id') or lead.message_id,
            'direction': 'inbound',
        },
        'lead_id': lead.external_id,
    }, auto_classify=False)


def _resolve_lead_external_id(lead_data):
    """Reuse existing lead id when the same thread or sender email is synced again."""
    thread_id = str(lead_data.get('thread_id') or lead_data.get('threadId') or '').strip()
    email = str(lead_data.get('email') or '').strip().lower()
    existing = resolve_lead(email=email, thread_id=thread_id)
    if existing:
        return existing.external_id
    explicit_id = lead_data.get('id') or lead_data.get('leadId') or lead_data.get('lead_id')
    if explicit_id:
        return explicit_id
    if email and '@' in email:
        safe = email.split('@')[0].replace('.', '-')[:20]
        return f'ld-{safe}-{uuid.uuid4().hex[:6]}'
    return f'ld-{uuid.uuid4().hex[:12]}'


def _resolve_email_external_id(lead_external_id, email_addr, explicit_id=None):
    if explicit_id:
        return explicit_id
    if email_addr and '@' in email_addr:
        existing = InboundEmail.objects.filter(sender_email__iexact=email_addr).order_by('-received_time').first()
        if existing:
            return existing.external_id
    return f'em-{lead_external_id}'


def _build_ai_analysis_from_payload(lead_data):
    ai = lead_data.get('aiAnalysis') or lead_data.get('ai_analysis') or {}
    if not isinstance(ai, dict):
        ai = {}
    intent = lead_data.get('intent') or ai.get('intent') or ''
    confidence = lead_data.get('confidence') or ai.get('confidence') or 0
    lead_score = lead_data.get('leadScore') or lead_data.get('lead_score') or ai.get('leadScore') or ai.get('lead_score') or 0
    try:
        lead_score = int(lead_score)
    except (TypeError, ValueError):
        lead_score = 0
    try:
        confidence = int(confidence)
    except (TypeError, ValueError):
        confidence = 0
    if intent or confidence or lead_score:
        return {
            'intent': intent,
            'confidence': confidence,
            'leadScore': lead_score,
            'summary': ai.get('summary', ''),
            'sentiment': ai.get('sentiment', ''),
            'keywords': ai.get('keywords', []),
            'suggestedAction': ai.get('suggestedAction') or ai.get('suggested_action', ''),
        }
    return ai


def _handle_n8n_sync(data):
    """Handle flat n8n HTTP Request payloads with separated outbound/customer reply fields."""
    normalized = normalize_inbound_payload(data)
    email_addr = normalized['email']
    subject = normalized['subject']
    snippet = normalized['snippet']
    body = normalized['body']
    outbound_email = normalized['outbound_email']
    customer_reply = normalized['customer_reply']
    thread_id = normalized['thread_id']
    message_id = normalized['message_id']

    if not email_addr and not subject and not snippet and not body and not outbound_email:
        raise ValueError('n8n_sync payload missing sender email and message content')

    lead_id = _resolve_lead_external_id({
        'id': normalized['lead_id'],
        'email': email_addr,
        'thread_id': thread_id,
    })

    lead_payload = {
        'id': lead_id,
        'name': normalized['name'],
        'email': email_addr,
        'company': normalized['company'],
        'leadScore': normalized['lead_score'],
        'interestLevel': normalized['interest_level'] or _score_interest_level(normalized['lead_score']),
        'status': normalized['status'],
        'notes': body or snippet or subject,
        'subject': subject,
        'snippet': snippet,
        'body': body,
        'intent': normalized['intent'],
        'confidence': normalized['confidence'],
        'workflow': normalized['workflow'],
        'thread_id': thread_id,
        'message_id': message_id,
        'outbound_email': outbound_email,
        'customer_reply': customer_reply or body or snippet,
        'ai_research': normalized['ai_research'],
        'pipeline_stage': normalized['pipeline_stage'],
        'meeting_status': normalized['meeting_status'],
        'email_id': _resolve_email_external_id(lead_id, email_addr, normalized['email_id']),
        'ai_analysis': _build_ai_analysis_from_payload({
            'intent': normalized['intent'],
            'confidence': normalized['confidence'],
            'lead_score': normalized['lead_score'],
            'summary': normalized['ai_research'],
        }),
    }

    lead_result = _handle_lead_inbound({'lead': lead_payload})

    lead = _get_lead(lead_result['lead_id'], email=email_addr, thread_id=thread_id)
    if lead and outbound_email:
        apply_outbound_message(
            lead,
            outbound_email=outbound_email,
            subject=subject,
            thread_id=thread_id,
            message_id=message_id,
        )

    if data.get('follow_up_sent') and lead:
        follow_up_sent = lead.follow_up_sent + 1 if data.get('follow_up_sent') is True else int(data.get('follow_up_sent') or 1)
        _handle_follow_up_status({
            'lead_id': lead.external_id,
            'follow_up_sent': follow_up_sent,
            'follow_up_status': 'sent',
        })

    logger.info(
        'n8n flat sync complete | lead_id=%s email_id=%s name=%s company=%s pipeline=%s',
        lead_result.get('lead_id'),
        (lead_result.get('email') or {}).get('email_id'),
        normalized['name'],
        normalized['company'],
        lead.pipeline_stage if lead else normalized.get('pipeline_stage'),
    )

    return {
        'lead': lead_result,
        'email': lead_result.get('email'),
        'ai_analysis': lead_result.get('ai_analysis'),
        'pipeline_stage': lead.pipeline_stage if lead else '',
    }


def _handle_lead_inbound(data):
    lead_data = data.get('lead', data)
    email_addr = str(lead_data.get('email') or '').strip().lower()
    name = derive_display_name(lead_data.get('name'), email_addr)
    company = infer_company_from_email(email_addr, lead_data.get('company', ''))
    thread_id = str(lead_data.get('thread_id') or lead_data.get('threadId') or '').strip()
    message_id = str(lead_data.get('message_id') or lead_data.get('messageId') or '').strip()

    if not email_addr:
        raise ValueError('lead_inbound requires a valid sender email')

    external_id = _resolve_lead_external_id({
        'id': lead_data.get('id'),
        'email': email_addr,
        'thread_id': thread_id,
    })

    lead_score = lead_data.get('leadScore', lead_data.get('lead_score', 0))
    try:
        lead_score = int(lead_score)
    except (TypeError, ValueError):
        lead_score = 0

    intent = lead_data.get('intent', '')
    confidence = lead_data.get('confidence', 0)
    subject = lead_data.get('subject', '')
    snippet = lead_data.get('snippet', '')
    body = lead_data.get('body', '')
    customer_reply = lead_data.get('customer_reply') or lead_data.get('customerReply') or body or snippet

    existing = resolve_lead(email=email_addr, thread_id=thread_id)
    pipeline_stage = lead_data.get('pipeline_stage') or lead_data.get('pipelineStage') or ''
    if not pipeline_stage:
        pipeline_stage, _ = classify_pipeline(
            subject=subject,
            body=body,
            snippet=snippet,
            intent=intent,
            is_customer_reply=bool(existing and (existing.outbound_email or existing.customer_reply)),
            existing_pipeline=existing.pipeline_stage if existing else '',
        )

    interest_level = lead_data.get('interestLevel') or lead_data.get('interest_level') or _score_interest_level(lead_score)
    lead_status = pipeline_to_lead_status(pipeline_stage)
    meeting_status = lead_data.get('meetingStatus') or lead_data.get('meeting_status') or pipeline_to_meeting_status(
        pipeline_stage,
        existing.meeting_status if existing else 'None',
    )
    ai_research = lead_data.get('ai_research') or lead_data.get('aiResearch') or build_ai_research(
        intent=intent,
        confidence=confidence,
        lead_score=lead_score,
        summary=lead_data.get('notes', ''),
    )

    lead, created = Lead.objects.update_or_create(
        external_id=external_id,
        defaults={
            'name': name,
            'company': company,
            'email': email_addr,
            'phone': lead_data.get('phone', ''),
            'lead_score': lead_score,
            'interest_level': interest_level,
            'status': lead_status,
            'meeting_status': meeting_status,
            'follow_up_sent': lead_data.get('followUpSent', lead_data.get('follow_up_sent', 0)),
            'notes': lead_data.get('notes', ''),
            'thread_id': thread_id or (existing.thread_id if existing else ''),
            'message_id': message_id or (existing.message_id if existing else ''),
            'outbound_email': lead_data.get('outbound_email') or lead_data.get('outboundEmail') or (existing.outbound_email if existing else ''),
            'ai_research': ai_research,
            'pipeline_stage': pipeline_stage,
            'customer_reply': (
                (existing.customer_reply if existing and existing.customer_reply else customer_reply)
                if (lead_data.get('outbound_email') or lead_data.get('outboundEmail'))
                else customer_reply
            ),
        },
    )

    inbound_content = body or snippet or subject
    if inbound_content and not lead_data.get('outbound_email') and not lead_data.get('outboundEmail'):
        apply_inbound_message(
            lead,
            subject=subject,
            body=body,
            snippet=snippet,
            intent=intent,
            confidence=confidence,
            lead_score=lead_score,
            thread_id=thread_id or lead.thread_id,
            message_id=message_id or lead.message_id,
            summary=ai_research,
        )
        lead.refresh_from_db()

    email_result = _sync_lead_to_inbox_email(lead, lead_data)

    Notification.objects.create(
        external_id=f'not-{uuid.uuid4().hex[:12]}',
        notification_type='qualify',
        title='Lead Synced from n8n',
        description=f'{lead.name} ({lead.company}) — {lead.pipeline_stage}',
    )

    logger.info(
        'Lead inbound stored | lead_id=%s email_id=%s created=%s name=%s pipeline=%s',
        lead.external_id,
        email_result.get('email_id'),
        created,
        lead.name,
        lead.pipeline_stage,
    )

    ai_payload = _build_ai_analysis_from_payload(lead_data)
    ai_result = None
    if is_analysis_complete(ai_payload):
        ai_result = _handle_ai_analysis({
            'lead_id': lead.external_id,
            'email_id': email_result.get('email_id'),
            'ai_analysis': ai_payload,
        })
    elif not is_analysis_complete(ai_payload):
        ai_result = _auto_classify_lead(
            lead.external_id,
            email_result.get('email_id'),
            lead_data,
        )

    return {
        'lead_id': lead.external_id,
        'created': created,
        'email': email_result,
        'ai_analysis': ai_result,
        'pipeline_stage': lead.pipeline_stage,
    }


def _handle_email_inbound(data, auto_classify=True):
    email_data = data.get('email', data)
    external_id = email_data.get('id') or f'em-{uuid.uuid4().hex[:12]}'
    ai_analysis = email_data.get('aiAnalysis', email_data.get('ai_analysis', {}))
    lead_id = data.get('lead_id') or data.get('leadId')
    lead = _get_lead(lead_id, email=email_data.get('senderEmail', email_data.get('sender_email')))

    sender_name = derive_display_name(
        email_data.get('senderName', email_data.get('sender_name', '')),
        email_data.get('senderEmail', email_data.get('sender_email', '')),
    )
    sender_email = str(email_data.get('senderEmail', email_data.get('sender_email', ''))).strip().lower()

    email, created = InboundEmail.objects.update_or_create(
        external_id=external_id,
        defaults={
            'sender_name': sender_name,
            'sender_email': sender_email,
            'subject': email_data.get('subject', '') or 'Inbound message',
            'snippet': email_data.get('snippet', ''),
            'body': email_data.get('body', ''),
            'status': email_data.get('status', 'new'),
            'priority': email_data.get('priority', 'medium'),
            'is_ai_processed': bool(ai_analysis) or email_data.get('isAiProcessed', False),
            'ai_analysis': ai_analysis,
            'lead': lead,
            'thread_id': email_data.get('threadId', email_data.get('thread_id', '')),
            'message_id': email_data.get('messageId', email_data.get('message_id', '')),
            'direction': email_data.get('direction', 'inbound'),
        },
    )

    logger.info('Email inbound stored | email_id=%s created=%s', email.external_id, created)

    if auto_classify and not is_analysis_complete(ai_analysis):
        classify_lead_id = lead.external_id if lead else None
        if not classify_lead_id and email.sender_email:
            found = Lead.objects.filter(email__iexact=email.sender_email).first()
            classify_lead_id = found.external_id if found else None
        ai_result = _auto_classify_lead(
            classify_lead_id,
            email.external_id,
            {
                'subject': email.subject,
                'snippet': email.snippet,
                'body': email.body,
                'ai_analysis': ai_analysis,
            },
        )
        return {'email_id': email.external_id, 'created': created, 'ai_analysis': ai_result}

    return {'email_id': email.external_id, 'created': created}


def _normalize_sheet_row(data):
    """Map Google Sheets row data from n8n into lead/email fields."""
    row = data.get('row') or data.get('sheet_row') or data.get('sheetRow') or {}
    if not isinstance(row, dict):
        return {}

    def pick(*keys, default=''):
        for key in keys:
            if key in row and row[key] not in (None, ''):
                return row[key]
            if key in data and data[key] not in (None, ''):
                return data[key]
        return default

    email = pick('email', 'Email', 'sender_email', 'senderEmail', default='')
    name = pick('name', 'Name', 'lead_name', 'leadName', default='')
    if not name and email:
        name = derive_display_name('', email)
    elif not name:
        name = 'Unknown'

    return {
        'name': name,
        'email': email,
        'company': infer_company_from_email(email, pick('company', 'Company', default='')),
        'phone': pick('phone', 'Phone', default=''),
        'lead_score': pick('lead_score', 'leadScore', 'Lead Score', 'score', default=0),
        'interest_level': pick('interest_level', 'interestLevel', 'Interest Level', default='Medium'),
        'status': pick('status', 'Status', default='New Lead'),
        'notes': pick('notes', 'Notes', default=''),
        'subject': pick('subject', 'Subject', default=''),
        'snippet': pick('snippet', 'Snippet', 'body', default=''),
        'intent': pick('intent', 'Intent', default=''),
        'confidence': pick('confidence', 'Confidence', default=0),
    }


def _handle_google_sheets_sync(data):
    """
    Sync a Google Sheets row from n8n (Gmail → AI → Sheets → Django).
    Creates/updates lead, optional inbound email, and AI analysis.
    """
    row = _normalize_sheet_row(data)
    if not row.get('email') and not row.get('name'):
        raise ValueError('google_sheets_sync requires row with at least name or email')

    lead_id = data.get('lead_id') or data.get('leadId') or f'ld-{uuid.uuid4().hex[:12]}'
    lead_payload = {
        'id': lead_id,
        'name': row['name'],
        'email': row['email'] or f'{lead_id}@sheets.local',
        'company': row['company'],
        'phone': row['phone'],
        'leadScore': row['lead_score'],
        'interestLevel': row['interest_level'],
        'status': row['status'],
        'notes': row['notes'] or f"Synced from Google Sheets via n8n.",
    }
    lead_result = _handle_lead_inbound({'lead': lead_payload})

    email_result = None
    if row.get('email') and (row.get('subject') or row.get('snippet')):
        email_payload = {
            'id': data.get('email_id') or f'em-{uuid.uuid4().hex[:12]}',
            'senderName': row['name'],
            'senderEmail': row['email'],
            'subject': row['subject'] or 'Inbound from Google Sheets',
            'snippet': row['snippet'],
            'body': row['snippet'],
            'status': 'new',
            'priority': 'medium',
        }
        email_result = _handle_email_inbound({'email': email_payload}, auto_classify=False)

    ai_result = _auto_classify_lead(
        lead_result['lead_id'],
        email_result['email_id'] if email_result else lead_result.get('email', {}).get('email_id'),
        {
            'subject': row.get('subject'),
            'snippet': row.get('snippet'),
            'intent': row.get('intent'),
            'confidence': row.get('confidence'),
            'lead_score': row.get('lead_score'),
            'notes': row.get('notes'),
        },
    )

    logger.info(
        'Google Sheets sync complete | lead_id=%s email=%s intent=%s',
        lead_result.get('lead_id'),
        row.get('email'),
        ai_result.get('intent') if ai_result else row.get('intent'),
    )
    return {
        'lead': lead_result,
        'email': email_result,
        'ai_analysis': ai_result,
        'sheet_row': row,
    }
