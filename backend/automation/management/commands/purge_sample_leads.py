from django.core.management.base import BaseCommand

from automation.models import InboundEmail, Lead, LeadActivity, Notification, WebhookLog

SAMPLE_EMAILS = {
    'api.test@example.com',
    'production.auto.',
    'integration.test@',
    'chain.test@',
    'marcus@acme.io',
}

SAMPLE_NAME_PATTERNS = (
    'API Test Lead',
    'Test Co',
    'Integration Test',
    'Production Auto',
    'n8n inbound',
    'List Test',
    'Sheet Lead',
    'Gabriella Vance',
    'Marcus Webb',
    'API Test',
)


class Command(BaseCommand):
    help = 'Remove sample/test leads created by API scripts and placeholder webhook payloads.'

    def add_arguments(self, parser):
        parser.add_argument(
            '--dry-run',
            action='store_true',
            help='Show what would be deleted without deleting.',
        )

    def handle(self, *args, **options):
        dry_run = options['dry_run']
        leads = Lead.objects.all()
        to_delete = []

        for lead in leads:
            email = (lead.email or '').lower()
            name = lead.name or ''
            if any(pattern.lower() in email for pattern in SAMPLE_EMAILS if '@' in pattern):
                to_delete.append(lead)
                continue
            if any(email.endswith(domain) for domain in ('@example.com', '@inbound.local', '@n8n.local', '@sheets.local')):
                to_delete.append(lead)
                continue
            if any(pattern.lower() in name.lower() for pattern in SAMPLE_NAME_PATTERNS):
                to_delete.append(lead)
                continue
            if lead.company in {'Test Co', 'Integration Test Co', 'Auto Industries', 'Sheets Inc', 'Test Co'}:
                to_delete.append(lead)

        self.stdout.write(f'Found {len(to_delete)} sample leads to remove')

        if dry_run:
            for lead in to_delete[:20]:
                self.stdout.write(f'  - {lead.name} <{lead.email}> ({lead.company})')
            return

        lead_ids = [lead.pk for lead in to_delete]
        LeadActivity.objects.filter(lead_id__in=lead_ids).delete()
        InboundEmail.objects.filter(lead_id__in=lead_ids).delete()
        deleted, _ = Lead.objects.filter(pk__in=lead_ids).delete()

        stale_emails = InboundEmail.objects.filter(
            sender_email__icontains='example.com'
        ) | InboundEmail.objects.filter(sender_name__in=['API Test Lead', 'List Test', 'Unknown'])
        stale_count = stale_emails.count()
        stale_emails.delete()

        self.stdout.write(self.style.SUCCESS(
            f'Removed {deleted} leads and {stale_count} stale inbox emails'
        ))
