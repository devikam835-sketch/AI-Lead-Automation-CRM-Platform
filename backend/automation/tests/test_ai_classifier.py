"""Tests for automatic AI classification after webhooks."""

from django.test import TestCase

from automation.ai_classifier import classify_inbound_text, is_analysis_complete, run_classification
from automation.models import InboundEmail, Lead
from automation.webhook_handlers import handle_webhook_payload


class AIClassifierTests(TestCase):
    def test_classify_pricing_inquiry(self):
        result = classify_inbound_text(
            name='Alex Kim',
            company='ScaleUp Inc',
            subject='Enterprise pricing for 50 seats',
            snippet='We are reviewing your Growth plan for our sales team.',
        )
        self.assertGreater(result['leadScore'], 70)
        self.assertIn('Pricing', result['intent'])
        self.assertTrue(result['summary'])
        self.assertTrue(result['keywords'])
        self.assertTrue(result['suggestedAction'])
        self.assertGreater(result['confidence'], 0)

    def test_classify_unsubscribe(self):
        result = classify_inbound_text(
            subject='Unsubscribe',
            snippet='Please remove me from your outreach list.',
        )
        self.assertLess(result['leadScore'], 30)
        self.assertIn('Unsubscribe', result['intent'])

    def test_webhook_auto_classifies_new_lead(self):
        result = handle_webhook_payload({
            'event': 'lead_inbound',
            'lead': {
                'id': 'ld-ai-auto-1',
                'name': 'Jordan Lee',
                'email': 'jordan@scaleup.io',
                'company': 'ScaleUp',
                'subject': 'Interested in scaling outreach for Q3',
                'snippet': 'We saw your demo and want to scale lead generation this quarter.',
                'status': 'New Lead',
            },
        })
        self.assertTrue(result['handled'])
        lead = Lead.objects.get(external_id='ld-ai-auto-1')
        email = InboundEmail.objects.get(external_id='em-ld-ai-auto-1')
        self.assertGreater(lead.lead_score, 0)
        self.assertEqual(lead.interest_level, 'High')
        self.assertTrue(is_analysis_complete(email.ai_analysis))
        self.assertIn(result['details']['ai_analysis']['intent'], email.ai_analysis['intent'])
