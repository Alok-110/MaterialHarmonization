from django.db import models
from django.conf import settings


class StandardizedMaterial(models.Model):
    standard_code = models.CharField(max_length=100, unique=True)
    standard_description = models.TextField()
    category = models.ForeignKey(
        'materials.MaterialCategory', on_delete=models.SET_NULL,
        null=True, blank=True, related_name='standard_materials'
    )
    unit_of_measurement = models.ForeignKey(
        'materials.UnitOfMeasurement', on_delete=models.SET_NULL,
        null=True, blank=True
    )
    material_grade = models.CharField(max_length=100, blank=True)
    dimensions = models.CharField(max_length=200, blank=True)
    specifications = models.JSONField(default=dict, blank=True)
    hsn_code = models.CharField(max_length=20, blank=True)
    is_active = models.BooleanField(default=True)
    version = models.IntegerField(default=1)
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['standard_code']

    def __str__(self):
        return f"{self.standard_code} - {self.standard_description[:60]}"


class MaterialMapping(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending Approval'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
        ('correction_requested', 'Correction Requested'),
    ]
    MAPPING_TYPE_CHOICES = [
        ('ai_recommended', 'AI Recommended'),
        ('manual', 'Manual Standard'),
    ]

    standard_material = models.ForeignKey(
        StandardizedMaterial, on_delete=models.CASCADE, related_name='mappings'
    )
    material = models.ForeignKey(
        'materials.Material', on_delete=models.CASCADE, related_name='standard_mappings'
    )
    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default='pending')
    confidence_score = models.FloatField(default=1.0)
    mapping_type = models.CharField(max_length=20, choices=MAPPING_TYPE_CHOICES, default='manual')
    match_candidate = models.ForeignKey(
        'matching.MatchCandidate', on_delete=models.SET_NULL,
        null=True, blank=True, related_name='promoted_mappings'
    )
    notes = models.TextField(blank=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL,
        null=True, blank=True, related_name='created_mappings'
    )
    approved_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL,
        null=True, blank=True, related_name='approved_mappings'
    )
    approved_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ['standard_material', 'material']
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.material.material_code} -> {self.standard_material.standard_code} [{self.status}]"


class MappingReviewHistory(models.Model):
    ACTION_CHOICES = [
        ('created', 'Mapping Created'),
        ('approved', 'Mapping Approved'),
        ('rejected', 'Mapping Rejected'),
        ('reversed', 'Mapping Reversed / Unmapped'),
        ('correction_requested', 'Correction Requested'),
    ]
    mapping = models.ForeignKey(MaterialMapping, on_delete=models.CASCADE, related_name='review_history')
    action = models.CharField(max_length=30, choices=ACTION_CHOICES)
    performed_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True)
    comments = models.TextField(blank=True)
    snapshot = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.action} on Mapping #{self.mapping_id} at {self.created_at}"
