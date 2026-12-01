import React, { useEffect, useState } from 'react';
import {
  Layers, Plus, Search, Filter, Eye, RefreshCw, X, Check, Building2, Tag, Ruler
} from 'lucide-react';
import { materialsAPI, organizationsAPI } from '../services/api';
import { Material, Organization, MaterialCategory, UnitOfMeasurement } from '../types';
import { Modal } from '../components/common/Modal';
import { EmptyState } from '../components/common/EmptyState';
import { useAuth } from '../context/AuthContext';

export const MaterialMasterPage: React.FC = () => {
  const { isManager } = useAuth();
  const [materials, setMaterials] = useState<Material[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedOrg, setSelectedOrg] = useState<number | ''>('');
  const [selectedCat, setSelectedCat] = useState<number | ''>('');

  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [categories, setCategories] = useState<MaterialCategory[]>([]);
  const [uoms, setUOMs] = useState<UnitOfMeasurement[]>([]);

  // Modals
  const [viewMaterial, setViewMaterial] = useState<Material | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({
    organization: '',
    material_code: '',
    description: '',
    category: '',
    unit_of_measurement: '',
    material_grade: '',
    dimensions: '',
    manufacturer: '',
    brand: '',
    hsn_code: '',
    specs_key: '',
    specs_val: '',
  });
  const [specList, setSpecList] = useState<Array<{ key: string; value: string }>>([]);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await materialsAPI.list({
        page,
        search: search || undefined,
        organization: selectedOrg || undefined,
        category: selectedCat || undefined,
      });
      setMaterials(res.results);
      setTotalCount(res.count);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMetadata = async () => {
    try {
      const [orgs, cats, uomList] = await Promise.all([
        organizationsAPI.list(),
        materialsAPI.getCategories(),
        materialsAPI.getUOMs(),
      ]);
      setOrganizations(orgs);
      setCategories(cats);
      setUOMs(uomList);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchMetadata();
  }, []);

  useEffect(() => {
    fetchData();
  }, [page, selectedOrg, selectedCat]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchData();
  };

  const handleAddSpec = () => {
    if (formData.specs_key.trim() && formData.specs_val.trim()) {
      setSpecList([...specList, { key: formData.specs_key.trim(), value: formData.specs_val.trim() }]);
      setFormData({ ...formData, specs_key: '', specs_val: '' });
    }
  };

  const handleRemoveSpec = (idx: number) => {
    setSpecList(specList.filter((_, i) => i !== idx));
  };

  const handleCreateMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);

    const specsObj: Record<string, string> = {};
    specList.forEach((s) => {
      specsObj[s.key] = s.value;
    });

    try {
      await materialsAPI.create({
        organization: Number(formData.organization),
        material_code: formData.material_code.trim(),
        description: formData.description.trim(),
        category: formData.category ? Number(formData.category) : null,
        unit_of_measurement: formData.unit_of_measurement ? Number(formData.unit_of_measurement) : null,
        material_grade: formData.material_grade.trim(),
        dimensions: formData.dimensions.trim(),
        manufacturer: formData.manufacturer.trim(),
        brand: formData.brand.trim(),
        hsn_code: formData.hsn_code.trim(),
        specifications: specsObj,
      });
      setShowAddModal(false);
      setFormData({
        organization: '',
        material_code: '',
        description: '',
        category: '',
        unit_of_measurement: '',
        material_grade: '',
        dimensions: '',
        manufacturer: '',
        brand: '',
        hsn_code: '',
        specs_key: '',
        specs_val: '',
      });
      setSpecList([]);
      fetchData();
    } catch (err: any) {
      const msg = err.response?.data
        ? Object.entries(err.response.data)
            .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`)
            .join(' | ')
        : 'Failed to create material record.';
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">CPSE Material Master Catalog</h2>
          <p className="text-xs text-slate-500">
            Total active materials across all public sector enterprises ({totalCount} items)
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => fetchData()}
            className="p-2 border border-slate-300 rounded-lg hover:bg-slate-100 text-slate-600 transition-colors"
            title="Refresh Catalog"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          {isManager && (
            <button
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Material Record</span>
            </button>
          )}
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 flex-1 min-w-[240px]">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by code, description, manufacturer, grade..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 text-slate-900 text-xs"
            />
          </div>
          <button
            type="submit"
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg font-medium transition-colors"
          >
            Search
          </button>
        </form>

        <div className="flex items-center gap-2">
          {/* Org Filter */}
          <select
            value={selectedOrg}
            onChange={(e) => {
              setSelectedOrg(e.target.value ? Number(e.target.value) : '');
              setPage(1);
            }}
            className="px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-700 focus:outline-none focus:border-blue-600 text-xs font-medium"
          >
            <option value="">All CPSE Enterprises</option>
            {organizations.map((org) => (
              <option key={org.id} value={org.id}>
                {org.code} - {org.name}
              </option>
            ))}
          </select>

          {/* Category Filter */}
          <select
            value={selectedCat}
            onChange={(e) => {
              setSelectedCat(e.target.value ? Number(e.target.value) : '');
              setPage(1);
            }}
            className="px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-700 focus:outline-none focus:border-blue-600 text-xs font-medium"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Materials Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-slate-500 flex flex-col items-center gap-2">
            <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <span>Loading CPSE material master records...</span>
          </div>
        ) : materials.length === 0 ? (
          <div className="p-8">
            <EmptyState
              title="No Materials Match Query"
              description="Try adjusting your CPSE or category filters or add a new material manifest."
              actionText={isManager ? "Add First Record" : undefined}
              onAction={isManager ? () => setShowAddModal(true) : undefined}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
                  <th className="py-3 px-4">CPSE / Org</th>
                  <th className="py-3 px-4">Material Code</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Grade / Standard</th>
                  <th className="py-3 px-4">Dimensions</th>
                  <th className="py-3 px-4">Unit</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {materials.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 font-bold text-slate-800">
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200 font-mono text-[11px]">
                        {m.organization_name}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-slate-900">{m.material_code}</td>
                    <td className="py-3 px-4 text-slate-700 max-w-xs truncate" title={m.description}>
                      {m.description}
                    </td>
                    <td className="py-3 px-4 text-slate-600">{m.category_name || '—'}</td>
                    <td className="py-3 px-4 text-slate-600 font-medium">{m.material_grade || '—'}</td>
                    <td className="py-3 px-4 text-slate-600">{m.dimensions || '—'}</td>
                    <td className="py-3 px-4 text-slate-600 font-mono">{m.uom_name || '—'}</td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setViewMaterial(m)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded font-medium transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Inspect</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <div>
            Showing {(page - 1) * 25 + 1} to {Math.min(page * 25, totalCount)} of {totalCount} items
          </div>
          <div className="flex items-center gap-1">
            <button
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              className="px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Previous
            </button>
            <span className="px-2 font-mono font-medium text-slate-800">Page {page}</span>
            <button
              disabled={page * 25 >= totalCount}
              onClick={() => setPage(page + 1)}
              className="px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* View Material Details Modal */}
      {viewMaterial && (
        <Modal
          isOpen={!!viewMaterial}
          onClose={() => setViewMaterial(null)}
          title={`Material Specifications: ${viewMaterial.material_code}`}
          subtitle={`${viewMaterial.organization_name} Original Catalog Manifest`}
          maxWidth="2xl"
        >
          <div className="space-y-4 text-xs">
            <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                Full Description
              </div>
              <p className="text-sm font-semibold text-slate-900 leading-snug">
                {viewMaterial.description}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="p-3 bg-white rounded-lg border border-slate-200">
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Enterprise</span>
                <div className="font-bold text-slate-800 mt-0.5">{viewMaterial.organization_name}</div>
              </div>
              <div className="p-3 bg-white rounded-lg border border-slate-200">
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Category</span>
                <div className="font-semibold text-slate-800 mt-0.5">{viewMaterial.category_name || 'N/A'}</div>
              </div>
              <div className="p-3 bg-white rounded-lg border border-slate-200">
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Unit of Measurement</span>
                <div className="font-semibold text-slate-800 mt-0.5">{viewMaterial.uom_name || 'NOS'}</div>
              </div>
              <div className="p-3 bg-white rounded-lg border border-slate-200">
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Material Grade</span>
                <div className="font-semibold text-slate-800 mt-0.5">{viewMaterial.material_grade || 'None Specified'}</div>
              </div>
              <div className="p-3 bg-white rounded-lg border border-slate-200">
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Dimensions</span>
                <div className="font-semibold text-slate-800 mt-0.5">{viewMaterial.dimensions || 'None Specified'}</div>
              </div>
              <div className="p-3 bg-white rounded-lg border border-slate-200">
                <span className="text-[10px] text-slate-400 uppercase font-semibold">HSN Code</span>
                <div className="font-semibold text-slate-800 mt-0.5">{viewMaterial.hsn_code || 'None'}</div>
              </div>
            </div>

            {/* Structured Specifications (Category-Specific JSON) */}
            <div className="border border-slate-200 rounded-lg p-4">
              <div className="text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center justify-between">
                <span>Structured Technical Specifications</span>
                <span className="text-slate-400 font-normal">JSON Attributes</span>
              </div>
              {viewMaterial.specifications && Object.keys(viewMaterial.specifications).length > 0 ? (
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(viewMaterial.specifications).map(([k, v]) => (
                    <div key={k} className="p-2 bg-slate-50 rounded border border-slate-100 flex justify-between">
                      <span className="font-medium text-slate-600 capitalize">{k.replace('_', ' ')}:</span>
                      <span className="font-semibold text-slate-900">{String(v)}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-400 italic">No structured category-specific specifications defined.</p>
              )}
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setViewMaterial(null)}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold rounded-lg text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Add Material Modal */}
      {showAddModal && (
        <Modal
          isOpen={showAddModal}
          onClose={() => setShowAddModal(false)}
          title="Add New CPSE Material Record"
          subtitle="Register an individual material into organization master"
          maxWidth="2xl"
        >
          <form onSubmit={handleCreateMaterial} className="space-y-4 text-xs">
            {formError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 font-medium">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  CPSE Organization <span className="text-rose-500">*</span>
                </label>
                <select
                  required
                  value={formData.organization}
                  onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                >
                  <option value="">Select Enterprise</option>
                  {organizations.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.name} ({o.code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Original Material Code <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. MAT-101 or 50021"
                  value={formData.material_code}
                  onChange={(e) => setFormData({ ...formData, material_code: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Material Description <span className="text-rose-500">*</span>
              </label>
              <textarea
                required
                rows={2}
                placeholder="e.g. Stainless Steel Hex Bolt M10 x 50mm"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                >
                  <option value="">Select Category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Unit of Measure</label>
                <select
                  value={formData.unit_of_measurement}
                  onChange={(e) => setFormData({ ...formData, unit_of_measurement: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                >
                  <option value="">Select Unit</option>
                  {uoms.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.abbreviation})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Grade / Standard</label>
                <input
                  type="text"
                  placeholder="e.g. 304, IS 2062"
                  value={formData.material_grade}
                  onChange={(e) => setFormData({ ...formData, material_grade: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Dimensions</label>
                <input
                  type="text"
                  placeholder="e.g. M10 x 50mm"
                  value={formData.dimensions}
                  onChange={(e) => setFormData({ ...formData, dimensions: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>

            {/* Custom Specs */}
            <div className="border border-slate-200 rounded-lg p-3 bg-slate-50/50">
              <label className="block font-semibold text-slate-700 mb-1.5">
                Technical Attributes / Category-Specific Specs
              </label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  placeholder="Attribute name (e.g. thread_pitch)"
                  value={formData.specs_key}
                  onChange={(e) => setFormData({ ...formData, specs_key: e.target.value })}
                  className="w-1/2 px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                />
                <input
                  type="text"
                  placeholder="Value (e.g. 1.5mm)"
                  value={formData.specs_val}
                  onChange={(e) => setFormData({ ...formData, specs_val: e.target.value })}
                  className="w-1/2 px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                />
                <button
                  type="button"
                  onClick={handleAddSpec}
                  className="px-3 py-1.5 bg-slate-800 text-white rounded-lg font-medium"
                >
                  Add
                </button>
              </div>

              {specList.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {specList.map((s, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 px-2 py-1 bg-white border border-slate-200 rounded text-xs"
                    >
                      <strong>{s.key}:</strong> {s.value}
                      <X
                        className="w-3 h-3 text-slate-400 hover:text-rose-500 cursor-pointer ml-1"
                        onClick={() => handleRemoveSpec(idx)}
                      />
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-100 font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold shadow-xs disabled:opacity-60"
              >
                {submitting ? 'Registering...' : 'Save Material Record'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
