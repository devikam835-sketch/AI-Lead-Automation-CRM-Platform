import json
import uuid

from django.test import TestCase
from django.urls import reverse
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APIClient

from automation.models import InboundEmail, Lead, Meeting, WebhookLog, WorkflowRun
from automation.services import DEFAULT_WORKFLOW_STEPS
from automation.webhook_handlers import handle_webhook_payload


class N8nWebhookHandlerTests(TestCase):
    def setUp(self):
        self.workflow = WorkflowRun.objects.create(
            external_id='wf-test-001',
            status='running',
            steps=[{**step, 'status': 'waiting'} for step in DEFAULT_WORKFLOW_STEPS],
            started_at=timezone.now(),
        )
        self.lead = Lead.objects.create(
            external_id='ld-test-001',
            name='Jane Doe',
            company='Acme Corp',
            email='jane@acme.com',
            lead_score=70,
            interest_level='Medium',
            status='Interested',
            meeting_status='None',
        )
        self.email = InboundEmail.objects.create(
            external_id='em-test-001',
            sender_name='Jane Doe',
            sender_email='jane@acme.com',
            subject='Pricing inquiry',
            snippet='Interested in enterprise plan',
            body='Full email body',
            status='new',
            priority='high',
        )

    def test_step_update_stores_workflow_status(self):
        result = handle_webhook_payload({
            'event': 'step_update',
            'workflow_id': 'wf-test-001',
            'step_id': 'step-2',
            'status': 'completed',
        })
        self.workflow.refresh_from_db()
        self.assertTrue(result['handled'])
        step = next(s for s in self.workflow.steps if s['id'] == 'step-2')
        self.assertEqual(step['status'], 'completed')
        self.assertEqual(WebhookLog.objects.filter(event_type='step_update', status='processed').count(), 1)

    def test_ai_analysis_stored_on_email_and_lead(self):
        result = handle_webhook_payload({
            'event': 'ai_analysis',
            'workflow_id': 'wf-test-001',
            'email_id': 'em-test-001',
            'lead_id': 'ld-test-001',
            'ai_analysis': {
                'summary': 'Positive pricing inquiry',
                'intent': 'Positive Inquiry',
                'leadScore': 91,
                'confidence': 94,
                'sentiment': 'Positive',
            },
        })
        self.email.refresh_from_db()
        self.lead.refresh_from_db()
        self.assertEqual(self.email.ai_analysis['intent'], 'Positive Inquiry')
        self.assertTrue(self.email.is_ai_processed)
        self.assertEqual(self.lead.lead_score, 91)
        self.assertEqual(result['details']['lead_score'], 91)

    def test_meeting_status_stored(self):
        result = handle_webhook_payload({
            'event': 'meeting_status',
            'workflow_id': 'wf-test-001',
            'lead_id': 'ld-test-001',
            'meeting': {
                'id': 'mt-test-001',
                'title': 'Demo Call — Jane Doe',
                'leadName': 'Jane Doe',
                'company': 'Acme Corp',
                'email': 'jane@acme.com',
                'date': '2026-07-01',
                'time': '2:00 PM',
                'status': 'Confirmed',
                'link': 'https://zoom.us/j/test',
                'type': 'Zoom',
            },
        })
        self.lead.refresh_from_db()
        meeting = Meeting.objects.get(external_id='mt-test-001')
        self.assertEqual(meeting.status, 'Confirmed')
        self.assertEqual(self.lead.meeting_status, 'Confirmed')
        self.assertEqual(self.lead.status, 'Meeting Scheduled')
        self.assertEqual(result['details']['meeting_status'], 'Confirmed')

    def test_follow_up_status_stored(self):
        result = handle_webhook_payload({
            'event': 'follow_up_status',
            'workflow_id': 'wf-test-001',
            'lead_id': 'ld-test-001',
            'follow_up_sent': 2,
            'follow_up_status': 'sent',
        })
        self.lead.refresh_from_db()
        self.assertEqual(self.lead.follow_up_sent, 2)
        self.assertEqual(self.lead.status, 'Follow-up')
        self.assertEqual(result['details']['follow_up_sent'], 2)

    def test_workflow_complete(self):
        handle_webhook_payload({
            'event': 'workflow_complete',
            'workflow_id': 'wf-test-001',
        })
        self.workflow.refresh_from_db()
        self.assertEqual(self.workflow.status, 'completed')
        self.assertIsNotNone(self.workflow.completed_at)


class N8nWebhookAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
        WorkflowRun.objects.create(
            external_id='wf-api-001',
            status='running',
            steps=[],
            started_at=timezone.now(),
        )

    def test_post_returns_http_200(self):
        response = self.client.post(
            '/api/webhooks/n8n/',
            data={
                'event': 'step_update',
                'workflow_id': 'wf-api-001',
                'step_id': 'step-1',
                'status': 'running',
            },
            format='json',
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.json()['status'], 'ok')
        self.assertEqual(response.json()['event'], 'step_update')

    def test_lead_inbound_payload(self):
        response = self.client.post(
            '/api/webhooks/n8n/',
            data={
                'event': 'lead_inbound',
                'workflow_id': 'wf-api-001',
                'lead': {
                    'id': 'ld-n8n-001',
                    'name': 'Gabriella Vance',
                    'company': 'Hyperia Sales',
                    'email': 'gaby.v@hyperia-sales.com',
                    'leadScore': 89,
                    'interestLevel': 'High',
                    'status': 'Interested',
                    'subject': 'Partnership inquiry',
                    'snippet': 'Interested in your platform',
                },
            },
            format='json',
        )
        self.assertEqual(response.status_code, 200)
        self.assertTrue(Lead.objects.filter(external_id='ld-n8n-001').exists())
        self.assertTrue(InboundEmail.objects.filter(external_id='em-ld-n8n-001').exists())

    def test_n8n_flat_payload_creates_lead_and_email(self):
        response = self.client.post(
            '/api/webhooks/n8n/',
            data={
                'lead_name': 'Marcus Webb',
                'email': 'marcus@acme.io',
                'company': 'Acme Industries',
                'subject': 'Pricing question from n8n',
                'snippet': 'We need enterprise pricing for 50 seats',
                'status': 'Interested',
            },
            format='json',
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()['event'], 'n8n_sync')
        lead = Lead.objects.get(email='marcus@acme.io')
        email = InboundEmail.objects.get(sender_email='marcus@acme.io')
        self.assertGreater(lead.lead_score, 0)
        self.assertIn(lead.interest_level, ('High', 'Medium', 'Low'))
        self.assertTrue(email.is_ai_processed)
        self.assertGreater(email.ai_analysis.get('leadScore', 0), 0)
        self.assertTrue(email.ai_analysis.get('intent'))
        self.assertTrue(email.ai_analysis.get('summary'))
        self.assertTrue(email.ai_analysis.get('suggestedAction'))

    def test_flat_payload_with_meeting_status_routes_to_n8n_sync(self):
        """Production payloads include meeting_status — must not hit meeting handler."""
        response = self.client.post(
            '/api/webhooks/n8n/',
            data={
                'lead_name': 'Sarah Jenkins',
                'email': 'sarah.pipeline@google.com',
                'company': 'Google',
                'subject': 'Pricing inquiry',
                'body': 'Need pricing for 45 seats',
                'customer_reply': 'Need pricing for 45 seats',
                'meeting_status': 'None',
                'pipeline_stage': 'Pricing Request',
                'thread_id': 'thread-test-001',
                'message_id': 'msg-test-001',
            },
            format='json',
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()['event'], 'n8n_sync')
        lead = Lead.objects.get(email='sarah.pipeline@google.com')
        self.assertEqual(lead.pipeline_stage, 'Pricing Request')
        self.assertEqual(lead.thread_id, 'thread-test-001')

    def test_empty_n8n_payload_is_rejected(self):
        response = self.client.post(
            '/api/webhooks/n8n/',
            data={
                'lead_name': '',
                'email': '',
                'company': '',
                'status': 'Meeting Booked',
                'workflow': 'Workflow 2',
                'follow_up_sent': True,
            },
            format='json',
        )
        self.assertEqual(response.status_code, 200)
        self.assertFalse(response.json()['handled'])

    def test_gmail_payload_maps_real_sender_fields(self):
        response = self.client.post(
            '/api/webhooks/n8n/',
            data={
                'from': 'Sarah Jenkins <sarah@google.com>',
                'lead_name': 'Sarah Jenkins',
                'email': 'sarah@google.com',
                'subject': 'Enterprise pricing inquiry',
                'snippet': 'Interested in 45 seats for our sales team',
                'body': 'Hi team, we are interested in enterprise pricing for 45 seats this quarter.',
                'lead_score': 91,
                'intent': 'Positive Inquiry',
                'confidence': 94,
                'status': 'New Lead',
                'workflow': 'Workflow 2',
            },
            format='json',
        )
        self.assertEqual(response.status_code, 200)
        lead = Lead.objects.get(email='sarah@google.com')
        email = InboundEmail.objects.get(sender_email='sarah@google.com')
        self.assertEqual(lead.name, 'Sarah Jenkins')
        self.assertEqual(lead.company, 'Google')
        self.assertEqual(lead.lead_score, 91)
        self.assertEqual(email.subject, 'Enterprise pricing inquiry')
        self.assertIn('enterprise pricing', email.body.lower())
        self.assertEqual(email.ai_analysis.get('intent'), 'Positive Inquiry')

    def test_emails_endpoint(self):
        InboundEmail.objects.create(
            external_id='em-list-test',
            sender_name='List Test',
            sender_email='list@test.com',
            subject='Test subject',
            snippet='Test snippet',
            body='Body',
            status='new',
            priority='medium',
        )
        response = self.client.get('/api/emails')
        self.assertEqual(response.status_code, 200)
        emails = response.json()
        self.assertTrue(any(e['id'] == 'em-list-test' for e in emails))

    def test_google_sheets_sync(self):
        result = handle_webhook_payload({
            'event': 'google_sheets_sync',
            'workflow_id': 'wf-sheet-001',
            'row': {
                'name': 'Sheet Lead',
                'email': 'sheet@example.com',
                'company': 'Sheets Inc',
                'lead_score': 77,
                'intent': 'General Question',
                'confidence': 88,
                'subject': 'From Google Sheets',
                'snippet': 'Row synced via n8n',
            },
        })
        self.assertTrue(result['handled'])
        self.assertTrue(Lead.objects.filter(email='sheet@example.com').exists())

    def test_health_endpoint(self):
        response = self.client.get('/api/health/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()['status'], 'ok')
