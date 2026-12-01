import React, { useState, useEffect } from 'react';
import {
  CheckCircle2, XCircle, AlertTriangle, Search, Filter, Eye, RefreshCw,
  Clock, ShieldAlert, Check, X, Building2, Layers, HelpCircle, ArrowRight
} from 'lucide-react';
import { matchingAPI, harmonizationAPI } from '../services/api';
import { MatchCandidate, MaterialMapping } from '../types';
import { ConfidenceBadge, StatusBadge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { EmptyState } from '../components/common/EmptyState';
import { useAuth } from '../context/AuthContext';

export const ReviewApprovalsPage: React.FC = () => {
  const { canApprove, user } = useAuth();
  const [activeTab, setActiveTab] = useState<'candidates' | 'mappings'>('candidates');

  // Candidate review state
  const [candidates, setCandidates] = useState<MatchCandidate[]>([]);
  const [loadingCandidates, setLoadingCandidates] = useState(true);
  const [selectedCandidate, setSelectedCandidate] = useState<MatchCandidate | null>(null);

  // Mappings review state
  const [mappings, setMappings] = useState<MaterialMapping[]>([]);
  const [loadingMappings, setLoadingMappings] = useState(true);
  const [selectedMapping, setSelectedMapping] = useState<MaterialMapping | null>(null);

  // Review Form
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const fetchCandidates = async () => {
    setLoadingCandidates(true);
    try {
      const res = await matchingAPI.getCandidates({ status: 'pending' });
      setCandidates(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingCandidates(false);
    }
  };

  const fetchMappings = async () => {
    setLoadingMappings(true);
    try {
      const res = await harmonizationAPI.getMappings({ status: 'pending' });
      setMappings(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingMappings(false);
    }
  };

  useEffect(() => {
    fetchCandidates();
    fetchMappings();
  }, []);

  const handleReviewCandidate = async (action: 'approved' | 'rejected' | 'needs_correction') => {
    if (!selectedCandidate) return;
    setSubmitting(true);
    try {
      await matchingAPI.reviewCandidate(selectedCandidate.id, {
        action,
        notes: notes.trim(),
      });
      setFeedback(`Candidate #${selectedCandidate.id} successfully marked as ${action.toUpperCase()}`);
      setSelectedCandidate(null);
      setNotes('');
      fetchCandidates();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Review submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReviewMapping = async (action: 'approved' | 'rejected' | 'correction_requested') => {
    if (!selectedMapping) return;
    setSubmitting(true);
    try {
      await harmonizationAPI.reviewMapping(selectedMapping.id, {
        action,
        comments: notes.trim() || `Marked ${action} in governance review`,
      });
      setFeedback(`Mapping #${selectedMapping.id} successfully marked as ${action.toUpperCase()}`);
      setSelectedMapping(null);
      setNotes('');
      fetchMappings();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Review submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-blue-600" />
          Governance, Review &amp; Approval Queue
        </h2>
        <p className="text-xs text-slate-500">
          Authorized verification queue for AI recommendations and standard catalog mappings
        </p>
      </div>

      {feedback && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-semibold flex items-center justify-between">
          <span>{feedback}</span>
          <button onClick={() => setFeedback(null)} className="text-emerald-600 hover:text-emerald-900 font-bold">×</button>
        </div>
      )}

      {/* Tabs Switcher */}
      <div className="flex border-b border-slate-200 gap-4 text-xs font-bold">
        <button
          onClick={() => setActiveTab('candidates')}
          className={`pb-3 px-1 border-b-2 transition-colors flex items-center gap-2 cursor-pointer ${
            activeTab === 'candidates'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <span>AI Match Recommendations</span>
          <span className="px-1.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px]">
            {candidates.length} Pending
          </span>
        </button>

        <button
          onClick={() => setActiveTab('mappings')}
          className={`pb-3 px-1 border-b-2 transition-colors flex items-center gap-2 cursor-pointer ${
            activeTab === 'mappings'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <span>Pending Standard Mappings</span>
          <span className="px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px]">
            {mappings.length} Pending
          </span>
        </button>
      </div>

      {/* TAB 1: Candidates Queue */}
      {activeTab === 'candidates' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs font-semibold">
            <span className="text-slate-800">Pending AI Recommendations Queue</span>
            <button
              onClick={fetchCandidates}
              className="text-blue-600 hover:text-blue-800 flex items-center gap-1 font-medium"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingCandidates ? 'animate-spin' : ''}`} />
              <span>Refresh Queue</span>
            </button>
          </div>

          {loadingCandidates ? (
            <div className="p-12 text-center text-xs text-slate-500 flex flex-col items-center gap-2">
              <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              <span>Loading review queue...</span>
            </div>
          ) : candidates.length === 0 ? (
            <div className="p-8">
              <EmptyState
                title="Review Queue Clear"
                description="All AI material match candidate recommendations have been verified and processed."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100/70 border-b border-slate-200 text-slate-600 font-semibold uppercase text-[11px]">
                    <th className="py-3 px-4">CPSE Item A</th>
                    <th className="py-3 px-4">CPSE Item B</th>
                    <th className="py-3 px-4 text-center">Score</th>
                    <th className="py-3 px-4">Tier</th>
                    <th className="py-3 px-4">Engineering Rationale</th>
                    <th className="py-3 px-4 text-right">Review Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {candidates.map((cand) => (
                    <tr key={cand.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 max-w-xs">
                        <div className="font-mono text-[10px] font-bold text-blue-700">{cand.material_a_org}</div>
                        <div className="font-mono font-bold text-slate-900">{cand.material_a_code}</div>
                        <div className="text-slate-600 truncate">{cand.material_a_desc}</div>
                      </td>
                      <td className="py-3 px-4 max-w-xs">
                        <div className="font-mono text-[10px] font-bold text-indigo-700">{cand.material_b_org}</div>
                        <div className="font-mono font-bold text-slate-900">{cand.material_b_code}</div>
                        <div className="text-slate-600 truncate">{cand.material_b_desc}</div>
                      </td>
                      <td className="py-3 px-4 text-center font-mono font-bold text-slate-900 text-sm">
                        {(cand.overall_score * 100).toFixed(0)}%
                      </td>
                      <td className="py-3 px-4">
                        <ConfidenceBadge level={cand.confidence_level} />
                      </td>
                      <td className="py-3 px-4 max-w-xs truncate text-slate-500 text-[11px]" title={cand.explanation}>
                        {cand.explanation}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => {
                            setSelectedCandidate(cand);
                            setNotes('');
                          }}
                          className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-xs shadow-xs cursor-pointer"
                        >
                          Review &amp; Decide
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Standard Mappings Queue */}
      {activeTab === 'mappings' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs font-semibold">
            <span className="text-slate-800">Pending Material-to-Standard Mappings</span>
            <button
              onClick={fetchMappings}
              className="text-blue-600 hover:text-blue-800 flex items-center gap-1 font-medium"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingMappings ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>

          {loadingMappings ? (
            <div className="p-12 text-center text-xs text-slate-500 flex flex-col items-center gap-2">
              <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              <span>Loading pending mappings...</span>
            </div>
          ) : mappings.length === 0 ? (
            <div className="p-8">
              <EmptyState
                title="No Pending Mappings"
                description="There are currently no material-to-standard mapping requests waiting for governance approval."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100/70 border-b border-slate-200 text-slate-600 font-semibold uppercase text-[11px]">
                    <th className="py-3 px-4">CPSE Material</th>
                    <th className="py-3 px-4">Target Standard Code</th>
                    <th className="py-3 px-4">Type</th>
                    <th className="py-3 px-4">Confidence</th>
                    <th className="py-3 px-4">Notes</th>
                    <th className="py-3 px-4 text-right">Review Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {mappings.map((m) => (
                    <tr key={m.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 max-w-xs">
                        <span className="font-mono font-bold text-slate-800">{m.material_detail?.material_code}</span>
                        <div className="text-slate-600 truncate">{m.material_detail?.description}</div>
                      </td>
                      <td className="py-3 px-4 max-w-xs">
                        <span className="font-mono font-bold text-blue-800">{m.standard_code}</span>
                        <div className="text-slate-600 truncate">{m.standard_desc}</div>
                      </td>
                      <td className="py-3 px-4 capitalize font-medium text-slate-700">
                        {m.mapping_type.replace('_', ' ')}
                      </td>
                      <td className="py-3 px-4 font-mono font-semibold text-slate-800">
                        {(m.confidence_score * 100).toFixed(0)}%
                      </td>
                      <td className="py-3 px-4 text-slate-500 max-w-xs truncate">{m.notes || '—'}</td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => {
                            setSelectedMapping(m);
                            setNotes('');
                          }}
                          className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-xs shadow-xs cursor-pointer"
                        >
                          Review Mapping
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Candidate Decision Modal */}
      {selectedCandidate && (
        <Modal
          isOpen={!!selectedCandidate}
          onClose={() => setSelectedCandidate(null)}
          title={`Review Equivalence Candidate #${selectedCandidate.id}`}
          subtitle={`AI Score: ${(selectedCandidate.overall_score * 100).toFixed(1)}%`}
          maxWidth="2xl"
        >
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-lg border border-slate-200">
              <div>
                <span className="text-[10px] font-bold text-blue-700 uppercase">{selectedCandidate.material_a_org}</span>
                <div className="font-mono font-bold text-slate-900 text-sm">{selectedCandidate.material_a_code}</div>
                <div className="text-slate-700 mt-0.5">{selectedCandidate.material_a_desc}</div>
              </div>
              <div>
                <span className="text-[10px] font-bold text-indigo-700 uppercase">{selectedCandidate.material_b_org}</span>
                <div className="font-mono font-bold text-slate-900 text-sm">{selectedCandidate.material_b_code}</div>
                <div className="text-slate-700 mt-0.5">{selectedCandidate.material_b_desc}</div>
              </div>
            </div>

            <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-lg text-slate-800 leading-relaxed">
              <strong>AI Engineering Evidence:</strong> {selectedCandidate.explanation}
            </div>

            <div>
              <label className="block font-bold text-slate-800 mb-1">Reviewer Governance Notes / Comments:</label>
              <textarea
                rows={3}
                placeholder="Required justification for approval, rejection or correction..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200">
              <button
                disabled={submitting}
                onClick={() => handleReviewCandidate('needs_correction')}
                className="px-3 py-2 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 rounded-lg font-semibold flex items-center gap-1 cursor-pointer"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Request Correction</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  disabled={submitting}
                  onClick={() => handleReviewCandidate('rejected')}
                  className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Reject</span>
                </button>

                <button
                  disabled={submitting}
                  onClick={() => handleReviewCandidate('approved')}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold shadow-xs flex items-center gap-1 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Approve Equivalence</span>
                </button>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Mapping Decision Modal */}
      {selectedMapping && (
        <Modal
          isOpen={!!selectedMapping}
          onClose={() => setSelectedMapping(null)}
          title={`Review Standard Mapping #${selectedMapping.id}`}
          subtitle={`CPSE Material -> ${selectedMapping.standard_code}`}
          maxWidth="md"
        >
          <div className="space-y-4 text-xs">
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase">CPSE Material Code</span>
                <div className="font-mono font-bold text-slate-900">{selectedMapping.material_detail?.material_code}</div>
                <div className="text-slate-600">{selectedMapping.material_detail?.description}</div>
              </div>
              <div className="pt-2 border-t border-slate-200">
                <span className="text-[10px] text-slate-400 font-bold uppercase">Target Standard</span>
                <div className="font-mono font-bold text-blue-800">{selectedMapping.standard_code}</div>
                <div className="text-slate-600">{selectedMapping.standard_desc}</div>
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-800 mb-1">Review Comments:</label>
              <textarea
                rows={2}
                placeholder="Audit comments..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
              <button
                disabled={submitting}
                onClick={() => handleReviewMapping('rejected')}
                className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg font-semibold"
              >
                Reject Mapping
              </button>
              <button
                disabled={submitting}
                onClick={() => handleReviewMapping('approved')}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold"
              >
                Approve Mapping
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
