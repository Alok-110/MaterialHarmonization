from rest_framework import serializers
from .models import Material, MaterialCategory, UnitOfMeasurement, ImportHistory, AuditLog


class MaterialCategorySerializer(serializers.ModelSerializer):
    children = serializers.SerializerMethodField()

    class Meta:
        model = MaterialCategory
        fields = '__all__'

    def get_children(self, obj):
        return MaterialCategorySerializer(obj.children.all(), many=True).data


class UnitOfMeasurementSerializer(serializers.ModelSerializer):
    class Meta:
        model = UnitOfMeasurement
        fields = '__all__'


class MaterialSerializer(serializers.ModelSerializer):
    organization_name = serializers.CharField(source='organization.name', read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True, default=None)
    uom_name = serializers.CharField(source='unit_of_measurement.abbreviation', read_only=True, default=None)
    created_by_name = serializers.CharField(source='created_by.get_full_name', read_only=True, default=None)

    class Meta:
        model = Material
        fields = '__all__'
        read_only_fields = ['created_by', 'created_at', 'updated_at']


class MaterialCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Material
        fields = [
            'organization', 'material_code', 'description', 'category',
            'unit_of_measurement', 'material_grade', 'dimensions',
            'manufacturer', 'brand', 'specifications', 'hsn_code',
        ]

    def validate(self, attrs):
        org = attrs.get('organization')
        code = attrs.get('material_code')
        instance = self.instance
        qs = Material.objects.filter(organization=org, material_code=code)
        if instance:
            qs = qs.exclude(pk=instance.pk)
        if qs.exists():
            raise serializers.ValidationError({
                'material_code': f'Material code {code} already exists in this organization.'
            })
        return attrs


class ImportHistorySerializer(serializers.ModelSerializer):
    organization_name = serializers.CharField(source='organization.name', read_only=True)
    imported_by_name = serializers.CharField(source='imported_by.get_full_name', read_only=True, default=None)

    class Meta:
        model = ImportHistory
        fields = '__all__'
        read_only_fields = ['imported_by', 'created_at', 'completed_at']


class AuditLogSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.get_full_name', read_only=True, default=None)

    class Meta:
        model = AuditLog
        fields = '__all__'
