from django.urls import path
from . import views

urlpatterns = [
    path('dashboard/', views.DashboardSummaryView.as_view(), name='dashboard_summary'),
    path('export/catalog/', views.ExportHarmonizedCatalogView.as_view(), name='export_catalog'),
    path('export/mappings/', views.ExportMappingReportView.as_view(), name='export_mappings'),
]
