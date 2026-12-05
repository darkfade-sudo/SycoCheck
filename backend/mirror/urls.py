from django.urls import path
from . import views

urlpatterns = [
    path('checks/', views.checks_list_create, name='checks_list_create'),
    path('checks/<int:pk>/', views.check_detail, name='check_detail'),
    path('checks/<int:pk>/probes/', views.check_probes, name='check_probes'),
    path('checks/<int:pk>/probe/', views.check_probe_submit, name='check_probe_submit'),
    path('stats/', views.stats_view, name='stats_view'),
]
