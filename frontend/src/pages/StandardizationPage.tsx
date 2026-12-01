import React, { useState, useEffect } from 'react';
import {
  GitMerge, Plus, Search, Filter, Eye, Download, Undo2, CheckCircle2,
  XCircle, Layers, Building2, Clock, ShieldCheck, ChevronDown, ChevronRight
} from 'lucide-react';
import { harmonizationAPI, materialsAPI, analyticsAPI } from '../services/api';
import { StandardizedMaterial, MaterialMapping, MaterialCategory, Material } from '../types';
import { Modal } from '../components/common/Modal';
import { EmptyState } from '../components/common/EmptyState';
import { StatusBadge } from '../components/common/Badge';
import { useAuth } from '../context/AuthContext';

export const StandardizationPage: React.FC = () => {
  const { canApprove, isManager } = useAuth();
  const [standards, setStandards] = useState<StandardizedMaterial[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categories, setCategories] = useState<MaterialCategory[]>([]);
  const [selectedCat, setSelectedCat] = useState<number | ''>('');

  // Selected Standard & Mappings Detail Modal
  const [activeStandard, setActiveStandard] = useState<StandardizedMaterial | null>(null);
  const [loadingStandard, setLoadingStandard] = useState(false);

  // Unmap / Reverse Mapping Modal
  const [unmapMappingId, setUnmapMappingId] = useState<number | null>(null);
  const [reverseReason, setReverseReason] = useState('');
  const [reversing, setReversing] = useState(false);

  // Create Standard Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createForm, setCreateForm] = useState({
    standard_code: '',
    standard_description: '',
    category: '',
    material_grade: '',
    dimensions: '',
    hsn_code: '',
  });
  const [creating, setCreating] = useState(false);

  // Manual Map Modal
  const [showMapModal, setShowMapModal] = useState(false);
  const [availableMaterials, setAvailableMaterials] = useState<Material[]>([]);
  const [selectedMaterialId, setSelectedMaterialId] = useState<number | ''>('');
  const [mappingNotes, setMappingNotes] = useState('');
  const [mappingSubmitting, setMappingSubmitting] = useState(false);

  const fetchStandards = async () => {
    setLoading(true);
    try {
      const [res, cats] = await Promise.all([
        harmonizationAPI.getStandards({
          category: selectedCat || undefined,
          search: search || undefined,
        }),
        materialsAPI.getCategories(),
      ]);
      setStandards(res);
      setCategories(cats);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStandards();
  }, [selectedCat]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchStandards();
  };

  const handleInspectStandard = async (std: StandardizedMaterial) => {
    setLoadingStandard(true);
    try {
      const detailed = await harmonizationAPI.getStandardDetail(std.id);
      setActiveStandard(detailed);
    } catch (err) {
      console.error(err);
      setActiveStandard(std);
    } finally {
      setLoadingStandard(false);
    }
  };

  const handleCreateStandard = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      await harmonizationAPI.createStandard({
        standard_code: createForm.standard_code.trim(),
        standard_description: createForm.standard_description.trim(),
        category: createForm.category ? Number(createForm.category) : null,
        material_grade: createForm.material_grade.trim(),
        dimensions: createForm.dimensions.trim(),
        hsn_code: createForm.hsn_code.trim(),
      });
      setShowCreateModal(false);
      setCreateForm({
        standard_code: '',
        standard_description: '',
        category: '',
        material_grade: '',
        dimensions: '',
        hsn_code: '',
      });
      fetchStandards();
    } catch (err: any) {
      alert(err.response?.data ? JSON.stringify(err.response.data) : 'Failed to create standard material.');
    } finally {
      setCreating(false);
    }
  };

  const handleOpenMapModal = async (std: StandardizedMaterial) => {
    setActiveStandard(std);
    try {
      const res = await materialsAPI.list({ page: 1 });
      setAvailableMaterials(res.results);
      setShowMapModal(true);
    } catch (err) {
      console.error(err);
    }
  };

  const handleExecuteManualMap = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStandard || !selectedMaterialId) return;
    setMappingSubmitting(true);
    try {
      await harmonizationAPI.createBatchMapping({
        standard_material_id: activeStandard.id,
        material_ids: [Number(selectedMaterialId)],
        mapping_type: 'manual',
        notes: mappingNotes || 'Manually mapped by governance committee',
      });
      setShowMapModal(false);
      setSelectedMaterialId('');
      setMappingNotes('');
      handleInspectStandard(activeStandard);
      fetchStandards();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to map material.');
    } finally {
      setMappingSubmitting(false);
    }
  };

  const handleReverseMapping = async () => {
    if (!unmapMappingId) return;
    setReversing(true);
    try {
      await harmonizationAPI.reviewMapping(unmapMappingId, {
        action: 'reversed',
        comments: reverseReason || 'Reversed by authorized reviewer',
      });
      setUnmapMappingId(null);
      setReverseReason('');
      if (activeStandard) {
        handleInspectStandard(activeStandard);
      }
      fetchStandards();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to reverse mapping.');
    } finally {
      setReversing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <GitMerge className="w-5 h-5 text-blue-600" />
            Standardized Material Master Catalog
          </h2>
          <p className="text-xs text-slate-500">
            Unified single-source-of-truth master. Multiple CPSE codes harmonized to canonical specifications without modifying source records.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <a
            href={analyticsAPI.downloadCatalogCSVUrl()}
            download
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold border border-slate-300 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </a>

          {isManager && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create Standard Material</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 flex-1 min-w-[240px]">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search standardized code, description, specification, grade..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:outline-none focus:border-blue-600"
            />
          </div>
          <button
            type="submit"
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg font-medium"
          >
            Search
          </button>
        </form>

        <select
          value={selectedCat}
          onChange={(e) => setSelectedCat(e.target.value ? Number(e.target.value) : '')}
          className="px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-700 font-medium text-xs"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      {/* Standard Master Records Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-slate-500 flex flex-col items-center gap-2">
            <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <span>Fetching central standardized catalog...</span>
          </div>
        ) : standards.length === 0 ? (
          <div className="p-8">
            <EmptyState
              title="No Standardized Material Codes Created"
              description="Standard materials can be promoted from high-confidence AI matching runs or manually registered."
              actionText={isManager ? "Create First Standard Material" : undefined}
              onAction={isManager ? () => setShowCreateModal(true) : undefined}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-4">Standard Code</th>
                  <th className="py-3 px-4">Canonical Description</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Grade / Standard</th>
                  <th className="py-3 px-4">Dimensions</th>
                  <th className="py-3 px-4 text-center">Mapped CPSEs</th>
                  <th className="py-3 px-4 text-center">Version</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {standards.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-blue-900">
                      <span className="px-2 py-0.5 rounded bg-blue-50 border border-blue-200">
                        {s.standard_code}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-900 font-semibold max-w-sm truncate" title={s.standard_description}>
                      {s.standard_description}
                    </td>
                    <td className="py-3 px-4 text-slate-600">{s.category_name || '—'}</td>
                    <td className="py-3 px-4 text-slate-600 font-medium">{s.material_grade || '—'}</td>
                    <td className="py-3 px-4 text-slate-600">{s.dimensions || '—'}</td>
                    <td className="py-3 px-4 text-center">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 text-xs">
                        {s.mapped_count} Mapped
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center font-mono text-slate-400">
                      v{s.version}
                    </td>
                    <td className="py-3 px-4 text-right space-x-1 whitespace-nowrap">
                      {isManager && (
                        <button
                          onClick={() => handleOpenMapModal(s)}
                          className="px-2.5 py-1 text-slate-700 hover:text-blue-700 hover:bg-slate-100 rounded font-medium transition-colors cursor-pointer"
                        >
                          + Map Code
                        </button>
                      )}
                      <button
                        onClick={() => handleInspectStandard(s)}
                        className="px-2.5 py-1 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded font-semibold transition-colors cursor-pointer"
                      >
                        Inspect Mappings
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Inspect Mappings & Lineage Modal */}
      {activeStandard && (
        <Modal
          isOpen={!!activeStandard}
          onClose={() => setActiveStandard(null)}
          title={`Harmonization Lineage: ${activeStandard.standard_code}`}
          subtitle={activeStandard.standard_description}
          maxWidth="4xl"
        >
          <div className="space-y-5 text-xs">
            {/* Top specs badge */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Standard Code</span>
                <div className="font-mono font-bold text-slate-900">{activeStandard.standard_code}</div>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Category</span>
                <div className="font-semibold text-slate-800">{activeStandard.category_name || 'N/A'}</div>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Grade</span>
                <div className="font-semibold text-slate-800">{activeStandard.material_grade || 'Standard Grade'}</div>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Version</span>
                <div className="font-mono text-slate-800">Version {activeStandard.version} (Immutable)</div>
              </div>
            </div>

            {/* Mapped CPSE Records Table */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Harmonized CPSE Source Records ({activeStandard.mappings?.length || 0})
                </span>
                <span className="text-[11px] text-slate-500">Original codes and descriptions strictly preserved</span>
              </div>

              {activeStandard.mappings && activeStandard.mappings.length > 0 ? (
                <div className="border border-slate-200 rounded-lg overflow-hidden">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-100/70 border-b border-slate-200 font-semibold text-slate-600 text-[11px]">
                        <th className="py-2.5 px-3">CPSE Org</th>
                        <th className="py-2.5 px-3">Source Material Code</th>
                        <th className="py-2.5 px-3">Original Description</th>
                        <th className="py-2.5 px-3">Status</th>
                        <th className="py-2.5 px-3">Confidence</th>
                        <th className="py-2.5 px-3 text-right">Audit Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {activeStandard.mappings.map((m) => (
                        <tr key={m.id} className="hover:bg-slate-50/60">
                          <td className="py-2.5 px-3 font-bold font-mono text-slate-800">
                            {m.material_detail?.organization_name || 'CPSE'}
                          </td>
                          <td className="py-2.5 px-3 font-mono font-bold text-slate-900">
                            {m.material_detail?.material_code}
                          </td>
                          <td className="py-2.5 px-3 text-slate-700 max-w-xs truncate" title={m.material_detail?.description}>
                            {m.material_detail?.description}
                          </td>
                          <td className="py-2.5 px-3">
                            <StatusBadge status={m.status} />
                          </td>
                          <td className="py-2.5 px-3 font-mono font-semibold text-slate-700">
                            {(m.confidence_score * 100).toFixed(0)}%
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            {canApprove && m.status === 'approved' && (
                              <button
                                onClick={() => setUnmapMappingId(m.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-rose-700 hover:text-rose-900 hover:bg-rose-50 rounded font-semibold text-[11px] cursor-pointer"
                              >
                                <Undo2 className="w-3 h-3" />
                                <span>Unmap / Reverse</span>
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-6 text-center text-xs text-slate-400 bg-slate-50 border border-slate-200 rounded-lg">
                  No CPSE codes mapped yet. Map existing inventory records above.
                </div>
              )}
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setActiveStandard(null)}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-lg font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Unmap / Reverse Mapping Confirmation Modal */}
      {unmapMappingId && (
        <Modal
          isOpen={!!unmapMappingId}
          onClose={() => setUnmapMappingId(null)}
          title="Reverse Material Harmonization Mapping"
          subtitle="Audit compliance requirement: provide reason for reversing standard mapping"
          maxWidth="md"
        >
          <div className="space-y-4 text-xs">
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-900">
              <strong>Caution:</strong> Reversing this mapping unlinks the CPSE code from the standardized master record. An immutable entry will be logged into the compliance audit ledger.
            </div>

            <div>
              <label className="block font-bold text-slate-800 mb-1">
                Reason for Reversal / Correction <span className="text-rose-500">*</span>
              </label>
              <textarea
                required
                rows={3}
                placeholder="e.g. Physical dimensional discrepancy found during plant inspection..."
                value={reverseReason}
                onChange={(e) => setReverseReason(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setUnmapMappingId(null)}
                className="px-4 py-2 border border-slate-300 rounded-lg font-semibold"
              >
                Cancel
              </button>
              <button
                disabled={reversing || !reverseReason.trim()}
                onClick={handleReverseMapping}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-bold disabled:opacity-50"
              >
                {reversing ? 'Reversing...' : 'Confirm Reversal & Log Audit'}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Manual Map Modal */}
      {showMapModal && activeStandard && (
        <Modal
          isOpen={showMapModal}
          onClose={() => setShowMapModal(false)}
          title={`Map CPSE Material to ${activeStandard.standard_code}`}
          subtitle={activeStandard.standard_description}
          maxWidth="md"
        >
          <form onSubmit={handleExecuteManualMap} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-800 mb-1">
                Select CPSE Material to Map <span className="text-rose-500">*</span>
              </label>
              <select
                required
                value={selectedMaterialId}
                onChange={(e) => setSelectedMaterialId(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
              >
                <option value="">Choose CPSE Material Record</option>
                {availableMaterials.map((m) => (
                  <option key={m.id} value={m.id}>
                    [{m.organization_name}] {m.material_code} - {m.description}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-800 mb-1">Governance Notes / Rationale</label>
              <textarea
                rows={2}
                placeholder="Technical rationale for manual mapping..."
                value={mappingNotes}
                onChange={(e) => setMappingNotes(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowMapModal(false)}
                className="px-4 py-2 border border-slate-300 rounded-lg font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={mappingSubmitting || !selectedMaterialId}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold disabled:opacity-50"
              >
                {mappingSubmitting ? 'Linking...' : 'Map to Standard'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Create Standard Modal */}
      {showCreateModal && (
        <Modal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          title="Create Canonical Standard Material"
          subtitle="Register a new unified code into the National Master Catalog"
          maxWidth="lg"
        >
          <form onSubmit={handleCreateStandard} className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  Unique Standard Code <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. STD-VAL-00001"
                  value={createForm.standard_code}
                  onChange={(e) => setCreateForm({ ...createForm, standard_code: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg font-mono font-bold"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Category</label>
                <select
                  value={createForm.category}
                  onChange={(e) => setCreateForm({ ...createForm, category: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg"
                >
                  <option value="">Select Category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-800 mb-1">
                Canonical Standard Description <span className="text-rose-500">*</span>
              </label>
              <textarea
                required
                rows={2}
                placeholder="Formal standardized description e.g. Cast Steel Gate Valve 100mm NB Class 150 Flanged (API 600)"
                value={createForm.standard_description}
                onChange={(e) => setCreateForm({ ...createForm, standard_description: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Grade / Standard</label>
                <input
                  type="text"
                  placeholder="e.g. ASTM A216 WCB"
                  value={createForm.material_grade}
                  onChange={(e) => setCreateForm({ ...createForm, material_grade: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Dimensions</label>
                <input
                  type="text"
                  placeholder="e.g. 100mm NB"
                  value={createForm.dimensions}
                  onChange={(e) => setCreateForm({ ...createForm, dimensions: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">HSN Code</label>
                <input
                  type="text"
                  placeholder="e.g. 8481"
                  value={createForm.hsn_code}
                  onChange={(e) => setCreateForm({ ...createForm, hsn_code: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 border border-slate-300 rounded-lg font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creating}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold"
              >
                {creating ? 'Creating...' : 'Register Standard Code'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
