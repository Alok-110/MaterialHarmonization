from django.contrib import admin
from .models import MatchRun, MatchCandidate


@admin.register(MatchRun)
class MatchRunAdmin(admin.ModelAdmin):
    list_display = ['id', 'name', 'status', 'total_comparisons', 'matches_found', 'created_at']
    list_filter = ['status', 'created_at']


@admin.register(MatchCandidate)
class MatchCandidateAdmin(admin.ModelAdmin):
    list_display = ['id', 'material_a', 'material_b', 'overall_score', 'confidence_level', 'status', 'created_at']
    list_filter = ['confidence_level', 'status', 'match_run']
    search_fields = ['material_a__material_code', 'material_b__material_code']
