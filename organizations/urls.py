from django.urls import path
from . import views

urlpatterns = [
    path('', views.OrganizationListCreateView.as_view(), name='org_list_create'),
    path('<int:pk>/', views.OrganizationDetailView.as_view(), name='org_detail'),
]
