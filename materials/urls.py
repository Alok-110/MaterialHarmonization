from django.urls import path
from . import views

urlpatterns = [
    path('categories/', views.MaterialCategoryListCreateView.as_view(), name='category_list_create'),
    path('categories/<int:pk>/', views.MaterialCategoryDetailView.as_view(), name='category_detail'),
    path('units/', views.UOMListCreateView.as_view(), name='uom_list_create'),
    path('', views.MaterialListCreateView.as_view(), name='material_list_create'),
    path('<int:pk>/', views.MaterialDetailView.as_view(), name='material_detail'),
    path('upload/', views.FileUploadView.as_view(), name='file_upload'),
    path('import/', views.ImportExecuteView.as_view(), name='import_execute'),
    path('imports/', views.ImportHistoryListView.as_view(), name='import_history_list'),
    path('imports/<int:pk>/', views.ImportHistoryDetailView.as_view(), name='import_history_detail'),
    path('audit-logs/', views.AuditLogListView.as_view(), name='audit_log_list'),
]
