import logging

import requests
from django.conf import settings

logger = logging.getLogger(__name__)

DEFAULT_WORKFLOW_STEPS = [
    {'id': 'step-1', 'label': 'Incoming Email', 'desc': 'Monitors incoming mailboxes via Webhooks', 'status': 'waiting'},
    {'id': 'step-2', 'label': 'AI Analysis', 'desc': 'Analyzes intent, sentiment & lead score', 'status': 'waiting'},
    {'id': 'step-3', 'label': 'Detect Interest', 'desc': 'Checks interest level of lead', 'status': 'waiting'},
    {'id': 'step-4', 'label': 'Lead Qualification', 'desc': 'Qualifies leads scoring above threshold (>70)', 'status': 'waiting'},
    {'id': 'step-5', 'label': 'Save Lead', 'desc': 'Syncs qualified lead details to pipeline', 'status': 'waiting'},
    {'id': 'step-6', 'label': 'Meeting Invitation', 'desc': 'Auto-drafts and sends scheduling link', 'status': 'waiting'},
    {'id': 'step-7', 'label': 'Wait', 'desc': 'Awaits response or meeting booking', 'status': 'waiting'},
    {'id': 'step-8', 'label': 'Reply Detection', 'desc': 'Monitors client replies or calendars', 'status': 'waiting'},
    {'id': 'step-9', 'label': 'CRM Update / Follow-up', 'desc': 'Updates CRM to Scheduled or schedules follow-up email', 'status': 'waiting'},
]


def trigger_n8n_workflow(payload):
    webhook_url = getattr(settings, 'N8N_WEBHOOK_URL', '')
    if not webhook_url:
        logger.info('N8N_WEBHOOK_URL not configured; workflow queued locally only.')
        return {
            'triggered': False,
            'message': 'N8N_WEBHOOK_URL not set. Configure it in backend/.env to connect n8n.',
        }

    try:
        response = requests.post(
            webhook_url,
            json=payload,
            timeout=getattr(settings, 'N8N_WEBHOOK_TIMEOUT', 15),
            headers={'Content-Type': 'application/json'},
        )
        response.raise_for_status()
        return {
            'triggered': True,
            'status_code': response.status_code,
            'response': response.json() if response.content else {},
        }
    except requests.RequestException as exc:
        logger.warning('n8n webhook call failed: %s', exc)
        return {
            'triggered': False,
            'message': str(exc),
        }
