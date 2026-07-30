import logging
import uuid
from collections import Counter
from datetime import timedelta

import requests
from django.conf import settings
from django.db.models import Count
from django.db.models.functions import TruncDate
from django.utils import timezone
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_exempt
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import InboundEmail, Lead, Meeting, Notification, WorkflowRun
from .webhook_handlers import handle_webhook_payload
from .serializers import (
    InboundEmailSerializer,
    LeadSerializer,
    MeetingSerializer,
    NotificationSerializer,
    WorkflowRunSerializer,
)
from .services import DEFAULT_WORKFLOW_STEPS, trigger_n8n_workflow

logger = logging.getLogger('automation.views')


class RootView(APIView):
    """Root endpoint — confirms Django is running and lists key API routes."""

    def get(self, request):
        base = settings.PUBLIC_BASE_URL or request.build_absolute_uri('/').rstrip('/')
        return Response({
            'service': 'AI Lead Automation API',
            'status': 'ok',
            'health': f'{base}/api/health/',
            'dashboard': f'{base}/api/dashboard',
            'emails': f'{base}/api/emails',
            'leads': f'{base}/api/leads',
            'webhook': f'{base}/api/webhooks/n8n/',
        })


class HealthView(APIView):
    """Health check for local dev, Cloudflare Tunnel, and n8n connectivity tests."""

    def get(self, request):
        return Response({
            'status': 'ok',
            'service': 'ai-lead-automation',
            'timestamp': timezone.now().isoformat(),
            'webhook_path': '/api/webhooks/n8n/',
        })

INTENT_COLORS = {
    'Positive Inquiry': '#22C55E',
    'General Question': '#38BDF8',
    'Question / Pricing': '#38BDF8',
    'Vendor Onboarding': '#F59E0B',
    'Meeting Booked': '#22C55E',
    'Unsubscribe / Opt-Out': '#EF4444',
    'Not Interested': '#EF4444',
}


def _humanize_time(dt):
    diff = timezone.now() - dt
    minutes = int(diff.total_seconds() // 60)
    if minutes < 1:
        return 'Just now'
    if minutes < 60:
        return f'{minutes} mins ago'
    hours = minutes // 60
    if hours < 24:
        return f'{hours} hour{"s" if hours > 1 else ""} ago'
    days = hours // 24
    return f'{days} day{"s" if days > 1 else ""} ago'


def _build_daily_analytics():
    days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    today = timezone.now().date()
    start = today - timedelta(days=6)
    emails_by_day = (
        InboundEmail.objects.filter(received_time__date__gte=start)
        .annotate(day=TruncDate('received_time'))
        .values('day')
        .annotate(received=Count('id'))
    )
    leads_by_day = (
        Lead.objects.filter(created_at__date__gte=start)
        .annotate(day=TruncDate('created_at'))
        .values('day')
        .annotate(qualified=Count('id'))
    )
    meetings_by_day = (
        Meeting.objects.filter(date__gte=start)
        .values('date')
        .annotate(meetings=Count('id'))
    )
    replies_by_day = (
        InboundEmail.objects.filter(received_time__date__gte=start, status='replied')
        .annotate(day=TruncDate('received_time'))
        .values('day')
        .annotate(replies=Count('id'))
    )

    email_map = {row['day']: row['received'] for row in emails_by_day}
    lead_map = {row['day']: row['qualified'] for row in leads_by_day}
    meeting_map = {row['date']: row['meetings'] for row in meetings_by_day}
    reply_map = {row['day']: row['replies'] for row in replies_by_day}

    result = []
    for offset in range(7):
        day_date = start + timedelta(days=offset)
        result.append({
            'day': days[day_date.weekday()],
            'received': email_map.get(day_date, 0),
            'qualified': lead_map.get(day_date, 0),
            'meetings': meeting_map.get(day_date, 0),
            'replies': reply_map.get(day_date, 0),
        })
    return result


def _build_weekly_analytics():
    today = timezone.now().date()
    result = []
    for week_index in range(4):
        week_end = today - timedelta(days=week_index * 7)
        week_start = week_end - timedelta(days=6)
        received = InboundEmail.objects.filter(
            received_time__date__gte=week_start,
            received_time__date__lte=week_end,
        ).count()
        qualified = Lead.objects.filter(
            created_at__date__gte=week_start,
            created_at__date__lte=week_end,
        ).count()
        meetings = Meeting.objects.filter(
            date__gte=week_start,
            date__lte=week_end,
        ).count()
        replies = InboundEmail.objects.filter(
            received_time__date__gte=week_start,
            received_time__date__lte=week_end,
            status='replied',
        ).count()
        result.insert(0, {
            'week': f'Week {4 - week_index}',
            'received': received,
            'qualified': qualified,
            'meetings': meetings,
            'replies': replies,
        })
    return result


def _build_intent_breakdown():
    intents = []
    for email in InboundEmail.objects.exclude(ai_analysis={}):
        intent = email.ai_analysis.get('intent')
        if intent:
            intents.append(intent)

    if not intents:
        return []

    counts = Counter(intents)
    total = sum(counts.values())
    breakdown = []
    for name, count in counts.most_common():
        breakdown.append({
            'name': name,
            'value': round((count / total) * 100),
            'color': INTENT_COLORS.get(name, '#94A3B8'),
        })
    return breakdown


class DashboardView(APIView):
    authentication_classes = []
    permission_classes = []

    def get(self, request):
        total_emails = InboundEmail.objects.count()
        total_leads = Lead.objects.count()
        booked_meetings = Meeting.objects.filter(status='Confirmed').count()
        conversion_rate = round((booked_meetings / total_leads) * 100, 1) if total_leads else 0.0

        confidences = [
            email.ai_analysis.get('confidence', 0)
            for email in InboundEmail.objects.exclude(ai_analysis={})
            if email.ai_analysis.get('confidence')
        ]
        ai_accuracy = round(sum(confidences) / len(confidences), 1) if confidences else 0.0

        notifications = NotificationSerializer(
            Notification.objects.all()[:10],
            many=True,
        ).data

        latest_workflow = WorkflowRun.objects.first()
        workflow_status = latest_workflow.status if latest_workflow else 'idle'

        return Response({
            'metrics': {
                'totalEmails': total_emails,
                'totalLeads': total_leads,
                'bookedMeetings': booked_meetings,
                'conversionRate': conversion_rate,
                'aiAccuracy': ai_accuracy,
            },
            'analyticsDaily': _build_daily_analytics(),
            'intentBreakdown': _build_intent_breakdown(),
            'notifications': notifications,
            'workflowStatus': workflow_status,
            'emails': InboundEmailSerializer(
                InboundEmail.objects.all().order_by('-received_time'),
                many=True,
            ).data,
            'meetings': MeetingSerializer(Meeting.objects.all(), many=True).data,
        })


class LeadsView(APIView):
    authentication_classes = []
    permission_classes = []

    def get(self, request):
        leads = Lead.objects.prefetch_related(
            'activities', 'conversation_messages', 'emails',
        ).all().order_by('-updated_at')
        return Response(LeadSerializer(leads, many=True).data)


class EmailsView(APIView):
    """Dedicated inbox endpoint — returns all inbound emails newest first."""

    authentication_classes = []
    permission_classes = []

    def get(self, request):
        emails = InboundEmail.objects.select_related('lead').prefetch_related(
            'lead__conversation_messages',
        ).all().order_by('-received_time')
        return Response(InboundEmailSerializer(emails, many=True).data)


class AnalyticsView(APIView):
    authentication_classes = []
    permission_classes = []

    def get(self, request):
        daily = _build_daily_analytics()
        weekly = _build_weekly_analytics()
        daily_totals = {
            'received': sum(d['received'] for d in daily),
            'qualified': sum(d['qualified'] for d in daily),
            'meetings': sum(d['meetings'] for d in daily),
            'replies': sum(d['replies'] for d in daily),
        }
        weekly_totals = {
            'received': sum(w['received'] for w in weekly),
            'qualified': sum(w['qualified'] for w in weekly),
            'meetings': sum(w['meetings'] for w in weekly),
            'replies': sum(w['replies'] for w in weekly),
        }

        confidences = [
            email.ai_analysis.get('confidence', 0)
            for email in InboundEmail.objects.exclude(ai_analysis={})
            if email.ai_analysis.get('confidence')
        ]
        ai_accuracy = round(sum(confidences) / len(confidences), 1) if confidences else 0.0

        return Response({
            'daily': daily,
            'weekly': weekly,
            'dailyTotals': daily_totals,
            'weeklyTotals': weekly_totals,
            'intentBreakdown': _build_intent_breakdown(),
            'aiAccuracy': ai_accuracy,
        })


class StartWorkflowView(APIView):
    authentication_classes = []
    permission_classes = []

    def post(self, request):
        payload = request.data or {}
        workflow = WorkflowRun.objects.create(
            external_id=f'wf-{uuid.uuid4().hex[:12]}',
            status='running',
            steps=[{**step, 'status': 'waiting'} for step in DEFAULT_WORKFLOW_STEPS],
            started_at=timezone.now(),
        )
        steps = list(workflow.steps)
        if steps:
            steps[0]['status'] = 'running'
            workflow.steps = steps
            workflow.save(update_fields=['steps'])

        n8n_result = trigger_n8n_workflow({
            'workflow_id': workflow.external_id,
            'trigger': payload.get('trigger', 'dashboard'),
            'payload': payload,
            'callback_url': request.build_absolute_uri('/api/webhooks/n8n/'),
        })

        Notification.objects.create(
            external_id=f'not-{uuid.uuid4().hex[:12]}',
            notification_type='system',
            title='Workflow Started',
            description='n8n outreach workflow triggered from dashboard.',
        )

        return Response({
            'workflow': WorkflowRunSerializer(workflow).data,
            'n8n': n8n_result,
            'message': 'Workflow started successfully.',
        }, status=status.HTTP_202_ACCEPTED)


@method_decorator(csrf_exempt, name='dispatch')
class N8nWebhookView(APIView):
    """Receive JSON callbacks from n8n workflows (Gmail, Google Sheets, AI nodes)."""

    authentication_classes = []
    permission_classes = []

    def post(self, request):
        raw_body = request.body.decode('utf-8', errors='replace')[:4000]
        data = request.data if isinstance(request.data, dict) else {}

        logger.info(
            'POST /api/webhooks/n8n/ | content_type=%s | body_preview=%s',
            request.content_type,
            raw_body[:500],
        )

        secret = settings.N8N_WEBHOOK_SECRET
        if secret:
            incoming = request.headers.get('X-Webhook-Secret') or data.get('secret', '')
            if incoming != secret:
                logger.warning('Webhook rejected: invalid secret')
                return Response({'status': 'error', 'message': 'Invalid webhook secret'}, status=401)

        result = handle_webhook_payload(data, raw_body=raw_body)

        return Response(
            {
                'status': 'ok',
                'event': result.get('event'),
                'handled': result.get('handled', True),
                'details': result.get('details', {}),
            },
            status=status.HTTP_200_OK,
        )
