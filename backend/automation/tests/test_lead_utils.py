from django.test import TestCase

from automation.lead_utils import (
    derive_display_name,
    infer_company_from_email,
    normalize_inbound_payload,
    parse_email_address,
)


class LeadUtilsTests(TestCase):
    def test_parse_gmail_string_from(self):
        name, email = parse_email_address('Sarah Jenkins <sarah@google.com>')
        self.assertEqual(name, 'Sarah Jenkins')
        self.assertEqual(email, 'sarah@google.com')

    def test_infer_company_from_corporate_domain(self):
        self.assertEqual(infer_company_from_email('john@google.com'), 'Google')

    def test_infer_company_personal_domain(self):
        self.assertEqual(infer_company_from_email('john@gmail.com'), 'Unknown')

    def test_normalize_flat_n8n_payload(self):
        payload = normalize_inbound_payload({
            'lead_name': 'Sarah Jenkins',
            'email': 'sarah@enterprise-tech.io',
            'subject': 'Enterprise pricing inquiry',
            'snippet': 'Interested in 45 seats',
            'body': 'We need pricing this quarter for our sales team.',
            'lead_score': 91,
            'intent': 'Positive Inquiry',
            'confidence': 94,
        })
        self.assertEqual(payload['name'], 'Sarah Jenkins')
        self.assertEqual(payload['email'], 'sarah@enterprise-tech.io')
        self.assertEqual(payload['company'], 'Enterprise Tech')
        self.assertEqual(payload['lead_score'], 91)
        self.assertEqual(payload['intent'], 'Positive Inquiry')

    def test_derive_name_from_email_local_part(self):
        self.assertEqual(derive_display_name('', 'john.doe@google.com'), 'John Doe')
