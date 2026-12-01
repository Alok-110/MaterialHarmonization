from django.urls import path
from . import views

urlpatterns = [
    path('run/', views.RunMatchingView.as_view(), name='run_matching'),
    path('runs/', views.MatchRunListView.as_view(), name='match_run_list'),
    path('runs/<int:pk>/', views.MatchRunDetailView.as_view(), name='match_run_detail'),
    path('candidates/', views.MatchCandidateListView.as_view(), name='match_candidate_list'),
    path('candidates/<int:pk>/', views.MatchCandidateDetailView.as_view(), name='match_candidate_detail'),
    path('candidates/<int:pk>/review/', views.ReviewMatchCandidateView.as_view(), name='review_match_candidate'),
]
