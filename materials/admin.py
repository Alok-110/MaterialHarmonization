from django.contrib import admin
from .models import Material, MaterialCategory, UnitOfMeasurement, ImportHistory, AuditLog


@admin.register(MaterialCategory)
class MaterialCategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'code', 'parent']
    search_fields = ['name', 'code']


@admin.register(UnitOfMeasurement)
class UOMAdmin(admin.ModelAdmin):
    list_display = ['name', 'abbreviation', 'category']


@admin.register(Material)
class MaterialAdmin(admin.ModelAdmin):
    list_display = ['material_code', 'description', 'organization', 'category', 'created_at']
    list_filter = ['organization', 'category', 'is_active']
    search_fields = ['material_code', 'description']


@admin.register(ImportHistory)
class ImportHistoryAdmin(admin.ModelAdmin):
    list_display = ['file_name', 'organization', 'status', 'total_rows', 'successful_rows', 'created_at']
    list_filter = ['status', 'organization']


@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display = ['action', 'entity_type', 'user', 'created_at']
    list_filter = ['action', 'entity_type']
