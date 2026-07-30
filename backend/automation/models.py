import uuid

from django.db import models
from django.utils import timezone


class Lead(models.Model):
    INTEREST_CHOICES = [
        ('High', 'High'),
        ('Medium', 'Medium'),
        ('Low', 'Low'),
        ('Opt-out', 'Opt-out'),
    ]
    STATUS_CHOICES = [
        ('New Lead', 'New Lead'),
        ('Interested', 'Interested'),
        ('Invitation Sent', 'Invitation Sent'),
        ('Waiting', 'Waiting'),
        ('Follow-up', 'Follow-up'),
        ('Meeting Scheduled', 'Meeting Scheduled'),
        ('Closed', 'Closed'),
    ]
    MEETING_STATUS_CHOICES = [
        ('None', 'None'),
        ('Suggested', 'Suggested'),
        ('Pending', 'Pending'),
        ('Confirmed', 'Confirmed'),
        ('Completed', 'Completed'),
    ]

    external_id = models.CharField(max_length=64, unique=True, default=uuid.uuid4)
    name = models.CharField(max_length=255)
    company = models.CharField(max_length=255)
    email = models.EmailField()
    phone = models.CharField(max_length=64, blank=True)
    lead_score = models.PositiveIntegerField(default=0)
    interest_level = models.CharField(max_length=16, choices=INTEREST_CHOICES, default='Medium')
    status = models.CharField(max_length=32, choices=STATUS_CHOICES, default='New Lead')
    meeting_status = models.CharField(max_length=16, choices=MEETING_STATUS_CHOICES, default='None')
    follow_up_sent = models.PositiveIntegerField(default=0)
    notes = models.TextField(blank=True)
    thread_id = models.CharField(max_length=255, blank=True, db_index=True)
    message_id = models.CharField(max_length=255, blank=True)
    ai_research = models.TextField(blank=True)
    outbound_email = models.TextField(blank=True)
    customer_reply = models.TextField(blank=True)
    pipeline_stage = models.CharField(max_length=64, default='Initial Outreach', db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-updated_at']

    def __str__(self):
        return f'{self.name} ({self.company})'


class LeadActivity(models.Model):
    ACTIVITY_TYPES = [
        ('email_recv', 'Email Received'),
        ('email_send', 'Email Sent'),
        ('ai_analysis', 'AI Analysis'),
        ('status_change', 'Status Change'),
        ('meeting', 'Meeting'),
        ('system', 'System'),
        ('received_initial', 'Received Initial Inquiry'),
        ('ai_analyzed', 'AI Analyzed Email'),
        ('outbound_sent', 'Outbound Email Sent'),
        ('customer_replied', 'Customer Replied'),
        ('meeting_booked', 'Meeting Booked'),
        ('proposal_sent', 'Proposal Sent'),
        ('negotiation', 'Negotiation'),
        ('deal_won', 'Deal Won'),
        ('deal_lost', 'Deal Lost'),
    ]

    external_id = models.CharField(max_length=64, unique=True, default=uuid.uuid4)
    lead = models.ForeignKey(Lead, related_name='activities', on_delete=models.CASCADE)
    activity_type = models.CharField(max_length=32, choices=ACTIVITY_TYPES)
    content = models.TextField()
    created_at = models.DateTimeField(default=timezone.now)

    class Meta:
        ordering = ['-created_at']


class InboundEmail(models.Model):
    STATUS_CHOICES = [
        ('new', 'New'),
        ('replied', 'Replied'),
        ('ignored', 'Ignored'),
        ('followed_up', 'Followed Up'),
    ]
    PRIORITY_CHOICES = [
        ('high', 'High'),
        ('medium', 'Medium'),
        ('low', 'Low'),
    ]

    external_id = models.CharField(max_length=64, unique=True, default=uuid.uuid4)
    sender_name = models.CharField(max_length=255)
    sender_email = models.EmailField()
    subject = models.CharField(max_length=500)
    snippet = models.TextField(blank=True)
    body = models.TextField(blank=True)
    received_time = models.DateTimeField(default=timezone.now)
    status = models.CharField(max_length=16, choices=STATUS_CHOICES, default='new')
    priority = models.CharField(max_length=16, choices=PRIORITY_CHOICES, default='medium')
    is_ai_processed = models.BooleanField(default=False)
    ai_analysis = models.JSONField(default=dict, blank=True)
    lead = models.ForeignKey(Lead, null=True, blank=True, on_delete=models.SET_NULL, related_name='emails')
    thread_id = models.CharField(max_length=255, blank=True, db_index=True)
    message_id = models.CharField(max_length=255, blank=True)
    direction = models.CharField(
        max_length=16,
        choices=[('inbound', 'Inbound'), ('outbound', 'Outbound')],
        default='inbound',
    )

    class Meta:
        ordering = ['-received_time']


class ConversationMessage(models.Model):
    DIRECTION_CHOICES = [
        ('inbound', 'Inbound'),
        ('outbound', 'Outbound'),
    ]

    external_id = models.CharField(max_length=64, unique=True, default=uuid.uuid4)
    lead = models.ForeignKey(Lead, related_name='conversation_messages', on_delete=models.CASCADE)
    direction = models.CharField(max_length=16, choices=DIRECTION_CHOICES)
    subject = models.CharField(max_length=500, blank=True)
    body = models.TextField(blank=True)
    thread_id = models.CharField(max_length=255, blank=True)
    message_id = models.CharField(max_length=255, blank=True)
    created_at = models.DateTimeField(default=timezone.now)

    class Meta:
        ordering = ['created_at']


class Meeting(models.Model):
    STATUS_CHOICES = [
        ('Confirmed', 'Confirmed'),
        ('Pending', 'Pending'),
        ('Cancelled', 'Cancelled'),
        ('Completed', 'Completed'),
    ]

    external_id = models.CharField(max_length=64, unique=True, default=uuid.uuid4)
    title = models.CharField(max_length=255)
    lead_name = models.CharField(max_length=255)
    company = models.CharField(max_length=255)
    email = models.EmailField()
    date = models.DateField()
    time = models.CharField(max_length=32)
    duration = models.CharField(max_length=32, default='30 mins')
    status = models.CharField(max_length=16, choices=STATUS_CHOICES, default='Pending')
    link = models.URLField(blank=True)
    meeting_type = models.CharField(max_length=32, default='Zoom')
    lead = models.ForeignKey(Lead, null=True, blank=True, on_delete=models.SET_NULL, related_name='meetings')

    class Meta:
        ordering = ['date', 'time']


class WorkflowRun(models.Model):
    STATUS_CHOICES = [
        ('idle', 'Idle'),
        ('running', 'Running'),
        ('completed', 'Completed'),
        ('error', 'Error'),
    ]

    external_id = models.CharField(max_length=64, unique=True, default=uuid.uuid4)
    status = models.CharField(max_length=16, choices=STATUS_CHOICES, default='idle')
    steps = models.JSONField(default=list, blank=True)
    error_message = models.TextField(blank=True)
    started_at = models.DateTimeField(null=True, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']


class Notification(models.Model):
    TYPE_CHOICES = [
        ('meeting', 'Meeting'),
        ('reply', 'Reply'),
        ('qualify', 'Qualify'),
        ('system', 'System'),
    ]

    external_id = models.CharField(max_length=64, unique=True, default=uuid.uuid4)
    notification_type = models.CharField(max_length=16, choices=TYPE_CHOICES)
    title = models.CharField(max_length=255)
    description = models.TextField()
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']


class WebhookLog(models.Model):
    """Audit log for inbound n8n webhook payloads."""

    STATUS_CHOICES = [
        ('received', 'Received'),
        ('processed', 'Processed'),
        ('error', 'Error'),
    ]

    external_id = models.CharField(max_length=64, unique=True, default=uuid.uuid4)
    event_type = models.CharField(max_length=64)
    workflow_id = models.CharField(max_length=64, blank=True)
    payload = models.JSONField(default=dict, blank=True)
    status = models.CharField(max_length=16, choices=STATUS_CHOICES, default='received')
    error_message = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.event_type} ({self.status}) @ {self.created_at}'
