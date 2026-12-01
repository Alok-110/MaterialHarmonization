from rest_framework import serializers
from .models import StandardizedMaterial, MaterialMapping, MappingReviewHistory
from materials.serializers import MaterialSerializer


class MappingReviewHistorySerializer(serializers.ModelSerializer):
    performed_by_name = serializers.CharField(source='performed_by.get_full_name', read_only=True, default=None)

    class Meta:
        model = MappingReviewHistory
        fields = '__all__'


class MaterialMappingSerializer(serializers.ModelSerializer):
    material_detail = MaterialSerializer(source='material', read_only=True)
    standard_code = serializers.CharField(source='standard_material.standard_code', read_only=True)
    standard_desc = serializers.CharField(source='standard_material.standard_description', read_only=True)
    approved_by_name = serializers.CharField(source='approved_by.get_full_name', read_only=True, default=None)
    created_by_name = serializers.CharField(source='created_by.get_full_name', read_only=True, default=None)
    review_history = MappingReviewHistorySerializer(many=True, read_only=True)

    class Meta:
        model = MaterialMapping
        fields = '__all__'
        read_only_fields = ['created_by', 'approved_by', 'approved_at', 'created_at', 'updated_at']


class StandardizedMaterialSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True, default=None)
    uom_name = serializers.CharField(source='unit_of_measurement.abbreviation', read_only=True, default=None)
    mapped_count = serializers.SerializerMethodField()
    mappings = MaterialMappingSerializer(many=True, read_only=True)
    created_by_name = serializers.CharField(source='created_by.get_full_name', read_only=True, default=None)

    class Meta:
        model = StandardizedMaterial
        fields = '__all__'
        read_only_fields = ['created_by', 'created_at', 'updated_at']

    def get_mapped_count(self, obj):
        return obj.mappings.filter(status='approved').count()


class StandardizedMaterialListSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True, default=None)
    uom_name = serializers.CharField(source='unit_of_measurement.abbreviation', read_only=True, default=None)
    mapped_count = serializers.SerializerMethodField()
    pending_count = serializers.SerializerMethodField()

    class Meta:
        model = StandardizedMaterial
        fields = [
            'id', 'standard_code', 'standard_description', 'category', 'category_name',
            'unit_of_measurement', 'uom_name', 'material_grade', 'dimensions',
            'hsn_code', 'is_active', 'version', 'mapped_count', 'pending_count',
            'created_at', 'updated_at',
        ]

    def get_mapped_count(self, obj):
        return obj.mappings.filter(status='approved').count()

    def get_pending_count(self, obj):
        return obj.mappings.filter(status='pending').count()


class CreateMappingSerializer(serializers.Serializer):
    standard_material_id = serializers.IntegerField(required=False, allow_null=True)
    # If creating a new standard material along with the mapping:
    create_new_standard = serializers.BooleanField(default=False)
    new_standard_code = serializers.CharField(required=False, allow_blank=True)
    new_standard_description = serializers.CharField(required=False, allow_blank=True)
    new_category_id = serializers.IntegerField(required=False, allow_null=True)
    new_uom_id = serializers.IntegerField(required=False, allow_null=True)

    # Materials to map to this standard
    material_ids = serializers.ListField(child=serializers.IntegerField(), min_length=1)
    mapping_type = serializers.ChoiceField(choices=['ai_recommended', 'manual'], default='manual')
    confidence_score = serializers.FloatField(default=1.0)
    match_candidate_id = serializers.IntegerField(required=False, allow_null=True)
    notes = serializers.CharField(required=False, allow_blank=True)


class ReviewMappingSerializer(serializers.Serializer):
    action = serializers.ChoiceField(choices=['approved', 'rejected', 'correction_requested', 'reversed'])
    comments = serializers.CharField(required=False, allow_blank=True)
