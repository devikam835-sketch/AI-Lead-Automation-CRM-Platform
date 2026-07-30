from django.contrib import admin
from django.urls import include, path

from automation.views import HealthView, RootView

urlpatterns = [
    path('', RootView.as_view(), name='root'),
    path('admin/', admin.site.urls),
    path('api/health/', HealthView.as_view(), name='api-health'),
    path('api/', include('automation.urls')),
]
