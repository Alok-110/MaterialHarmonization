import React, { useState, useEffect } from 'react';
import {
  Sparkles, RefreshCw, Filter, Search, Eye, ArrowRight, CheckCircle2,
  XCircle, AlertTriangle, Sliders, ChevronRight, Check, X, Shield, Layers, HelpCircle
} from 'lucide-react';
import { matchingAPI, organizationsAPI, harmonizationAPI } from '../services/api';
import { MatchCandidate, MatchRun, Organization } from '../types';
import { ConfidenceBadge, StatusBadge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { EmptyState } from '../components/common/EmptyState';
import { useAuth } from '../context/AuthContext';

export const MatchingPage: React.FC = () => {
  const { canApprove, isManager } = useAuth();
  const [candidates, setCandidates] = useState<MatchCandidate[]>([]);
  const [runs, setRuns] = useState<MatchRun[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedConfidence, setSelectedConfidence] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Run Matching Dialog State
  const [showRunModal, setShowRunModal] = useState(false);
  const [runningMatch, setRunningMatch] = useState(false);
  const [runConfig, setRunConfig] = useState({
    source_organization_id: '',
    target_organization_id: '',
    min_score: 0.40,
    text_weight: 0.35,
    semantic_weight: 0.35,
    attribute_weight: 0.30,
  });

  // Side-by-side Detailed Comparison Modal
  const [activeCandidate, setActiveCandidate] = useState<MatchCandidate | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [reviewAction, setReviewAction] = useState<'approved' | 'rejected' | 'needs_correction' | null>(null);
  const [reviewNotes, setReviewNotes] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  // Quick Promote to Standard Modal State
  const [showPromoteModal, setShowPromoteModal] = useState(false);
  const [newStdCode, setNewStdCode] = useState('');
  const [newStdDesc, setNewStdDesc] = useState('');
  const [promoting, setPromoting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [candList, runList, orgList] = await Promise.all([
        matchingAPI.getCandidates({
          confidence_level: selectedConfidence || undefined,
          status: selectedStatus || undefined,
        }),
        matchingAPI.getRuns(),
        organizationsAPI.list(),
      ]);
      setCandidates(candList);
      setRuns(runList);
      setOrganizations(orgList);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedConfidence, selectedStatus]);

  const handleInspect = async (cand: MatchCandidate) => {
    setLoadingDetail(true);
    try {
      const full = await matchingAPI.getCandidateDetail(cand.id);
      setActiveCandidate(full);
      setReviewNotes(full.reviewer_notes || '');
      setActionSuccess(null);
    } catch (err) {
      console.error(err);
      setActiveCandidate(cand);
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleTriggerMatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setRunningMatch(true);
    try {
      await matchingAPI.run({
        source_organization_id: runConfig.source_organization_id ? Number(runConfig.source_organization_id) : null,
        target_organization_id: runConfig.target_organization_id ? Number(runConfig.target_organization_id) : null,
        min_score: Number(runConfig.min_score),
        text_weight: Number(runConfig.text_weight),
        semantic_weight: Number(runConfig.semantic_weight),
        attribute_weight: Number(runConfig.attribute_weight),
      });
      setShowRunModal(false);
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to start AI matching run.');
    } finally {
      setRunningMatch(false);
    }
  };

  const handleReviewCandidate = async (action: 'approved' | 'rejected' | 'needs_correction') => {
    if (!activeCandidate) return;
    setSubmittingReview(true);
    try {
      const updated = await matchingAPI.reviewCandidate(activeCandidate.id, {
        action,
        notes: reviewNotes,
      });
      setActiveCandidate(updated);
      setActionSuccess(`Candidate successfully marked as ${action.toUpperCase()}`);
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handlePromoteToStandard = async () => {
    if (!activeCandidate) return;
    setPromoting(true);
    try {
      await harmonizationAPI.createBatchMapping({
        create_new_standard: true,
        new_standard_code: newStdCode || undefined,
        new_standard_description: newStdDesc || `${activeCandidate.material_a_desc}`,
        material_ids: [activeCandidate.material_a, activeCandidate.material_b],
        mapping_type: 'ai_recommended',
        confidence_score: activeCandidate.overall_score,
        match_candidate_id: activeCandidate.id,
        notes: `Promoted from AI Match #${activeCandidate.id}`,
      });
      // Also approve the candidate
      await matchingAPI.reviewCandidate(activeCandidate.id, {
        action: 'approved',
        notes: `Promoted to standard material ${newStdCode || 'auto-generated'}`,
      });
      setShowPromoteModal(false);
      setActionSuccess('Successfully promoted pair to central Standardized Material Master!');
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to promote to standard material.');
    } finally {
      setPromoting(false);
    }
  };

  const filteredCandidates = candidates.filter((c) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      c.material_a_code.toLowerCase().includes(q) ||
      c.material_a_desc.toLowerCase().includes(q) ||
      c.material_b_code.toLowerCase().includes(q) ||
      c.material_b_desc.toLowerCase().includes(q) ||
      c.explanation.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-600" />
            AI Material Matching & Equivalence Engine
          </h2>
          <p className="text-xs text-slate-500">
            Hybrid similarity engine combining description normalization, TF-IDF semantic embeddings, and technical attribute checks
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchData}
            className="p-2 border border-slate-300 rounded-lg hover:bg-slate-100 text-slate-600"
            title="Refresh Candidates"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          {isManager && (
            <button
              onClick={() => setShowRunModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-md shadow-blue-600/20 transition-all cursor-pointer"
            >
              <Sliders className="w-4 h-4" />
              <span>Configure & Run Match</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter and Stats Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search candidate codes, descriptions, explanations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 text-xs"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedConfidence}
            onChange={(e) => setSelectedConfidence(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg font-medium text-slate-700 text-xs"
          >
            <option value="">All Confidence Tiers</option>
            <option value="high">High Confidence (&gt;80%)</option>
            <option value="medium">Medium Confidence (60-80%)</option>
            <option value="low">Low Confidence (40-60%)</option>
            <option value="rejected">Incompatible / Rejected</option>
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg font-medium text-slate-700 text-xs"
          >
            <option value="">All Review Statuses</option>
            <option value="pending">Pending Review</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="needs_correction">Needs Correction</option>
          </select>
        </div>
      </div>

      {/* Candidates Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-slate-500 flex flex-col items-center gap-2">
            <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <span>Evaluating equivalence candidates across CPSE databases...</span>
          </div>
        ) : filteredCandidates.length === 0 ? (
          <div className="p-8">
            <EmptyState
              title="No Match Candidates Found"
              description="No candidates match your current confidence or status filters. Execute a new matching run to discover equivalent pairs."
              actionText={isManager ? "Launch Matching Run" : undefined}
              onAction={isManager ? () => setShowRunModal(true) : undefined}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-4">CPSE Item A</th>
                  <th className="py-3 px-4">CPSE Item B</th>
                  <th className="py-3 px-4 text-center">AI Score</th>
                  <th className="py-3 px-4">Confidence Tier</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Matching Rationale</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCandidates.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                    {/* Item A */}
                    <td className="py-3 px-4 max-w-xs">
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-200 text-slate-800">
                          {c.material_a_org}
                        </span>
                        <span className="font-mono font-bold text-slate-900">{c.material_a_code}</span>
                      </div>
                      <div className="text-slate-600 truncate" title={c.material_a_desc}>
                        {c.material_a_desc}
                      </div>
                    </td>

                    {/* Item B */}
                    <td className="py-3 px-4 max-w-xs">
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-200 text-slate-800">
                          {c.material_b_org}
                        </span>
                        <span className="font-mono font-bold text-slate-900">{c.material_b_code}</span>
                      </div>
                      <div className="text-slate-600 truncate" title={c.material_b_desc}>
                        {c.material_b_desc}
                      </div>
                    </td>

                    {/* Score */}
                    <td className="py-3 px-4 text-center">
                      <span className="font-mono text-sm font-extrabold text-slate-900">
                        {(c.overall_score * 100).toFixed(0)}%
                      </span>
                    </td>

                    {/* Confidence Tier */}
                    <td className="py-3 px-4">
                      <ConfidenceBadge level={c.confidence_level} />
                    </td>

                    {/* Status */}
                    <td className="py-3 px-4">
                      <StatusBadge status={c.status} />
                    </td>

                    {/* Rationale */}
                    <td className="py-3 px-4 max-w-sm truncate text-slate-500 text-[11px]" title={c.explanation}>
                      {c.explanation}
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => handleInspect(c)}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold rounded-lg transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Compare</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Side-by-Side Comparison Modal */}
      {activeCandidate && (
        <Modal
          isOpen={!!activeCandidate}
          onClose={() => setActiveCandidate(null)}
          title={`Side-by-Side Equivalence Comparison #${activeCandidate.id}`}
          subtitle={`Overall Match Score: ${(activeCandidate.overall_score * 100).toFixed(1)}% (${activeCandidate.confidence_level.toUpperCase()})`}
          maxWidth="4xl"
        >
          <div className="space-y-6 text-xs">
            {actionSuccess && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 flex items-center gap-2 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>{actionSuccess}</span>
              </div>
            )}

            {/* Score Breakdown Bar */}
            <div className="p-5 bg-ink text-ink-inverse border border-hairline-strong grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
              <div>
                <span className="text-[10px] text-ink-inverse/60 uppercase font-semibold tracking-wider">Overall hybrid score</span>
                <div className="text-xl font-bold font-mono text-success mt-1">
                  {(activeCandidate.overall_score * 100).toFixed(1)}%
                </div>
              </div>
              <div>
                <span className="text-[10px] text-ink-inverse/60 uppercase font-semibold tracking-wider">Fuzzy text sim</span>
                <div className="text-xl font-bold font-mono text-accent mt-1">
                  {(activeCandidate.text_similarity * 100).toFixed(1)}%
                </div>
              </div>
              <div>
                <span className="text-[10px] text-ink-inverse/60 uppercase font-semibold tracking-wider">Semantic embedding</span>
                <div className="text-xl font-bold font-mono text-warning mt-1">
                  {(activeCandidate.semantic_similarity * 100).toFixed(1)}%
                </div>
              </div>
              <div>
                <span className="text-[10px] text-ink-inverse/60 uppercase font-semibold tracking-wider">Attribute match</span>
                <div className="text-xl font-bold font-mono text-ink-inverse mt-1">
                  {(activeCandidate.attribute_similarity * 100).toFixed(1)}%
                </div>
              </div>
            </div>

            {/* Side-by-Side Comparison Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Material A */}
              <div className="p-4 bg-white rounded-xl border-2 border-blue-200 shadow-xs space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-900 font-bold font-mono text-xs">
                    {activeCandidate.material_a_org}
                  </span>
                  <span className="font-mono font-bold text-slate-900 text-sm">
                    {activeCandidate.material_a_code}
                  </span>
                </div>

                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold">Catalog Description</span>
                  <p className="text-slate-900 font-semibold text-xs mt-0.5">
                    {activeCandidate.material_a_desc}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-semibold">Grade</span>
                    <div className="font-semibold text-slate-800">
                      {activeCandidate.material_a_detail?.material_grade || 'Not Specified'}
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-semibold">Dimensions</span>
                    <div className="font-semibold text-slate-800">
                      {activeCandidate.material_a_detail?.dimensions || 'Not Specified'}
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-semibold">Category</span>
                    <div className="font-semibold text-slate-800">
                      {activeCandidate.material_a_detail?.category_name || 'N/A'}
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-semibold">Unit</span>
                    <div className="font-semibold text-slate-800">
                      {activeCandidate.material_a_detail?.uom_name || 'NOS'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Material B */}
              <div className="p-4 bg-white rounded-xl border-2 border-indigo-200 shadow-xs space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <span className="px-2 py-0.5 rounded bg-indigo-100 text-indigo-900 font-bold font-mono text-xs">
                    {activeCandidate.material_b_org}
                  </span>
                  <span className="font-mono font-bold text-slate-900 text-sm">
                    {activeCandidate.material_b_code}
                  </span>
                </div>

                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold">Catalog Description</span>
                  <p className="text-slate-900 font-semibold text-xs mt-0.5">
                    {activeCandidate.material_b_desc}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-semibold">Grade</span>
                    <div className="font-semibold text-slate-800">
                      {activeCandidate.material_b_detail?.material_grade || 'Not Specified'}
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-semibold">Dimensions</span>
                    <div className="font-semibold text-slate-800">
                      {activeCandidate.material_b_detail?.dimensions || 'Not Specified'}
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-semibold">Category</span>
                    <div className="font-semibold text-slate-800">
                      {activeCandidate.material_b_detail?.category_name || 'N/A'}
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-semibold">Unit</span>
                    <div className="font-semibold text-slate-800">
                      {activeCandidate.material_b_detail?.uom_name || 'NOS'}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Explainable Rationale & Attribute Audit */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
              <div className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4 text-blue-600" />
                <span>AI Engineering Rationale &amp; Evidence</span>
              </div>
              <p className="text-slate-700 leading-relaxed">{activeCandidate.explanation}</p>

              {/* Compatible Attributes */}
              {activeCandidate.matching_attributes && activeCandidate.matching_attributes.length > 0 && (
                <div>
                  <span className="text-[11px] font-bold text-emerald-800 block mb-1">
                    ✓ Verified Compatible Attributes:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {activeCandidate.matching_attributes.map((m, i) => (
                      <span key={i} className="px-2 py-0.5 rounded bg-emerald-100/70 border border-emerald-300 text-emerald-800 text-[11px] font-medium">
                        {m.field}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Conflicting Attributes */}
              {activeCandidate.conflicting_attributes && activeCandidate.conflicting_attributes.length > 0 && (
                <div>
                  <span className="text-[11px] font-bold text-rose-800 block mb-1">
                    ⚠ Detected Potential Discrepancies:
                  </span>
                  <div className="space-y-1">
                    {activeCandidate.conflicting_attributes.map((c, i) => (
                      <div key={i} className="text-rose-700 text-[11px] bg-rose-50 border border-rose-200 p-1.5 rounded">
                        <strong>{c.field}:</strong> '{String(c.val_a)}' vs '{String(c.val_b)}'
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Reviewer Notes & Action Buttons */}
            {canApprove && (
              <div className="border-t border-slate-200 pt-4 space-y-3">
                <label className="block font-bold text-slate-800">
                  Reviewer Engineering Notes / Justification:
                </label>
                <textarea
                  rows={2}
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  placeholder="Record verification comments (e.g. dimensions and standards verified matching DIN/IS standard)..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                />

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    onClick={() => {
                      setNewStdDesc(activeCandidate.material_a_desc);
                      setShowPromoteModal(true);
                    }}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold shadow-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Promote Both to Standardized Master</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      disabled={submittingReview}
                      onClick={() => handleReviewCandidate('rejected')}
                      className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>Reject Equivalence</span>
                    </button>

                    <button
                      disabled={submittingReview}
                      onClick={() => handleReviewCandidate('approved')}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Check className="w-4 h-4" />
                      <span>Approve Match</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* Promote to Standardized Material Modal */}
      {showPromoteModal && activeCandidate && (
        <Modal
          isOpen={showPromoteModal}
          onClose={() => setShowPromoteModal(false)}
          title="Promote Equivalent Pair to Standardized Material Master"
          subtitle={`Unifying ${activeCandidate.material_a_org}:${activeCandidate.material_a_code} and ${activeCandidate.material_b_org}:${activeCandidate.material_b_code}`}
          maxWidth="lg"
        >
          <div className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-800 mb-1">
                Standard Material Code (leave blank for auto-numbering):
              </label>
              <input
                type="text"
                placeholder="e.g. STD-FST-00002"
                value={newStdCode}
                onChange={(e) => setNewStdCode(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg font-mono"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-800 mb-1">
                Canonical Standard Description:
              </label>
              <textarea
                rows={3}
                value={newStdDesc}
                onChange={(e) => setNewStdDesc(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg"
              />
            </div>

            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-blue-900 leading-relaxed text-[11px]">
              This will create a canonical standardized record in the Central Public Sector master and automatically link both CPSE item codes to it with approved status.
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowPromoteModal(false)}
                className="px-4 py-2 border border-slate-300 rounded-lg font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={promoting}
                onClick={handlePromoteToStandard}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold"
              >
                {promoting ? 'Promoting...' : 'Confirm & Standardize'}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Run Matching Modal */}
      {showRunModal && (
        <Modal
          isOpen={showRunModal}
          onClose={() => setShowRunModal(false)}
          title="Configure & Launch AI Matching Run"
          subtitle="Tune similarity weights and threshold filters"
          maxWidth="lg"
        >
          <form onSubmit={handleTriggerMatch} className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Source CPSE</label>
                <select
                  value={runConfig.source_organization_id}
                  onChange={(e) => setRunConfig({ ...runConfig, source_organization_id: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg"
                >
                  <option value="">All Enterprises</option>
                  {organizations.map((o) => (
                    <option key={o.id} value={o.id}>{o.name} ({o.code})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Target CPSE</label>
                <select
                  value={runConfig.target_organization_id}
                  onChange={(e) => setRunConfig({ ...runConfig, target_organization_id: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg"
                >
                  <option value="">All Enterprises</option>
                  {organizations.map((o) => (
                    <option key={o.id} value={o.id}>{o.name} ({o.code})</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Minimum Match Confidence Score Threshold: <span className="font-mono font-bold text-blue-600">{(runConfig.min_score * 100).toFixed(0)}%</span>
              </label>
              <input
                type="range"
                min="0.2"
                max="0.9"
                step="0.05"
                value={runConfig.min_score}
                onChange={(e) => setRunConfig({ ...runConfig, min_score: parseFloat(e.target.value) })}
                className="w-full accent-blue-600"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                <span>Broad (20%)</span>
                <span>Balanced (40%)</span>
                <span>Strict (90%)</span>
              </div>
            </div>

            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-3">
              <span className="font-bold text-slate-800 block">Hybrid Weighting Strategy:</span>

              <div>
                <div className="flex justify-between mb-0.5">
                  <span className="text-slate-600">Fuzzy Description Similarity:</span>
                  <span className="font-mono font-semibold">{(runConfig.text_weight * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="0.8"
                  step="0.05"
                  value={runConfig.text_weight}
                  onChange={(e) => setRunConfig({ ...runConfig, text_weight: parseFloat(e.target.value) })}
                  className="w-full accent-blue-600"
                />
              </div>

              <div>
                <div className="flex justify-between mb-0.5">
                  <span className="text-slate-600">Semantic TF-IDF Embedding:</span>
                  <span className="font-mono font-semibold">{(runConfig.semantic_weight * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="0.8"
                  step="0.05"
                  value={runConfig.semantic_weight}
                  onChange={(e) => setRunConfig({ ...runConfig, semantic_weight: parseFloat(e.target.value) })}
                  className="w-full accent-blue-600"
                />
              </div>

              <div>
                <div className="flex justify-between mb-0.5">
                  <span className="text-slate-600">Attribute &amp; Dimension Compatibility:</span>
                  <span className="font-mono font-semibold">{(runConfig.attribute_weight * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="0.8"
                  step="0.05"
                  value={runConfig.attribute_weight}
                  onChange={(e) => setRunConfig({ ...runConfig, attribute_weight: parseFloat(e.target.value) })}
                  className="w-full accent-blue-600"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowRunModal(false)}
                className="px-4 py-2 border border-slate-300 rounded-lg font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={runningMatch}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold flex items-center gap-1.5"
              >
                {runningMatch ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Executing AI Matching...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Launch Matching Job</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
