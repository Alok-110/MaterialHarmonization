from django.db import models
from django.conf import settings


class MatchRun(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('running', 'Running'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
    ]
    name = models.CharField(max_length=200, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    source_organization = models.ForeignKey(
        'organizations.Organization', on_delete=models.CASCADE,
        related_name='source_match_runs', null=True, blank=True
    )
    target_organization = models.ForeignKey(
        'organizations.Organization', on_delete=models.CASCADE,
        related_name='target_match_runs', null=True, blank=True
    )
    total_comparisons = models.IntegerField(default=0)
    matches_found = models.IntegerField(default=0)
    configuration = models.JSONField(default=dict, blank=True)
    initiated_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    error_message = models.TextField(blank=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"MatchRun #{self.id} - {self.status}"


class MatchCandidate(models.Model):
    CONFIDENCE_CHOICES = [
        ('high', 'High Confidence'),
        ('medium', 'Medium Confidence'),
        ('low', 'Low Confidence'),
        ('rejected', 'Incompatible / Rejected'),
    ]
    STATUS_CHOICES = [
        ('pending', 'Pending Review'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
        ('needs_correction', 'Needs Correction'),
    ]
    match_run = models.ForeignKey(MatchRun, on_delete=models.CASCADE, related_name='candidates')
    material_a = models.ForeignKey('materials.Material', on_delete=models.CASCADE, related_name='match_as_a')
    material_b = models.ForeignKey('materials.Material', on_delete=models.CASCADE, related_name='match_as_b')
    overall_score = models.FloatField()
    text_similarity = models.FloatField(default=0)
    semantic_similarity = models.FloatField(default=0)
    attribute_similarity = models.FloatField(default=0)
    confidence_level = models.CharField(max_length=20, choices=CONFIDENCE_CHOICES)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    matching_attributes = models.JSONField(default=list, blank=True)
    conflicting_attributes = models.JSONField(default=list, blank=True)
    explanation = models.TextField(blank=True)
    reviewed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL,
        null=True, blank=True, related_name='reviewed_matches'
    )
    reviewer_notes = models.TextField(blank=True)
    reviewed_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-overall_score']
        unique_together = ['match_run', 'material_a', 'material_b']

    def __str__(self):
        return f"{self.material_a.material_code} <-> {self.material_b.material_code} ({self.overall_score:.2f})"
