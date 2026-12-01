from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status
from organizations.models import Organization

User = get_user_model()


class OrganizationTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.admin = User.objects.create_superuser(
            username='org_admin',
            password='Password@123',
            role='admin',
            is_approved=True,
        )
        self.viewer = User.objects.create_user(
            username='org_viewer',
            password='Password@123',
            role='viewer',
            is_approved=True,
        )
        self.org = Organization.objects.create(
            name='Test CPSE 1',
            code='TCPSE1',
        )

    def test_list_organizations(self):
        self.client.force_authenticate(user=self.viewer)
        resp = self.client.get('/api/organizations/')
        self.assertEqual(resp.status_code, status.HTTP_200_OK)

    def test_create_organization_permissions(self):
        self.client.force_authenticate(user=self.viewer)
        resp = self.client.post('/api/organizations/', {
            'name': 'Unauthorized Org',
            'code': 'UNAUTH',
        })
        self.assertEqual(resp.status_code, status.HTTP_403_FORBIDDEN)

        self.client.force_authenticate(user=self.admin)
        resp = self.client.post('/api/organizations/', {
            'name': 'Authorized Org',
            'code': 'AUTH',
        })
        self.assertEqual(resp.status_code, status.HTTP_201_CREATED)
