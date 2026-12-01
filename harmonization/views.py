from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db import transaction
from django.utils import timezone

from .models import StandardizedMaterial, MaterialMapping, MappingReviewHistory
from .serializers import (
    StandardizedMaterialSerializer, StandardizedMaterialListSerializer,
    MaterialMappingSerializer, CreateMappingSerializer, ReviewMappingSerializer,
    MappingReviewHistorySerializer,
)
from materials.models import Material, AuditLog
from accounts.permissions import IsAdminOrManager, IsAdminOrReviewer


class StandardizedMaterialListCreateView(generics.ListCreateAPIView):
    queryset = StandardizedMaterial.objects.select_related('category', 'unit_of_measurement', 'created_by').all()
    search_fields = ['standard_code', 'standard_description', 'material_grade', 'dimensions']
    filterset_fields = ['category', 'is_active']
    ordering_fields = ['standard_code', 'created_at']

    def get_serializer_class(self):
        if self.request.method == 'GET':
            return StandardizedMaterialListSerializer
        return StandardizedMaterialSerializer

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsAdminOrManager()]
        return [permissions.IsAuthenticated()]

    def perform_create(self, serializer):
        obj = serializer.save(created_by=self.request.user)
        AuditLog.objects.create(
            user=self.request.user,
            action='create',
            entity_type='StandardizedMaterial',
            entity_id=obj.id,
            description=f'Created Standard Material {obj.standard_code}',
            new_values={'standard_code': obj.standard_code, 'description': obj.standard_description}
        )


class StandardizedMaterialDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = StandardizedMaterial.objects.select_related('category', 'unit_of_measurement', 'created_by').all()
    serializer_class = StandardizedMaterialSerializer

    def get_permissions(self):
        if self.request.method in ('PUT', 'PATCH', 'DELETE'):
            return [IsAdminOrManager()]
        return [permissions.IsAuthenticated()]

    def perform_update(self, serializer):
        instance = serializer.save(version=serializer.instance.version + 1)
        AuditLog.objects.create(
            user=self.request.user,
            action='update',
            entity_type='StandardizedMaterial',
            entity_id=instance.id,
            description=f'Updated Standard Material {instance.standard_code} (v{instance.version})',
        )


class MaterialMappingListView(generics.ListAPIView):
    serializer_class = MaterialMappingSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ['status', 'mapping_type', 'standard_material']
    search_fields = [
        'material__material_code', 'material__description',
        'standard_material__standard_code', 'standard_material__standard_description',
    ]
    ordering_fields = ['confidence_score', 'created_at']

    def get_queryset(self):
        return MaterialMapping.objects.select_related(
            'standard_material', 'material__organization', 'material__category',
            'material__unit_of_measurement', 'created_by', 'approved_by'
        ).all()


class CreateMappingBatchView(APIView):
    """Create mappings between materials and a standard material with transaction."""
    permission_classes = [IsAdminOrManager]

    @transaction.atomic
    def post(self, request):
        serializer = CreateMappingSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        standard_material = None
        if data.get('create_new_standard'):
            std_code = data.get('new_standard_code')
            if not std_code:
                count = StandardizedMaterial.objects.count() + 1
                std_code = f"STD-MAT-{count:05d}"

            std_desc = data.get('new_standard_description')
            if not std_desc:
                # Derive from first material
                first_mat = Material.objects.filter(id__in=data['material_ids']).first()
                std_desc = first_mat.description if first_mat else 'Standardized Material'

            standard_material = StandardizedMaterial.objects.create(
                standard_code=std_code,
                standard_description=std_desc,
                category_id=data.get('new_category_id'),
                unit_of_measurement_id=data.get('new_uom_id'),
                created_by=request.user,
            )
            AuditLog.objects.create(
                user=request.user,
                action='create',
                entity_type='StandardizedMaterial',
                entity_id=standard_material.id,
                description=f'Generated new standard material {standard_material.standard_code}',
            )
        else:
            std_id = data.get('standard_material_id')
            if not std_id:
                return Response({'error': 'Either provide standard_material_id or set create_new_standard=True'}, status=400)
            try:
                standard_material = StandardizedMaterial.objects.get(pk=std_id)
            except StandardizedMaterial.DoesNotExist:
                return Response({'error': 'Standard material not found.'}, status=404)

        created_mappings = []
        for mat_id in data['material_ids']:
            try:
                mat = Material.objects.get(pk=mat_id)
            except Material.DoesNotExist:
                continue

            # Check if mapping already exists
            mapping, created = MaterialMapping.objects.get_or_create(
                standard_material=standard_material,
                material=mat,
                defaults={
                    'status': 'pending',
                    'confidence_score': data.get('confidence_score', 1.0),
                    'mapping_type': data.get('mapping_type', 'manual'),
                    'match_candidate_id': data.get('match_candidate_id'),
                    'notes': data.get('notes', ''),
                    'created_by': request.user,
                }
            )

            MappingReviewHistory.objects.create(
                mapping=mapping,
                action='created',
                performed_by=request.user,
                comments=f'Mapping registered to {standard_material.standard_code}',
                snapshot={'status': mapping.status, 'standard_code': standard_material.standard_code}
            )
            created_mappings.append(mapping)

        AuditLog.objects.create(
            user=request.user,
            action='map',
            entity_type='MaterialMapping',
            description=f'Created {len(created_mappings)} mappings for {standard_material.standard_code}',
        )

        return Response({
            'message': f'Successfully mapped {len(created_mappings)} materials.',
            'standard_material': StandardizedMaterialSerializer(standard_material).data,
            'mapping_count': len(created_mappings),
        }, status=status.HTTP_201_CREATED)


class ReviewMappingView(APIView):
    """Approve, reject, or reverse a material mapping with an audit trail."""
    permission_classes = [IsAdminOrReviewer]

    @transaction.atomic
    def post(self, request, pk):
        serializer = ReviewMappingSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        try:
            mapping = MaterialMapping.objects.select_for_update().select_related('standard_material', 'material').get(pk=pk)
        except MaterialMapping.DoesNotExist:
            return Response({'error': 'Mapping not found.'}, status=404)

        action = data['action']
        comments = data.get('comments', '')
        old_status = mapping.status

        if action == 'reversed':
            # Unmap / reverse
            history_action = 'reversed'
            mapping.status = 'rejected'
            mapping.notes = f"Reversed by {request.user.get_full_name() or request.user.username}: {comments}"
            mapping.save()

            AuditLog.objects.create(
                user=request.user,
                action='unmap',
                entity_type='MaterialMapping',
                entity_id=mapping.id,
                description=f'Reversed mapping of {mapping.material.material_code} from {mapping.standard_material.standard_code}',
                old_values={'status': old_status},
                new_values={'status': 'rejected', 'comments': comments}
            )
        else:
            mapping.status = action
            if action == 'approved':
                mapping.approved_by = request.user
                mapping.approved_at = timezone.now()
            mapping.notes = comments or mapping.notes
            mapping.save()
            history_action = action

            AuditLog.objects.create(
                user=request.user,
                action='approve' if action == 'approved' else 'reject',
                entity_type='MaterialMapping',
                entity_id=mapping.id,
                description=f'Mapping #{mapping.id} {action} by {request.user.get_full_name() or request.user.username}',
                old_values={'status': old_status},
                new_values={'status': action, 'comments': comments}
            )

        MappingReviewHistory.objects.create(
            mapping=mapping,
            action=history_action,
            performed_by=request.user,
            comments=comments,
            snapshot={'status': mapping.status, 'standard_code': mapping.standard_material.standard_code}
        )

        return Response(MaterialMappingSerializer(mapping).data)
