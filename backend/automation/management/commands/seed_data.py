from datetime import datetime

from django.core.management.base import BaseCommand
from django.utils import timezone

from automation.models import InboundEmail, Lead, LeadActivity, Meeting, Notification
from automation.seed_data import (
    SEED_EMAILS,
    SEED_LEADS,
    SEED_MEETINGS,
    SEED_NOTIFICATIONS,
    parse_datetime,
)


class Command(BaseCommand):
    help = 'Seed the database with initial lead automation demo data'

    def add_arguments(self, parser):
        parser.add_argument(
            '--flush',
            action='store_true',
            help='Delete existing automation data before seeding',
        )

    def handle(self, *args, **options):
        if options['flush']:
            Notification.objects.all().delete()
            Meeting.objects.all().delete()
            InboundEmail.objects.all().delete()
            Lead.objects.all().delete()
            self.stdout.write(self.style.WARNING('Cleared existing automation data.'))

        if Lead.objects.exists():
            self.stdout.write(self.style.WARNING('Database already seeded. Use --flush to re-seed.'))
            return

        lead_map = {}
        for item in SEED_LEADS:
            created = datetime.strptime(item['createdDate'], '%Y-%m-%d')
            updated = datetime.strptime(item['updatedDate'], '%Y-%m-%d')
            lead = Lead.objects.create(
                external_id=item['id'],
                name=item['name'],
                company=item['company'],
                email=item['email'],
                phone=item.get('phone', ''),
                lead_score=item['leadScore'],
                interest_level=item['interestLevel'],
                status=item['status'],
                meeting_status=item['meetingStatus'],
                follow_up_sent=item.get('followUpSent', 0),
                notes=item.get('notes', ''),
            )
            Lead.objects.filter(pk=lead.pk).update(
                created_at=timezone.make_aware(datetime.combine(created, datetime.min.time())),
                updated_at=timezone.make_aware(datetime.combine(updated, datetime.min.time())),
            )
            lead_map[item['id']] = lead
            for activity in item.get('activities', []):
                LeadActivity.objects.create(
                    external_id=activity['id'],
                    lead=lead,
                    activity_type=activity['type'],
                    content=activity['content'],
                )

        for item in SEED_EMAILS:
            InboundEmail.objects.create(
                external_id=item['id'],
                sender_name=item['senderName'],
                sender_email=item['senderEmail'],
                subject=item['subject'],
                snippet=item.get('snippet', ''),
                body=item.get('body', ''),
                received_time=parse_datetime(item['receivedTime']),
                status=item['status'],
                priority=item['priority'],
                is_ai_processed=item.get('isAiProcessed', False),
                ai_analysis=item.get('aiAnalysis', {}),
            )

        for item in SEED_MEETINGS:
            lead = lead_map.get(next((k for k, v in lead_map.items() if v.name == item['leadName']), None))
            Meeting.objects.create(
                external_id=item['id'],
                title=item['title'],
                lead_name=item['leadName'],
                company=item['company'],
                email=item['email'],
                date=datetime.strptime(item['date'], '%Y-%m-%d').date(),
                time=item['time'],
                duration=item.get('duration', '30 mins'),
                status=item['status'],
                link=item.get('link', ''),
                meeting_type=item.get('type', 'Zoom'),
                lead=lead,
            )

        for item in SEED_NOTIFICATIONS:
            Notification.objects.create(
                external_id=item['id'],
                notification_type=item['type'],
                title=item['title'],
                description=item['desc'],
                is_read=item.get('read', False),
            )

        self.stdout.write(self.style.SUCCESS(
            f'Seeded {Lead.objects.count()} leads, '
            f'{InboundEmail.objects.count()} emails, '
            f'{Meeting.objects.count()} meetings.'
        ))
