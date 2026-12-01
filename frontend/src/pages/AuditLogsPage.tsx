import React, { useState, useEffect } from 'react';
import { ShieldCheck, Search, Filter, Clock, RefreshCw, Eye } from 'lucide-react';
import { materialsAPI } from '../services/api';
import { AuditLog } from '../types';
import { Modal } from '../components/common/Modal';
import { EmptyState } from '../components/common/EmptyState';

export const AuditLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAction, setSelectedAction] = useState<string>('');
  const [selectedEntity, setSelectedEntity] = useState<string>('');
  const [inspectLog, setInspectLog] = useState<AuditLog | null>(null);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const data = await materialsAPI.getAuditLogs({
        action: selectedAction || undefined,
        entity_type: selectedEntity || undefined,
      });
      setLogs(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [selectedAction, selectedEntity]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-indigo-600" />
          Compliance &amp; Immutable Governance Audit Trail
        </h2>
        <p className="text-xs text-slate-500">
          Permanent transaction ledger recording all CPSE material modifications, approvals, mapping links and unmap reversals
        </p>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <select
            value={selectedAction}
            onChange={(e) => setSelectedAction(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-700 font-medium text-xs"
          >
            <option value="">All Governance Actions</option>
            <option value="create">Create</option>
            <option value="update">Update</option>
            <option value="import">Import Manifest</option>
            <option value="approve">Approve Mapping</option>
            <option value="reject">Reject</option>
            <option value="map">Map to Standard</option>
            <option value="unmap">Reverse / Unmap</option>
          </select>

          <select
            value={selectedEntity}
            onChange={(e) => setSelectedEntity(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-700 font-medium text-xs"
          >
            <option value="">All Entities</option>
            <option value="Material">Material</option>
            <option value="StandardizedMaterial">Standard Material</option>
            <option value="MaterialMapping">Material Mapping</option>
            <option value="MatchRun">Match Run</option>
            <option value="MatchCandidate">Match Candidate</option>
          </select>
        </div>

        <button
          onClick={fetchLogs}
          className="inline-flex items-center gap-1.5 px-3 py-2 border border-slate-300 rounded-lg text-slate-600 hover:bg-slate-100 font-medium transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Ledger</span>
        </button>
      </div>

      {/* Audit Log Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-slate-500 flex flex-col items-center gap-2">
            <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
            <span>Reading compliance ledger...</span>
          </div>
        ) : logs.length === 0 ? (
          <div className="p-8">
            <EmptyState
              title="No Audit Records"
              description="No ledger transactions match your current action or entity filters."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase text-[11px]">
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Action</th>
                  <th className="py-3 px-4">Entity Type</th>
                  <th className="py-3 px-4">Authorized User</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4 text-right">Inspection</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                      {new Date(log.created_at).toLocaleString([], { dateStyle: 'short', timeStyle: 'medium' })}
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-mono uppercase font-bold text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-800 border border-slate-200">
                        {log.action}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{log.entity_type}</td>
                    <td className="py-3 px-4 text-slate-700 font-medium">
                      {log.user_name || 'System / Auto'}
                    </td>
                    <td className="py-3 px-4 text-slate-600 max-w-md truncate" title={log.description}>
                      {log.description}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setInspectLog(log)}
                        className="p-1 text-slate-500 hover:text-indigo-600 rounded transition-colors"
                        title="Inspect Log Diff"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Inspect Log Modal */}
      {inspectLog && (
        <Modal
          isOpen={!!inspectLog}
          onClose={() => setInspectLog(null)}
          title={`Audit Transaction Record #${inspectLog.id}`}
          subtitle={`${inspectLog.action.toUpperCase()} on ${inspectLog.entity_type}`}
          maxWidth="lg"
        >
          <div className="space-y-4 text-xs">
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5">
              <div><strong>Description:</strong> {inspectLog.description}</div>
              <div><strong>Personnel:</strong> {inspectLog.user_name || 'System'}</div>
              <div><strong>Date &amp; Time:</strong> {new Date(inspectLog.created_at).toLocaleString()}</div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <span className="font-bold text-slate-700 block mb-1">Old State Values:</span>
                <pre className="font-mono text-[11px] text-slate-600 overflow-x-auto p-2 bg-white rounded border border-slate-200">
                  {JSON.stringify(inspectLog.old_values, null, 2)}
                </pre>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <span className="font-bold text-slate-700 block mb-1">New State Values:</span>
                <pre className="font-mono text-[11px] text-slate-600 overflow-x-auto p-2 bg-white rounded border border-slate-200">
                  {JSON.stringify(inspectLog.new_values, null, 2)}
                </pre>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setInspectLog(null)}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-lg font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
