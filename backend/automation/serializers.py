from rest_framework import serializers

from .models import ConversationMessage, InboundEmail, Lead, LeadActivity, Meeting, Notification, WorkflowRun


class LeadActivitySerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='external_id', read_only=True)
    type = serializers.CharField(source='activity_type')
    date = serializers.SerializerMethodField()

    class Meta:
        model = LeadActivity
        fields = ['id', 'type', 'content', 'date']

    def get_date(self, obj):
        return obj.created_at.strftime('%Y-%m-%d %H:%M')


class ConversationMessageSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='external_id')
    threadId = serializers.CharField(source='thread_id')
    messageId = serializers.CharField(source='message_id')
    createdAt = serializers.DateTimeField(source='created_at')

    class Meta:
        model = ConversationMessage
        fields = ['id', 'direction', 'subject', 'body', 'threadId', 'messageId', 'createdAt']


class LeadSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='external_id')
    leadScore = serializers.IntegerField(source='lead_score')
    interestLevel = serializers.CharField(source='interest_level')
    meetingStatus = serializers.CharField(source='meeting_status')
    followUpSent = serializers.IntegerField(source='follow_up_sent')
    createdDate = serializers.SerializerMethodField()
    updatedDate = serializers.SerializerMethodField()
    activities = LeadActivitySerializer(many=True, read_only=True)
    threadId = serializers.CharField(source='thread_id')
    messageId = serializers.CharField(source='message_id')
    aiResearch = serializers.CharField(source='ai_research')
    outboundEmail = serializers.CharField(source='outbound_email')
    customerReply = serializers.CharField(source='customer_reply')
    pipelineStage = serializers.CharField(source='pipeline_stage')
    latestCustomerReply = serializers.CharField(source='customer_reply')
    latestOutboundEmail = serializers.CharField(source='outbound_email')
    intent = serializers.SerializerMethodField()
    confidence = serializers.SerializerMethodField()
    conversation = serializers.SerializerMethodField()

    class Meta:
        model = Lead
        fields = [
            'id', 'name', 'company', 'email', 'phone', 'leadScore',
            'interestLevel', 'status', 'meetingStatus', 'followUpSent',
            'createdDate', 'updatedDate', 'notes', 'activities',
            'threadId', 'messageId', 'aiResearch', 'outboundEmail',
            'customerReply', 'pipelineStage', 'latestCustomerReply',
            'latestOutboundEmail', 'intent', 'confidence', 'conversation',
        ]

    def get_createdDate(self, obj):
        return obj.created_at.strftime('%Y-%m-%d')

    def get_updatedDate(self, obj):
        return obj.updated_at.strftime('%Y-%m-%d')

    def _latest_ai(self, obj):
        email = obj.emails.order_by('-received_time').first()
        return email.ai_analysis if email and email.ai_analysis else {}

    def get_intent(self, obj):
        return self._latest_ai(obj).get('intent', '')

    def get_confidence(self, obj):
        return self._latest_ai(obj).get('confidence', 0)

    def get_conversation(self, obj):
        messages = obj.conversation_messages.all().order_by('created_at')
        return ConversationMessageSerializer(messages, many=True).data


class InboundEmailSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='external_id')
    senderName = serializers.CharField(source='sender_name')
    senderEmail = serializers.CharField(source='sender_email')
    receivedTime = serializers.DateTimeField(source='received_time')
    isAiProcessed = serializers.BooleanField(source='is_ai_processed')
    aiAnalysis = serializers.JSONField(source='ai_analysis')
    threadId = serializers.CharField(source='thread_id')
    messageId = serializers.CharField(source='message_id')
    leadId = serializers.SerializerMethodField()
    pipelineStage = serializers.SerializerMethodField()
    meetingStatus = serializers.SerializerMethodField()
    outboundEmail = serializers.SerializerMethodField()
    customerReply = serializers.SerializerMethodField()
    aiResearch = serializers.SerializerMethodField()
    conversation = serializers.SerializerMethodField()

    class Meta:
        model = InboundEmail
        fields = [
            'id', 'senderName', 'senderEmail', 'subject', 'snippet', 'body',
            'receivedTime', 'status', 'priority', 'isAiProcessed', 'aiAnalysis',
            'threadId', 'messageId', 'direction', 'leadId', 'pipelineStage',
            'meetingStatus', 'outboundEmail', 'customerReply', 'aiResearch', 'conversation',
        ]

    def get_leadId(self, obj):
        return obj.lead.external_id if obj.lead else None

    def _lead(self, obj):
        return obj.lead

    def get_pipelineStage(self, obj):
        lead = self._lead(obj)
        return lead.pipeline_stage if lead else ''

    def get_meetingStatus(self, obj):
        lead = self._lead(obj)
        return lead.meeting_status if lead else 'None'

    def get_outboundEmail(self, obj):
        lead = self._lead(obj)
        return lead.outbound_email if lead else ''

    def get_customerReply(self, obj):
        lead = self._lead(obj)
        return lead.customer_reply if lead else (obj.body or obj.snippet)

    def get_aiResearch(self, obj):
        lead = self._lead(obj)
        return lead.ai_research if lead else obj.ai_analysis.get('summary', '')

    def get_conversation(self, obj):
        lead = self._lead(obj)
        if not lead:
            return []
        return ConversationMessageSerializer(
            lead.conversation_messages.all().order_by('created_at'),
            many=True,
        ).data


class MeetingSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='external_id')
    leadName = serializers.CharField(source='lead_name')
    type = serializers.CharField(source='meeting_type')

    class Meta:
        model = Meeting
        fields = [
            'id', 'title', 'leadName', 'company', 'email', 'date', 'time',
            'duration', 'status', 'link', 'type',
        ]


class NotificationSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='external_id')
    type = serializers.CharField(source='notification_type')
    desc = serializers.CharField(source='description')
    time = serializers.SerializerMethodField()
    read = serializers.BooleanField(source='is_read')

    class Meta:
        model = Notification
        fields = ['id', 'type', 'title', 'desc', 'time', 'read']

    def get_time(self, obj):
        from django.utils import timezone
        diff = timezone.now() - obj.created_at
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


class WorkflowRunSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='external_id')

    class Meta:
        model = WorkflowRun
        fields = ['id', 'status', 'steps', 'error_message', 'started_at', 'completed_at']
