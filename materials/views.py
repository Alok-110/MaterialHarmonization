from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.parsers import MultiPartParser, FormParser
from django.utils import timezone
import pandas as pd
import json

from .models import Material, MaterialCategory, UnitOfMeasurement, ImportHistory, AuditLog
from .serializers import (
    MaterialSerializer, MaterialCreateSerializer,
    MaterialCategorySerializer, UnitOfMeasurementSerializer,
    ImportHistorySerializer, AuditLogSerializer,
)
from accounts.permissions import IsAdminOrManager, IsAdmin


class MaterialCategoryListCreateView(generics.ListCreateAPIView):
    queryset = MaterialCategory.objects.all()
    serializer_class = MaterialCategorySerializer
    search_fields = ['name', 'code']

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsAdminOrManager()]
        return [permissions.IsAuthenticated()]


class MaterialCategoryDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = MaterialCategory.objects.all()
    serializer_class = MaterialCategorySerializer
    permission_classes = [IsAdminOrManager]


class UOMListCreateView(generics.ListCreateAPIView):
    queryset = UnitOfMeasurement.objects.all()
    serializer_class = UnitOfMeasurementSerializer
    search_fields = ['name', 'abbreviation']
    pagination_class = None

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsAdminOrManager()]
        return [permissions.IsAuthenticated()]


class MaterialListCreateView(generics.ListCreateAPIView):
    serializer_class = MaterialSerializer
    search_fields = ['material_code', 'description', 'manufacturer', 'brand']
    filterset_fields = ['organization', 'category', 'is_active']
    ordering_fields = ['material_code', 'description', 'created_at']

    def get_queryset(self):
        qs = Material.objects.select_related('organization', 'category', 'unit_of_measurement', 'created_by')
        user = self.request.user
        if user.role == 'cpse_manager' and user.organization:
            qs = qs.filter(organization=user.organization)
        return qs

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return MaterialCreateSerializer
        return MaterialSerializer

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsAdminOrManager()]
        return [permissions.IsAuthenticated()]

    def perform_create(self, serializer):
        material = serializer.save(created_by=self.request.user)
        AuditLog.objects.create(
            user=self.request.user,
            action='create',
            entity_type='Material',
            entity_id=material.id,
            description=f'Created material {material.material_code}',
            new_values={'code': material.material_code, 'description': material.description},
        )


class MaterialDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Material.objects.select_related('organization', 'category', 'unit_of_measurement', 'created_by')
    serializer_class = MaterialSerializer

    def get_serializer_class(self):
        if self.request.method in ('PUT', 'PATCH'):
            return MaterialCreateSerializer
        return MaterialSerializer

    def get_permissions(self):
        if self.request.method in ('PUT', 'PATCH', 'DELETE'):
            return [IsAdminOrManager()]
        return [permissions.IsAuthenticated()]

    def perform_update(self, serializer):
        old = self.get_object()
        old_vals = {'code': old.material_code, 'description': old.description}
        material = serializer.save()
        AuditLog.objects.create(
            user=self.request.user,
            action='update',
            entity_type='Material',
            entity_id=material.id,
            description=f'Updated material {material.material_code}',
            old_values=old_vals,
            new_values={'code': material.material_code, 'description': material.description},
        )


class FileUploadView(APIView):
    parser_classes = [MultiPartParser, FormParser]
    permission_classes = [IsAdminOrManager]

    def post(self, request):
        file = request.FILES.get('file')
        if not file:
            return Response({'error': 'No file provided.'}, status=status.HTTP_400_BAD_REQUEST)

        name = file.name.lower()
        try:
            if name.endswith('.csv'):
                df = pd.read_csv(file, nrows=200)
            elif name.endswith(('.xlsx', '.xls')):
                df = pd.read_excel(file, nrows=200)
            else:
                return Response({'error': 'Unsupported file type. Use CSV or Excel.'}, status=400)

            df = df.fillna('')
            columns = list(df.columns)
            preview = df.head(20).to_dict(orient='records')
            total_rows = len(df)

            return Response({
                'columns': columns,
                'preview': preview,
                'total_rows': total_rows,
                'file_name': file.name,
            })
        except Exception as e:
            return Response({'error': f'Failed to read file: {str(e)}'}, status=400)


class ImportExecuteView(APIView):
    parser_classes = [MultiPartParser, FormParser]
    permission_classes = [IsAdminOrManager]

    def post(self, request):
        file = request.FILES.get('file')
        organization_id = request.data.get('organization_id')
        column_mapping_raw = request.data.get('column_mapping', '{}')

        if not file or not organization_id:
            return Response({'error': 'File and organization_id are required.'}, status=400)

        try:
            column_mapping = json.loads(column_mapping_raw) if isinstance(column_mapping_raw, str) else column_mapping_raw
        except json.JSONDecodeError:
            return Response({'error': 'Invalid column mapping JSON.'}, status=400)

        from organizations.models import Organization
        try:
            org = Organization.objects.get(pk=organization_id)
        except Organization.DoesNotExist:
            return Response({'error': 'Organization not found.'}, status=404)

        name = file.name.lower()
        try:
            if name.endswith('.csv'):
                df = pd.read_csv(file)
            else:
                df = pd.read_excel(file)
            df = df.fillna('')
        except Exception as e:
            return Response({'error': f'Failed to read file: {str(e)}'}, status=400)

        import_record = ImportHistory.objects.create(
            organization=org,
            file_name=file.name,
            file_path=file,
            status='processing',
            total_rows=len(df),
            column_mapping=column_mapping,
            imported_by=request.user,
        )

        successful = 0
        failed = 0
        duplicates = 0
        errors = []

        code_col = column_mapping.get('material_code')
        desc_col = column_mapping.get('description')
        grade_col = column_mapping.get('material_grade', '')
        dim_col = column_mapping.get('dimensions', '')
        mfr_col = column_mapping.get('manufacturer', '')
        brand_col = column_mapping.get('brand', '')
        hsn_col = column_mapping.get('hsn_code', '')

        if not code_col or not desc_col:
            import_record.status = 'failed'
            import_record.error_details = [{'row': 0, 'error': 'material_code and description mappings are required'}]
            import_record.save()
            return Response({'error': 'material_code and description column mappings are required.'}, status=400)

        for idx, row in df.iterrows():
            row_num = idx + 2
            mat_code = str(row.get(code_col, '')).strip()
            description = str(row.get(desc_col, '')).strip()

            if not mat_code or not description:
                errors.append({'row': row_num, 'error': 'Missing material_code or description', 'code': mat_code})
                failed += 1
                continue

            if Material.objects.filter(organization=org, material_code=mat_code).exists():
                errors.append({'row': row_num, 'error': f'Duplicate code: {mat_code}', 'code': mat_code})
                duplicates += 1
                continue

            try:
                specs = {}
                known_cols = {code_col, desc_col, grade_col, dim_col, mfr_col, brand_col, hsn_col}
                for col_name in df.columns:
                    if col_name not in known_cols:
                        val = row.get(col_name, '')
                        if val != '':
                            specs[col_name] = str(val)

                Material.objects.create(
                    organization=org,
                    material_code=mat_code,
                    description=description,
                    material_grade=str(row.get(grade_col, '')).strip() if grade_col else '',
                    dimensions=str(row.get(dim_col, '')).strip() if dim_col else '',
                    manufacturer=str(row.get(mfr_col, '')).strip() if mfr_col else '',
                    brand=str(row.get(brand_col, '')).strip() if brand_col else '',
                    hsn_code=str(row.get(hsn_col, '')).strip() if hsn_col else '',
                    specifications=specs,
                    imported_from=import_record,
                    created_by=request.user,
                )
                successful += 1
            except Exception as e:
                errors.append({'row': row_num, 'error': str(e), 'code': mat_code})
                failed += 1

        import_record.successful_rows = successful
        import_record.failed_rows = failed
        import_record.duplicate_rows = duplicates
        import_record.error_details = errors[:200]
        import_record.status = 'completed' if failed == 0 and duplicates == 0 else 'partial' if successful > 0 else 'failed'
        import_record.completed_at = timezone.now()
        import_record.save()

        AuditLog.objects.create(
            user=request.user,
            action='import',
            entity_type='Material',
            description=f'Imported {successful} materials from {file.name} to {org.name}',
            new_values={'successful': successful, 'failed': failed, 'duplicates': duplicates},
        )

        return Response(ImportHistorySerializer(import_record).data)


class ImportHistoryListView(generics.ListAPIView):
    serializer_class = ImportHistorySerializer
    filterset_fields = ['organization', 'status']
    ordering_fields = ['created_at']

    def get_queryset(self):
        return ImportHistory.objects.select_related('organization', 'imported_by').all()


class ImportHistoryDetailView(generics.RetrieveAPIView):
    queryset = ImportHistory.objects.select_related('organization', 'imported_by').all()
    serializer_class = ImportHistorySerializer


class AuditLogListView(generics.ListAPIView):
    serializer_class = AuditLogSerializer
    permission_classes = [IsAdmin]
    filterset_fields = ['action', 'entity_type']
    ordering_fields = ['created_at']

    def get_queryset(self):
        return AuditLog.objects.select_related('user').all()
