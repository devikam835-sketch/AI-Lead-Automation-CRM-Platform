from django.urls import path

from .views import AnalyticsView, DashboardView, EmailsView, LeadsView, N8nWebhookView, StartWorkflowView

urlpatterns = [
    path('dashboard', DashboardView.as_view(), name='api-dashboard'),
    path('leads', LeadsView.as_view(), name='api-leads'),
    path('emails', EmailsView.as_view(), name='api-emails'),
    path('analytics', AnalyticsView.as_view(), name='api-analytics'),
    path('start-workflow', StartWorkflowView.as_view(), name='api-start-workflow'),
    path('webhooks/n8n/', N8nWebhookView.as_view(), name='api-n8n-webhook'),
]
