from rest_framework import serializers
from .models import Organization


class OrganizationSerializer(serializers.ModelSerializer):
    material_count = serializers.SerializerMethodField()
    user_count = serializers.SerializerMethodField()

    class Meta:
        model = Organization
        fields = '__all__'

    def get_material_count(self, obj):
        return obj.materials.count() if hasattr(obj, 'materials') else 0

    def get_user_count(self, obj):
        return obj.users.count() if hasattr(obj, 'users') else 0
