from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status
from organizations.models import Organization
from materials.models import Material, MaterialCategory, UnitOfMeasurement

User = get_user_model()


class MaterialManagementTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.org = Organization.objects.create(name='BHEL', code='BHEL')
        self.admin = User.objects.create_superuser(
            username='mat_admin',
            password='Password@123',
            role='admin',
            is_approved=True,
        )
        self.cat = MaterialCategory.objects.create(name='Fasteners', code='FST')
        self.uom = UnitOfMeasurement.objects.create(name='Numbers', abbreviation='NOS')

    def test_create_material(self):
        self.client.force_authenticate(user=self.admin)
        resp = self.client.post('/api/materials/', {
            'organization': self.org.id,
            'material_code': 'BOLT-TEST-01',
            'description': 'Stainless Steel M10 Hex Bolt',
            'category': self.cat.id,
            'unit_of_measurement': self.uom.id,
            'material_grade': '304',
            'dimensions': 'M10 x 50mm',
        })
        self.assertEqual(resp.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Material.objects.count(), 1)

    def test_duplicate_code_in_same_org_rejected(self):
        Material.objects.create(
            organization=self.org,
            material_code='BOLT-DUP-01',
            description='Original Bolt',
        )
        self.client.force_authenticate(user=self.admin)
        resp = self.client.post('/api/materials/', {
            'organization': self.org.id,
            'material_code': 'BOLT-DUP-01',
            'description': 'Duplicate Bolt',
        })
        self.assertEqual(resp.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertTrue('material_code' in resp.data or 'non_field_errors' in resp.data)
