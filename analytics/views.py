import csv
from django.http import HttpResponse
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions
from django.db.models import Count, Q

from organizations.models import Organization
from materials.models import Material, MaterialCategory, ImportHistory, AuditLog
from matching.models import MatchCandidate
from harmonization.models import StandardizedMaterial, MaterialMapping
from materials.serializers import ImportHistorySerializer, AuditLogSerializer


class DashboardSummaryView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        total_cpses = Organization.objects.count()
        total_materials = Material.objects.count()
        total_standardized = StandardizedMaterial.objects.count()

        # Potential duplicates / cross-CPSE equivalence candidates
        high_medium_matches = MatchCandidate.objects.filter(
            confidence_level__in=['high', 'medium'],
            status='pending'
        ).count()

        # Mapping status counts
        approved_mappings_count = MaterialMapping.objects.filter(status='approved').count()
        pending_mappings_count = MaterialMapping.objects.filter(status='pending').count()
        rejected_mappings_count = MaterialMapping.objects.filter(status='rejected').count()

        # Distinct materials that have been approved into a standard
        approved_mapped_material_ids = MaterialMapping.objects.filter(status='approved').values_list('material_id', flat=True).distinct()
        distinct_approved_count = approved_mapped_material_ids.count()

        harmonization_progress_pct = round(
            (distinct_approved_count / total_materials * 100), 1
        ) if total_materials > 0 else 0.0

        # Organization breakdown
        org_stats = []
        organizations = Organization.objects.annotate(
            mat_count=Count('materials')
        ).all()

        for org in organizations:
            org_mapped_count = MaterialMapping.objects.filter(
                material__organization=org,
                status='approved'
            ).values('material_id').distinct().count()

            rate = round((org_mapped_count / org.mat_count * 100), 1) if org.mat_count > 0 else 0.0
            org_stats.append({
                'id': org.id,
                'name': org.name,
                'code': org.code,
                'total_materials': org.mat_count,
                'mapped_materials': org_mapped_count,
                'harmonization_rate': rate,
            })

        # Category breakdown
        category_stats = []
        categories = MaterialCategory.objects.annotate(
            mat_count=Count('material')
        ).all()

        for cat in categories:
            std_count = StandardizedMaterial.objects.filter(category=cat).count()
            category_stats.append({
                'id': cat.id,
                'name': cat.name,
                'code': cat.code,
                'material_count': cat.mat_count,
                'standardized_count': std_count,
            })

        # Recent imports
        recent_imports = ImportHistory.objects.select_related('organization', 'imported_by').order_by('-created_at')[:5]
        recent_imports_data = ImportHistorySerializer(recent_imports, many=True).data

        # Recent activities
        recent_audit = AuditLog.objects.select_related('user').order_by('-created_at')[:8]
        recent_audit_data = AuditLogSerializer(recent_audit, many=True).data

        return Response({
            'total_cpses': total_cpses,
            'total_materials': total_materials,
            'total_standardized': total_standardized,
            'potential_duplicates': high_medium_matches,
            'pending_review_recommendations': MatchCandidate.objects.filter(status='pending').count(),
            'pending_mappings': pending_mappings_count,
            'approved_mappings': approved_mappings_count,
            'rejected_mappings': rejected_mappings_count,
            'harmonization_progress_pct': harmonization_progress_pct,
            'organization_stats': org_stats,
            'category_stats': category_stats,
            'recent_imports': recent_imports_data,
            'recent_audit': recent_audit_data,
        })


class ExportHarmonizedCatalogView(APIView):
    """Export harmonized material master data as CSV."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        response = HttpResponse(content_type='text/csv')
        response['Content-Disposition'] = 'attachment; filename="standardized_material_master.csv"'

        writer = csv.writer(response)
        writer.writerow([
            'Standard Code', 'Standard Description', 'Category', 'Unit',
            'Material Grade', 'Dimensions', 'HSN Code', 'Approved Mapped CPSE Codes', 'Version', 'Created At'
        ])

        standards = StandardizedMaterial.objects.select_related('category', 'unit_of_measurement').prefetch_related(
            'mappings__material__organization'
        ).all()

        for s in standards:
            approved_cpses = [
                f"{m.material.organization.code}:{m.material.material_code}"
                for m in s.mappings.filter(status='approved')
            ]
            writer.writerow([
                s.standard_code,
                s.standard_description,
                s.category.name if s.category else '',
                s.unit_of_measurement.abbreviation if s.unit_of_measurement else '',
                s.material_grade,
                s.dimensions,
                s.hsn_code,
                '; '.join(approved_cpses),
                s.version,
                s.created_at.strftime('%Y-%m-%d %H:%M:%S'),
            ])

        return response


class ExportMappingReportView(APIView):
    """Export all CPSE-to-Standard mappings as CSV."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        response = HttpResponse(content_type='text/csv')
        response['Content-Disposition'] = 'attachment; filename="cpse_material_mappings_report.csv"'

        writer = csv.writer(response)
        writer.writerow([
            'Mapping ID', 'CPSE Name', 'CPSE Code', 'CPSE Material Code', 'CPSE Description',
            'Standard Code', 'Standard Description', 'Status', 'Confidence Score',
            'Mapping Type', 'Approved By', 'Approved At', 'Created At'
        ])

        mappings = MaterialMapping.objects.select_related(
            'material__organization', 'standard_material', 'approved_by'
        ).all()

        for m in mappings:
            writer.writerow([
                m.id,
                m.material.organization.name,
                m.material.organization.code,
                m.material.material_code,
                m.material.description,
                m.standard_material.standard_code,
                m.standard_material.standard_description,
                m.get_status_display(),
                f"{m.confidence_score:.2f}",
                m.get_mapping_type_display(),
                m.approved_by.get_full_name() if m.approved_by else '',
                m.approved_at.strftime('%Y-%m-%d %H:%M:%S') if m.approved_at else '',
                m.created_at.strftime('%Y-%m-%d %H:%M:%S'),
            ])

        return response
