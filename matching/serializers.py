from rest_framework import serializers
from .models import MatchRun, MatchCandidate
from materials.serializers import MaterialSerializer


class MatchCandidateSerializer(serializers.ModelSerializer):
    material_a_detail = MaterialSerializer(source='material_a', read_only=True)
    material_b_detail = MaterialSerializer(source='material_b', read_only=True)
    reviewed_by_name = serializers.CharField(source='reviewed_by.get_full_name', read_only=True, default=None)

    class Meta:
        model = MatchCandidate
        fields = '__all__'


class MatchCandidateListSerializer(serializers.ModelSerializer):
    material_a_code = serializers.CharField(source='material_a.material_code', read_only=True)
    material_a_desc = serializers.CharField(source='material_a.description', read_only=True)
    material_a_org = serializers.CharField(source='material_a.organization.name', read_only=True)
    material_a_org_code = serializers.CharField(source='material_a.organization.code', read_only=True)
    material_b_code = serializers.CharField(source='material_b.material_code', read_only=True)
    material_b_desc = serializers.CharField(source='material_b.description', read_only=True)
    material_b_org = serializers.CharField(source='material_b.organization.name', read_only=True)
    material_b_org_code = serializers.CharField(source='material_b.organization.code', read_only=True)

    class Meta:
        model = MatchCandidate
        fields = [
            'id', 'match_run', 'material_a', 'material_b',
            'material_a_code', 'material_a_desc', 'material_a_org', 'material_a_org_code',
            'material_b_code', 'material_b_desc', 'material_b_org', 'material_b_org_code',
            'overall_score', 'text_similarity', 'semantic_similarity',
            'attribute_similarity', 'confidence_level', 'status',
            'explanation', 'created_at',
        ]


class MatchRunSerializer(serializers.ModelSerializer):
    source_organization_name = serializers.CharField(source='source_organization.name', read_only=True, default='All')
    target_organization_name = serializers.CharField(source='target_organization.name', read_only=True, default='All')
    initiated_by_name = serializers.CharField(source='initiated_by.get_full_name', read_only=True, default=None)

    class Meta:
        model = MatchRun
        fields = '__all__'
        read_only_fields = ['initiated_by', 'created_at', 'completed_at']


class RunMatchingSerializer(serializers.Serializer):
    source_organization_id = serializers.IntegerField(required=False, allow_null=True)
    target_organization_id = serializers.IntegerField(required=False, allow_null=True)
    min_score = serializers.FloatField(required=False, default=0.40)
    text_weight = serializers.FloatField(required=False, default=0.35)
    semantic_weight = serializers.FloatField(required=False, default=0.35)
    attribute_weight = serializers.FloatField(required=False, default=0.30)
