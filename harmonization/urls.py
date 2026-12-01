from django.urls import path
from . import views

urlpatterns = [
    path('standards/', views.StandardizedMaterialListCreateView.as_view(), name='standard_list_create'),
    path('standards/<int:pk>/', views.StandardizedMaterialDetailView.as_view(), name='standard_detail'),
    path('mappings/', views.MaterialMappingListView.as_view(), name='mapping_list'),
    path('mappings/batch/', views.CreateMappingBatchView.as_view(), name='create_mapping_batch'),
    path('mappings/<int:pk>/review/', views.ReviewMappingView.as_view(), name='review_mapping'),
]
