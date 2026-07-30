from django.contrib import admin

from .models import ConversationMessage, InboundEmail, Lead, LeadActivity, Meeting, Notification, WebhookLog, WorkflowRun


@admin.register(ConversationMessage)
class ConversationMessageAdmin(admin.ModelAdmin):
    list_display = ('lead', 'direction', 'subject', 'created_at')
    search_fields = ('subject', 'body', 'thread_id')


@admin.register(Lead)
class LeadAdmin(admin.ModelAdmin):
    list_display = ('name', 'company', 'email', 'pipeline_stage', 'lead_score', 'status', 'updated_at')
    search_fields = ('name', 'company', 'email')


@admin.register(LeadActivity)
class LeadActivityAdmin(admin.ModelAdmin):
    list_display = ('lead', 'activity_type', 'content', 'created_at')


@admin.register(InboundEmail)
class InboundEmailAdmin(admin.ModelAdmin):
    list_display = ('subject', 'sender_name', 'status', 'priority', 'received_time')


@admin.register(Meeting)
class MeetingAdmin(admin.ModelAdmin):
    list_display = ('title', 'lead_name', 'date', 'time', 'status')


@admin.register(WorkflowRun)
class WorkflowRunAdmin(admin.ModelAdmin):
    list_display = ('external_id', 'status', 'started_at', 'completed_at')


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ('title', 'notification_type', 'is_read', 'created_at')


@admin.register(WebhookLog)
class WebhookLogAdmin(admin.ModelAdmin):
    list_display = ('event_type', 'workflow_id', 'status', 'created_at')
    list_filter = ('event_type', 'status')
    search_fields = ('workflow_id', 'event_type')
    readonly_fields = ('payload', 'created_at')
