from django.contrib import admin
from .models import StandardizedMaterial, MaterialMapping, MappingReviewHistory


@admin.register(StandardizedMaterial)
class StandardizedMaterialAdmin(admin.ModelAdmin):
    list_display = ['standard_code', 'standard_description', 'category', 'unit_of_measurement', 'is_active', 'created_at']
    search_fields = ['standard_code', 'standard_description']
    list_filter = ['category', 'is_active']


@admin.register(MaterialMapping)
class MaterialMappingAdmin(admin.ModelAdmin):
    list_display = ['material', 'standard_material', 'status', 'confidence_score', 'mapping_type', 'created_at']
    list_filter = ['status', 'mapping_type']
    search_fields = ['material__material_code', 'standard_material__standard_code']


@admin.register(MappingReviewHistory)
class MappingReviewHistoryAdmin(admin.ModelAdmin):
    list_display = ['mapping', 'action', 'performed_by', 'created_at']
    list_filter = ['action']
