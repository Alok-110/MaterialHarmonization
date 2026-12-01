export type UserRole = 'admin' | 'cpse_manager' | 'reviewer' | 'viewer';

export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  organization: number | null;
  organization_name: string | null;
  phone: string;
  designation: string;
  is_approved: boolean;
  is_active: boolean;
  date_joined: string;
  created_at: string;
}

export interface Organization {
  id: number;
  name: string;
  code: string;
  description: string;
  address: string;
  contact_email: string;
  contact_phone: string;
  is_active: boolean;
  material_count?: number;
  user_count?: number;
  created_at: string;
  updated_at: string;
}

export interface MaterialCategory {
  id: number;
  name: string;
  code: string;
  parent: number | null;
  description: string;
  children?: MaterialCategory[];
}

export interface UnitOfMeasurement {
  id: number;
  name: string;
  abbreviation: string;
  category: string;
}

export interface Material {
  id: number;
  organization: number;
  organization_name: string;
  material_code: string;
  description: string;
  category: number | null;
  category_name?: string | null;
  unit_of_measurement: number | null;
  uom_name?: string | null;
  material_grade: string;
  dimensions: string;
  manufacturer: string;
  brand: string;
  specifications: Record<string, any>;
  hsn_code: string;
  is_active: boolean;
  imported_from?: number | null;
  created_by?: number | null;
  created_by_name?: string | null;
  created_at: string;
  updated_at: string;
}

export interface ImportHistory {
  id: number;
  organization: number;
  organization_name: string;
  file_name: string;
  file_path: string;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'partial';
  total_rows: number;
  successful_rows: number;
  failed_rows: number;
  duplicate_rows: number;
  error_details: Array<{ row: number; error: string; code?: string }>;
  column_mapping: Record<string, string>;
  imported_by_name?: string;
  created_at: string;
  completed_at?: string | null;
}

export interface MatchRun {
  id: number;
  name: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  source_organization: number | null;
  source_organization_name?: string;
  target_organization: number | null;
  target_organization_name?: string;
  total_comparisons: number;
  matches_found: number;
  configuration: {
    min_score?: number;
    text_weight?: number;
    semantic_weight?: number;
    attribute_weight?: number;
  };
  initiated_by_name?: string;
  created_at: string;
  completed_at?: string | null;
  error_message?: string;
}

export interface MatchCandidate {
  id: number;
  match_run: number;
  material_a: number;
  material_a_code: string;
  material_a_desc: string;
  material_a_org: string;
  material_a_org_code?: string;
  material_a_detail?: Material;
  material_b: number;
  material_b_code: string;
  material_b_desc: string;
  material_b_org: string;
  material_b_org_code?: string;
  material_b_detail?: Material;
  overall_score: number;
  text_similarity: number;
  semantic_similarity: number;
  attribute_similarity: number;
  confidence_level: 'high' | 'medium' | 'low' | 'rejected';
  status: 'pending' | 'approved' | 'rejected' | 'needs_correction';
  matching_attributes: Array<{ field: string; val_a?: any; val_b?: any; note?: string }>;
  conflicting_attributes: Array<{ field: string; val_a?: any; val_b?: any }>;
  explanation: string;
  reviewed_by?: number | null;
  reviewed_by_name?: string | null;
  reviewer_notes?: string;
  reviewed_at?: string | null;
  created_at: string;
}

export interface MappingReviewHistory {
  id: number;
  mapping: number;
  action: 'created' | 'approved' | 'rejected' | 'reversed' | 'correction_requested';
  performed_by_name?: string;
  comments: string;
  snapshot: Record<string, any>;
  created_at: string;
}

export interface MaterialMapping {
  id: number;
  standard_material: number;
  standard_code?: string;
  standard_desc?: string;
  material: number;
  material_detail?: Material;
  status: 'pending' | 'approved' | 'rejected' | 'correction_requested';
  confidence_score: number;
  mapping_type: 'ai_recommended' | 'manual';
  match_candidate?: number | null;
  notes: string;
  created_by_name?: string;
  approved_by_name?: string;
  approved_at?: string | null;
  review_history?: MappingReviewHistory[];
  created_at: string;
  updated_at: string;
}

export interface StandardizedMaterial {
  id: number;
  standard_code: string;
  standard_description: string;
  category: number | null;
  category_name?: string;
  unit_of_measurement: number | null;
  uom_name?: string;
  material_grade: string;
  dimensions: string;
  specifications: Record<string, any>;
  hsn_code: string;
  is_active: boolean;
  version: number;
  mapped_count: number;
  pending_count?: number;
  mappings?: MaterialMapping[];
  created_by_name?: string;
  created_at: string;
  updated_at: string;
}

export interface AuditLog {
  id: number;
  user: number | null;
  user_name?: string;
  action: string;
  entity_type: string;
  entity_id: number | null;
  description: string;
  old_values: Record<string, any>;
  new_values: Record<string, any>;
  ip_address?: string;
  created_at: string;
}

export interface DashboardSummary {
  total_cpses: number;
  total_materials: number;
  total_standardized: number;
  potential_duplicates: number;
  pending_review_recommendations: number;
  pending_mappings: number;
  approved_mappings: number;
  rejected_mappings: number;
  harmonization_progress_pct: number;
  organization_stats: Array<{
    id: number;
    name: string;
    code: string;
    total_materials: number;
    mapped_materials: number;
    harmonization_rate: number;
  }>;
  category_stats: Array<{
    id: number;
    name: string;
    code: string;
    material_count: number;
    standardized_count: number;
  }>;
  recent_imports: ImportHistory[];
  recent_audit: AuditLog[];
}
