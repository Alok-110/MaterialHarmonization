from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status

User = get_user_model()


class AccountsAuthTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.admin = User.objects.create_superuser(
            username='admin_test',
            email='admin@test.com',
            password='Password@123',
            role='admin',
            is_approved=True,
        )
        self.reviewer = User.objects.create_user(
            username='reviewer_test',
            email='reviewer@test.com',
            password='Password@123',
            role='reviewer',
            is_approved=True,
        )

    def test_jwt_login(self):
        resp = self.client.post('/api/auth/login/', {
            'username': 'admin_test',
            'password': 'Password@123',
        })
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        self.assertIn('access', resp.data)
        self.assertIn('refresh', resp.data)

    def test_invalid_login(self):
        resp = self.client.post('/api/auth/login/', {
            'username': 'admin_test',
            'password': 'WrongPassword',
        })
        self.assertEqual(resp.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_user_profile_authenticated(self):
        self.client.force_authenticate(user=self.admin)
        resp = self.client.get('/api/auth/profile/')
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        self.assertEqual(resp.data['username'], 'admin_test')
        self.assertEqual(resp.data['role'], 'admin')

    def test_user_list_admin_only(self):
        self.client.force_authenticate(user=self.reviewer)
        resp = self.client.get('/api/auth/users/')
        self.assertEqual(resp.status_code, status.HTTP_403_FORBIDDEN)

        self.client.force_authenticate(user=self.admin)
        resp = self.client.get('/api/auth/users/')
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
