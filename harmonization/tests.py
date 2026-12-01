from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status
from organizations.models import Organization
from materials.models import Material, MaterialCategory, UnitOfMeasurement
from harmonization.models import StandardizedMaterial, MaterialMapping

User = get_user_model()


class HarmonizationWorkflowTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.org = Organization.objects.create(name='BHEL', code='BHEL')
        self.admin = User.objects.create_superuser(
            username='harm_admin',
            password='Password@123',
            role='admin',
            is_approved=True,
        )
        self.reviewer = User.objects.create_user(
            username='harm_reviewer',
            password='Password@123',
            role='reviewer',
            is_approved=True,
        )
        self.cat = MaterialCategory.objects.create(name='Fasteners', code='FST')
        self.uom = UnitOfMeasurement.objects.create(name='Numbers', abbreviation='NOS')
        self.material = Material.objects.create(
            organization=self.org,
            material_code='M-999',
            description='Test Material Description',
            category=self.cat,
            unit_of_measurement=self.uom,
        )
        self.standard = StandardizedMaterial.objects.create(
            standard_code='STD-FST-999',
            standard_description='Standard Fastener Spec',
            category=self.cat,
            unit_of_measurement=self.uom,
        )

    def test_batch_mapping_and_review_workflow(self):
        self.client.force_authenticate(user=self.admin)

        # 1. Create mapping
        create_resp = self.client.post('/api/harmonization/mappings/batch/', {
            'standard_material_id': self.standard.id,
            'material_ids': [self.material.id],
            'mapping_type': 'manual',
            'confidence_score': 0.95,
        })
        self.assertEqual(create_resp.status_code, status.HTTP_201_CREATED)

        mapping = MaterialMapping.objects.get(material=self.material, standard_material=self.standard)
        self.assertEqual(mapping.status, 'pending')

        # 2. Reviewer approves mapping
        self.client.force_authenticate(user=self.reviewer)
        review_resp = self.client.post(f'/api/harmonization/mappings/{mapping.id}/review/', {
            'action': 'approved',
            'comments': 'Verified grade and dimensional standards match specification.',
        })
        self.assertEqual(review_resp.status_code, status.HTTP_200_OK)

        mapping.refresh_from_db()
        self.assertEqual(mapping.status, 'approved')
        self.assertEqual(mapping.approved_by, self.reviewer)
        self.assertEqual(mapping.review_history.count(), 2)  # created + approved

        # 3. Reverse mapping with audit trail
        reverse_resp = self.client.post(f'/api/harmonization/mappings/{mapping.id}/review/', {
            'action': 'reversed',
            'comments': 'Reverting mapping due to specification variance.',
        })
        self.assertEqual(reverse_resp.status_code, status.HTTP_200_OK)
        mapping.refresh_from_db()
        self.assertEqual(mapping.status, 'rejected')
