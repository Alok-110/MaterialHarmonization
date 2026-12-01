import axios from 'axios';
import {
  User, Organization, Material, MaterialCategory, UnitOfMeasurement,
  ImportHistory, MatchRun, MatchCandidate, StandardizedMaterial,
  MaterialMapping, AuditLog, DashboardSummary
} from '../types';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle 401 unauthorized
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refresh = localStorage.getItem('refresh_token');
      if (refresh) {
        try {
          const res = await axios.post('/api/auth/refresh/', { refresh });
          const newAccess = res.data.access;
          localStorage.setItem('access_token', newAccess);
          originalRequest.headers.Authorization = `Bearer ${newAccess}`;
          return api(originalRequest);
        } catch (refreshErr) {
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          window.location.href = '/login';
        }
      } else {
        localStorage.removeItem('access_token');
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: async (credentials: { username: string; password: string }) => {
    const res = await api.post<{ access: string; refresh: string }>('/auth/login/', credentials);
    localStorage.setItem('access_token', res.data.access);
    localStorage.setItem('refresh_token', res.data.refresh);
    return res.data;
  },
  logout: () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  },
  getProfile: async () => {
    const res = await api.get<User>('/auth/profile/');
    return res.data;
  },
  updateProfile: async (data: Partial<User>) => {
    const res = await api.patch<User>('/auth/profile/', data);
    return res.data;
  },
  getUsers: async (params?: { role?: string; organization?: number }) => {
    const res = await api.get<{ results: User[]; count: number } | User[]>('/auth/users/', { params });
    return Array.isArray(res.data) ? res.data : res.data.results;
  },
  approveUser: async (userId: number) => {
    const res = await api.post<User>(`/auth/users/${userId}/approve/`);
    return res.data;
  },
};

export const organizationsAPI = {
  list: async () => {
    const res = await api.get<{ results: Organization[] } | Organization[]>('/organizations/');
    return Array.isArray(res.data) ? res.data : res.data.results;
  },
  get: async (id: number) => {
    const res = await api.get<Organization>(`/organizations/${id}/`);
    return res.data;
  },
  create: async (data: Partial<Organization>) => {
    const res = await api.post<Organization>('/organizations/', data);
    return res.data;
  },
  update: async (id: number, data: Partial<Organization>) => {
    const res = await api.patch<Organization>(`/organizations/${id}/`, data);
    return res.data;
  },
};

export const materialsAPI = {
  list: async (params?: { organization?: number; category?: number; search?: string; page?: number }) => {
    const res = await api.get<{ results: Material[]; count: number; next?: string; previous?: string }>('/materials/', { params });
    return res.data;
  },
  get: async (id: number) => {
    const res = await api.get<Material>(`/materials/${id}/`);
    return res.data;
  },
  create: async (data: Partial<Material>) => {
    const res = await api.post<Material>('/materials/', data);
    return res.data;
  },
  update: async (id: number, data: Partial<Material>) => {
    const res = await api.patch<Material>(`/materials/${id}/`, data);
    return res.data;
  },
  delete: async (id: number) => {
    await api.delete(`/materials/${id}/`);
  },
  getCategories: async () => {
    const res = await api.get<{ results: MaterialCategory[] } | MaterialCategory[]>('/materials/categories/');
    return Array.isArray(res.data) ? res.data : res.data.results;
  },
  createCategory: async (data: Partial<MaterialCategory>) => {
    const res = await api.post<MaterialCategory>('/materials/categories/', data);
    return res.data;
  },
  getUOMs: async () => {
    const res = await api.get<UnitOfMeasurement[]>('/materials/units/');
    return res.data;
  },
  uploadPreview: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await api.post<{ columns: string[]; preview: any[]; total_rows: number; file_name: string }>(
      '/materials/upload/',
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return res.data;
  },
  executeImport: async (payload: { file: File; organization_id: number; column_mapping: Record<string, string> }) => {
    const formData = new FormData();
    formData.append('file', payload.file);
    formData.append('organization_id', payload.organization_id.toString());
    formData.append('column_mapping', JSON.stringify(payload.column_mapping));
    const res = await api.post<ImportHistory>('/materials/import/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },
  getImportHistory: async () => {
    const res = await api.get<{ results: ImportHistory[] } | ImportHistory[]>('/materials/imports/');
    return Array.isArray(res.data) ? res.data : res.data.results;
  },
  getImportDetail: async (id: number) => {
    const res = await api.get<ImportHistory>(`/materials/imports/${id}/`);
    return res.data;
  },
  getAuditLogs: async (params?: { action?: string; entity_type?: string }) => {
    const res = await api.get<{ results: AuditLog[] } | AuditLog[]>('/materials/audit-logs/', { params });
    return Array.isArray(res.data) ? res.data : res.data.results;
  },
};

export const matchingAPI = {
  run: async (config: {
    source_organization_id?: number | null;
    target_organization_id?: number | null;
    min_score?: number;
    text_weight?: number;
    semantic_weight?: number;
    attribute_weight?: number;
  }) => {
    const res = await api.post<MatchRun>('/matching/run/', config);
    return res.data;
  },
  getRuns: async () => {
    const res = await api.get<{ results: MatchRun[] } | MatchRun[]>('/matching/runs/');
    return Array.isArray(res.data) ? res.data : res.data.results;
  },
  getCandidates: async (params?: { match_run?: number; confidence_level?: string; status?: string; search?: string }) => {
    const res = await api.get<{ results: MatchCandidate[] } | MatchCandidate[]>('/matching/candidates/', { params });
    return Array.isArray(res.data) ? res.data : res.data.results;
  },
  getCandidateDetail: async (id: number) => {
    const res = await api.get<MatchCandidate>(`/matching/candidates/${id}/`);
    return res.data;
  },
  reviewCandidate: async (id: number, data: { action: 'approved' | 'rejected' | 'needs_correction'; notes?: string }) => {
    const res = await api.post<MatchCandidate>(`/matching/candidates/${id}/review/`, data);
    return res.data;
  },
};

export const harmonizationAPI = {
  getStandards: async (params?: { category?: number; search?: string }) => {
    const res = await api.get<{ results: StandardizedMaterial[] } | StandardizedMaterial[]>('/harmonization/standards/', { params });
    return Array.isArray(res.data) ? res.data : res.data.results;
  },
  getStandardDetail: async (id: number) => {
    const res = await api.get<StandardizedMaterial>(`/harmonization/standards/${id}/`);
    return res.data;
  },
  createStandard: async (data: Partial<StandardizedMaterial>) => {
    const res = await api.post<StandardizedMaterial>('/harmonization/standards/', data);
    return res.data;
  },
  updateStandard: async (id: number, data: Partial<StandardizedMaterial>) => {
    const res = await api.patch<StandardizedMaterial>(`/harmonization/standards/${id}/`, data);
    return res.data;
  },
  getMappings: async (params?: { status?: string; standard_material?: number; search?: string }) => {
    const res = await api.get<{ results: MaterialMapping[] } | MaterialMapping[]>('/harmonization/mappings/', { params });
    return Array.isArray(res.data) ? res.data : res.data.results;
  },
  createBatchMapping: async (payload: {
    standard_material_id?: number | null;
    create_new_standard?: boolean;
    new_standard_code?: string;
    new_standard_description?: string;
    new_category_id?: number | null;
    new_uom_id?: number | null;
    material_ids: number[];
    mapping_type?: 'ai_recommended' | 'manual';
    confidence_score?: number;
    match_candidate_id?: number | null;
    notes?: string;
  }) => {
    const res = await api.post<{ message: string; standard_material: StandardizedMaterial; mapping_count: number }>(
      '/harmonization/mappings/batch/',
      payload
    );
    return res.data;
  },
  reviewMapping: async (id: number, data: { action: 'approved' | 'rejected' | 'correction_requested' | 'reversed'; comments?: string }) => {
    const res = await api.post<MaterialMapping>(`/harmonization/mappings/${id}/review/`, data);
    return res.data;
  },
};

export const analyticsAPI = {
  getDashboardSummary: async () => {
    const res = await api.get<DashboardSummary>('/analytics/dashboard/');
    return res.data;
  },
  downloadCatalogCSVUrl: () => '/api/analytics/export/catalog/',
  downloadMappingsCSVUrl: () => '/api/analytics/export/mappings/',
};

export default api;
