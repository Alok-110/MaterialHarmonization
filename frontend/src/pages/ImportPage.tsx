import React, { useState, useEffect, useRef } from 'react';
import {
  UploadCloud, FileSpreadsheet, CheckCircle2, AlertCircle, ArrowRight,
  RefreshCw, Check, AlertTriangle, Layers, Clock, FileText, Download
} from 'lucide-react';
import { materialsAPI, organizationsAPI } from '../services/api';
import { Organization, ImportHistory } from '../types';
import { StatusBadge } from '../components/common/Badge';

export const ImportPage: React.FC = () => {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [selectedOrg, setSelectedOrg] = useState<number | ''>('');
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [importing, setImporting] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3>(1); // 1: Upload, 2: Column Mapping & Preview, 3: Completed Summary

  // Preview & Mapping State
  const [columns, setColumns] = useState<string[]>([]);
  const [previewRows, setPreviewRows] = useState<any[]>([]);
  const [totalRows, setTotalRows] = useState(0);
  const [columnMapping, setColumnMapping] = useState<Record<string, string>>({
    material_code: '',
    description: '',
    material_grade: '',
    dimensions: '',
    manufacturer: '',
    brand: '',
    hsn_code: '',
  });

  // History & Summary State
  const [importResult, setImportResult] = useState<ImportHistory | null>(null);
  const [history, setHistory] = useState<ImportHistory[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchInit = async () => {
    try {
      const orgs = await organizationsAPI.list();
      setOrganizations(orgs);
      if (orgs.length > 0) setSelectedOrg(orgs[0].id);
      loadHistory();
    } catch (err) {
      console.error(err);
    }
  };

  const loadHistory = async () => {
    setLoadingHistory(true);
    try {
      const hist = await materialsAPI.getImportHistory();
      setHistory(hist);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    fetchInit();
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setErrorMsg(null);
    }
  };

  const handleUploadPreview = async () => {
    if (!file) {
      setErrorMsg('Please select a CSV or Excel file.');
      return;
    }
    if (!selectedOrg) {
      setErrorMsg('Please select target CPSE organization.');
      return;
    }

    setUploading(true);
    setErrorMsg(null);

    try {
      const data = await materialsAPI.uploadPreview(file);
      setColumns(data.columns);
      setPreviewRows(data.preview);
      setTotalRows(data.total_rows);

      // Auto-map columns using smart fuzzy match
      const autoMap: Record<string, string> = {
        material_code: '',
        description: '',
        material_grade: '',
        dimensions: '',
        manufacturer: '',
        brand: '',
        hsn_code: '',
      };

      data.columns.forEach((col) => {
        const lower = col.toLowerCase().replace(/[\s_-]+/g, '');
        if (lower.includes('code') || lower.includes('matcode') || lower.includes('itemcode') || lower.includes('partno')) {
          if (!autoMap.material_code) autoMap.material_code = col;
        } else if (lower.includes('desc') || lower.includes('itemname') || lower.includes('materialname')) {
          if (!autoMap.description) autoMap.description = col;
        } else if (lower.includes('grade') || lower.includes('spec') || lower.includes('standard')) {
          if (!autoMap.material_grade) autoMap.material_grade = col;
        } else if (lower.includes('dim') || lower.includes('size') || lower.includes('rating')) {
          if (!autoMap.dimensions) autoMap.dimensions = col;
        } else if (lower.includes('mfr') || lower.includes('manufacturer') || lower.includes('make')) {
          if (!autoMap.manufacturer) autoMap.manufacturer = col;
        } else if (lower.includes('brand')) {
          if (!autoMap.brand) autoMap.brand = col;
        } else if (lower.includes('hsn')) {
          if (!autoMap.hsn_code) autoMap.hsn_code = col;
        }
      });

      setColumnMapping(autoMap);
      setStep(2);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.error || 'Failed to parse file preview.');
    } finally {
      setUploading(false);
    }
  };

  const handleExecuteImport = async () => {
    if (!file || !selectedOrg) return;
    if (!columnMapping.material_code || !columnMapping.description) {
      setErrorMsg('Material Code and Description columns must be mapped.');
      return;
    }

    setImporting(true);
    setErrorMsg(null);

    try {
      const res = await materialsAPI.executeImport({
        file,
        organization_id: Number(selectedOrg),
        column_mapping: columnMapping,
      });
      setImportResult(res);
      setStep(3);
      loadHistory();
    } catch (err: any) {
      setErrorMsg(err.response?.data?.error || 'Import execution failed.');
    } finally {
      setImporting(false);
    }
  };

  const resetWorkflow = () => {
    setFile(null);
    setPreviewRows([]);
    setColumns([]);
    setImportResult(null);
    setStep(1);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-lg font-bold text-slate-900">Excel / CSV Material Catalog Ingestion</h2>
        <p className="text-xs text-slate-500">
          Upload heterogeneous CPSE spreadsheet catalogs, automatically map columns, validate duplicate codes, and ingest
        </p>
      </div>

      {/* Stepper Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-3 text-xs font-semibold">
        <div
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg ${
            step === 1 ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
          }`}
        >
          <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${step === 1 ? 'bg-blue-500 text-white' : 'bg-slate-300 text-slate-700'}`}>1</span>
          <span>Upload File & Select CPSE</span>
        </div>
        <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
        <div
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg ${
            step === 2 ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
          }`}
        >
          <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${step === 2 ? 'bg-blue-500 text-white' : 'bg-slate-300 text-slate-700'}`}>2</span>
          <span>Map Columns & Preview Records</span>
        </div>
        <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
        <div
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg ${
            step === 3 ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
          }`}
        >
          <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${step === 3 ? 'bg-emerald-500 text-white' : 'bg-slate-300 text-slate-700'}`}>3</span>
          <span>Import Summary</span>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* STEP 1: Upload File & Target CPSE */}
      {step === 1 && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs max-w-2xl space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1.5">
              Target Public Sector Enterprise (CPSE) <span className="text-rose-500">*</span>
            </label>
            <select
              value={selectedOrg}
              onChange={(e) => setSelectedOrg(Number(e.target.value))}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 font-medium"
            >
              {organizations.map((org) => (
                <option key={org.id} value={org.id}>
                  {org.name} ({org.code})
                </option>
              ))}
            </select>
            <p className="text-[11px] text-slate-500 mt-1">
              Imported items will be attributed to this organization master catalog.
            </p>
          </div>

          {/* Drag & Drop File Zone */}
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1.5">
              Select Manifest File (.xlsx, .xls, .csv) <span className="text-rose-500">*</span>
            </label>
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-xl p-8 text-center bg-slate-50/50 hover:bg-blue-50/20 transition-all cursor-pointer"
            >
              <FileSpreadsheet className="w-10 h-10 text-blue-600 mx-auto mb-2" />
              {file ? (
                <div>
                  <div className="text-xs font-bold text-slate-800">{file.name}</div>
                  <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                    {(file.size / 1024).toFixed(1)} KB • Click to choose different file
                  </div>
                </div>
              ) : (
                <div>
                  <div className="text-xs font-semibold text-slate-700">Click to upload or drag & drop</div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    Supports Microsoft Excel (.xlsx/.xls) or Comma-Separated Values (.csv) up to 50MB
                  </div>
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              onClick={handleUploadPreview}
              disabled={uploading || !file}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg text-xs font-bold shadow-md shadow-blue-600/20 transition-all flex items-center gap-2 cursor-pointer"
            >
              {uploading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Analyzing Manifest Structure...</span>
                </>
              ) : (
                <>
                  <span>Proceed to Column Mapping</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: Column Mapping & Data Preview */}
      {step === 2 && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Configure Spreadsheet Field Mappings</h3>
                <p className="text-xs text-slate-500">
                  Detected {columns.length} columns and {totalRows} records in {file?.name}
                </p>
              </div>
              <button
                onClick={() => setStep(1)}
                className="text-xs font-semibold text-slate-600 hover:text-slate-900 border border-slate-300 px-3 py-1.5 rounded-lg"
              >
                Back to File Selection
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
              {/* Material Code */}
              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  Material Code <span className="text-rose-500">*</span>
                </label>
                <select
                  value={columnMapping.material_code}
                  onChange={(e) => setColumnMapping({ ...columnMapping, material_code: e.target.value })}
                  className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg font-medium text-xs focus:border-blue-600"
                >
                  <option value="">Select Column</option>
                  {columns.map((col) => (
                    <option key={col} value={col}>{col}</option>
                  ))}
                </select>
              </div>

              {/* Description */}
              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  Description <span className="text-rose-500">*</span>
                </label>
                <select
                  value={columnMapping.description}
                  onChange={(e) => setColumnMapping({ ...columnMapping, description: e.target.value })}
                  className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg font-medium text-xs focus:border-blue-600"
                >
                  <option value="">Select Column</option>
                  {columns.map((col) => (
                    <option key={col} value={col}>{col}</option>
                  ))}
                </select>
              </div>

              {/* Material Grade */}
              <div>
                <label className="block font-medium text-slate-700 mb-1">Material Grade / Standard</label>
                <select
                  value={columnMapping.material_grade}
                  onChange={(e) => setColumnMapping({ ...columnMapping, material_grade: e.target.value })}
                  className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                >
                  <option value="">(Optional) Select Column</option>
                  {columns.map((col) => (
                    <option key={col} value={col}>{col}</option>
                  ))}
                </select>
              </div>

              {/* Dimensions */}
              <div>
                <label className="block font-medium text-slate-700 mb-1">Dimensions / Size</label>
                <select
                  value={columnMapping.dimensions}
                  onChange={(e) => setColumnMapping({ ...columnMapping, dimensions: e.target.value })}
                  className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                >
                  <option value="">(Optional) Select Column</option>
                  {columns.map((col) => (
                    <option key={col} value={col}>{col}</option>
                  ))}
                </select>
              </div>

              {/* Manufacturer */}
              <div>
                <label className="block font-medium text-slate-700 mb-1">Manufacturer</label>
                <select
                  value={columnMapping.manufacturer}
                  onChange={(e) => setColumnMapping({ ...columnMapping, manufacturer: e.target.value })}
                  className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                >
                  <option value="">(Optional) Select Column</option>
                  {columns.map((col) => (
                    <option key={col} value={col}>{col}</option>
                  ))}
                </select>
              </div>

              {/* Brand */}
              <div>
                <label className="block font-medium text-slate-700 mb-1">Brand</label>
                <select
                  value={columnMapping.brand}
                  onChange={(e) => setColumnMapping({ ...columnMapping, brand: e.target.value })}
                  className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                >
                  <option value="">(Optional) Select Column</option>
                  {columns.map((col) => (
                    <option key={col} value={col}>{col}</option>
                  ))}
                </select>
              </div>

              {/* HSN Code */}
              <div>
                <label className="block font-medium text-slate-700 mb-1">HSN Code</label>
                <select
                  value={columnMapping.hsn_code}
                  onChange={(e) => setColumnMapping({ ...columnMapping, hsn_code: e.target.value })}
                  className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                >
                  <option value="">(Optional) Select Column</option>
                  {columns.map((col) => (
                    <option key={col} value={col}>{col}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="pt-2 text-[11px] text-slate-500 italic">
              Note: Any unmapped columns will be automatically stored as category-specific structured technical specifications.
            </div>
          </div>

          {/* Record Preview Table */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs font-semibold">
              <span className="text-slate-800">Preview (First {previewRows.length} Rows)</span>
              <span className="text-blue-600 font-mono">Total {totalRows} records ready</span>
            </div>

            <div className="overflow-x-auto max-h-72">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100/70 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                    <th className="py-2.5 px-3">#</th>
                    {columns.map((c) => (
                      <th key={c} className="py-2.5 px-3 whitespace-nowrap">
                        {c}
                        {c === columnMapping.material_code && (
                          <span className="ml-1 text-[10px] text-blue-600 font-bold">(Code)</span>
                        )}
                        {c === columnMapping.description && (
                          <span className="ml-1 text-[10px] text-emerald-600 font-bold">(Desc)</span>
                        )}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {previewRows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/60">
                      <td className="py-2 px-3 text-slate-400 font-mono">{idx + 1}</td>
                      {columns.map((c) => (
                        <td key={c} className="py-2 px-3 text-slate-700 whitespace-nowrap max-w-xs truncate">
                          {String(row[c] || '—')}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <span className="text-xs text-slate-500">
                Duplicates within the target organization will be identified and isolated.
              </span>
              <button
                onClick={handleExecuteImport}
                disabled={importing || !columnMapping.material_code || !columnMapping.description}
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-md transition-all flex items-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {importing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Executing Database Import...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Confirm & Import Records</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 3: Ingestion Summary */}
      {step === 3 && importResult && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs max-w-2xl space-y-6">
          <div className="text-center py-4">
            <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto mb-3">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Manifest Processing Completed</h3>
            <p className="text-xs text-slate-500 mt-1">
              File: <span className="font-mono font-semibold">{importResult.file_name}</span> for {importResult.organization_name}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
              <div className="text-lg font-bold text-slate-900">{importResult.total_rows}</div>
              <div className="text-[11px] text-slate-500 font-semibold">Total Rows</div>
            </div>
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
              <div className="text-lg font-bold text-emerald-700">{importResult.successful_rows}</div>
              <div className="text-[11px] text-emerald-800 font-semibold">Successfully Ingested</div>
            </div>
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg">
              <div className="text-lg font-bold text-rose-700">{importResult.failed_rows + importResult.duplicate_rows}</div>
              <div className="text-[11px] text-rose-800 font-semibold">Rejected / Duplicates</div>
            </div>
          </div>

          {importResult.error_details && importResult.error_details.length > 0 && (
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-2">
              <div className="font-bold text-slate-800">Validation Notice / Row Discrepancies:</div>
              <div className="max-h-40 overflow-y-auto space-y-1 text-slate-600 font-mono text-[11px]">
                {importResult.error_details.map((err, i) => (
                  <div key={i} className="text-rose-600">
                    Row {err.row}: {err.error} {err.code ? `(${err.code})` : ''}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={resetWorkflow}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold"
            >
              Import Another Manifest
            </button>
          </div>
        </div>
      )}

      {/* Historical Import Log */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden mt-8">
        <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs font-semibold">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-500" />
            <span className="text-slate-800">Historical CPSE Ingestion Audits</span>
          </div>
          <button
            onClick={loadHistory}
            className="text-blue-600 hover:text-blue-800 flex items-center gap-1 font-medium"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingHistory ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        {history.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">
            No historical manifests found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100/60 border-b border-slate-200 text-slate-600 font-semibold uppercase text-[11px]">
                  <th className="py-2.5 px-4">File Name</th>
                  <th className="py-2.5 px-4">Enterprise</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4 text-center">Total Rows</th>
                  <th className="py-2.5 px-4 text-center">Successful</th>
                  <th className="py-2.5 px-4 text-center">Duplicates / Errors</th>
                  <th className="py-2.5 px-4">Import Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {history.map((h) => (
                  <tr key={h.id} className="hover:bg-slate-50/60">
                    <td className="py-2.5 px-4 font-semibold text-slate-800">{h.file_name}</td>
                    <td className="py-2.5 px-4 font-mono font-medium text-slate-700">{h.organization_name}</td>
                    <td className="py-2.5 px-4">
                      <StatusBadge status={h.status} />
                    </td>
                    <td className="py-2.5 px-4 text-center font-mono font-semibold text-slate-700">{h.total_rows}</td>
                    <td className="py-2.5 px-4 text-center font-mono text-emerald-600 font-semibold">{h.successful_rows}</td>
                    <td className="py-2.5 px-4 text-center font-mono text-rose-600">{h.duplicate_rows + h.failed_rows}</td>
                    <td className="py-2.5 px-4 text-slate-500 font-mono text-[11px]">
                      {new Date(h.created_at).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
