import React, { useEffect, useState } from 'react';
import {
  ArrowDownToLine,
  ArrowRight,
  Building2,
  Clock3,
  FileSpreadsheet,
  GitMerge,
  Layers3,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import { analyticsAPI } from '../services/api';
import { DashboardSummary } from '../types';
import { NavTab } from '../components/layout/Sidebar';
import { StatusBadge } from '../components/common/Badge';

interface DashboardPageProps {
  onNavigate: (tab: NavTab) => void;
}

const CHART_COLORS = ['#6f2025', '#a2473d', '#c28a63', '#d5b69a', '#8a8478', '#b7a78e', '#67746b'];
const numberFormat = new Intl.NumberFormat('en-IN');

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboard = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await analyticsAPI.getDashboardSummary();
      setData(res);
    } catch (err: any) {
      setError(err.message || 'Failed to load executive dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3 text-ink-secondary">
        <div className="w-7 h-7 border-2 border-accent border-t-transparent rounded-full animate-spin" />
        <div className="text-xs">Loading the enterprise register…</div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-6 bg-rose-50 border border-rose-300 text-rose-900 text-sm">
        <div className="font-bold mb-1">The overview could not be loaded</div>
        <p className="text-xs mb-3 text-rose-800">{error || 'Dashboard data is unavailable.'}</p>
        <button
          onClick={fetchDashboard}
          className="px-3.5 py-2 bg-accent text-white text-xs font-bold hover:bg-accent-hover"
        >
          Try again
        </button>
      </div>
    );
  }

  const orgChartData = data.organization_stats.map((org) => ({
    name: org.code,
    Total: org.total_materials,
    Harmonized: org.mapped_materials,
    Rate: org.harmonization_rate,
  }));

  const categoryChartData = data.category_stats
    .filter((cat) => cat.material_count > 0)
    .map((cat) => ({
      name: cat.name.length > 15 ? cat.name.substring(0, 15) + '...' : cat.name,
      value: cat.material_count,
    }));

  return (
    <div className="space-y-5 sm:space-y-7">
      <section className="flex flex-col xl:flex-row xl:items-end xl:justify-between gap-5 pb-5 border-b border-hairline">
        <div className="max-w-3xl">
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] font-bold text-accent mb-3">
            <span className="w-6 border-t border-accent" />
            Material harmonization · National register
          </div>
          <h1 className="dashboard-title text-ink max-w-3xl">
            Many codes.<br className="hidden sm:block" /> One clearer standard.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-secondary">
            A working view of source inventories, verified standards, and the decisions connecting them across public enterprises.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href={analyticsAPI.downloadCatalogCSVUrl()}
            download
            className="inline-flex min-h-10 items-center justify-center gap-2 border border-hairline px-3.5 py-2 text-xs font-semibold text-ink hover:bg-surface-muted transition-colors"
          >
            <ArrowDownToLine className="w-4 h-4" />
            Export catalog
          </a>
          <button
            type="button"
            onClick={() => onNavigate('matching')}
            className="inline-flex min-h-10 items-center justify-center gap-2 bg-accent px-3.5 py-2 text-xs font-semibold text-white hover:bg-accent-hover transition-colors"
          >
            Review matches
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      <section aria-label="Register summary" className="grid grid-cols-2 xl:grid-cols-4 border-y border-hairline divide-x divide-y sm:divide-y-0 divide-hairline bg-surface">
        {[
          { label: 'Enterprises', value: data.total_cpses, note: 'Participating CPSEs', icon: Building2 },
          { label: 'Source records', value: data.total_materials, note: 'Original codes retained', icon: Layers3 },
          { label: 'Standard materials', value: data.total_standardized, note: 'Canonical entries', icon: GitMerge },
          { label: 'Potential matches', value: data.potential_duplicates, note: 'Awaiting assessment', icon: RefreshCw },
        ].map((metric, index) => {
          const Icon = metric.icon;
          return (
            <div key={metric.label} className={`min-w-0 px-4 py-4 sm:px-5 sm:py-5 ${index > 1 ? 'xl:border-l' : ''} border-hairline`}>
              <div className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.12em] text-ink-muted font-bold">
                <span>{metric.label}</span>
                <Icon className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
              </div>
              <div className="metric-value mt-3 text-ink">{numberFormat.format(metric.value)}</div>
              <p className="mt-1.5 text-[11px] text-ink-secondary truncate">{metric.note}</p>
            </div>
          );
        })}
      </section>

      <section className="dashboard-grid">
        <div className="dashboard-panel min-w-0 p-4 sm:p-5">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 pb-4 border-b border-hairline-subtle">
            <div>
              <p className="text-[10px] uppercase tracking-[0.16em] text-accent font-bold">Coverage</p>
              <h2 className="font-display text-2xl sm:text-3xl leading-tight text-ink">Harmonization progress</h2>
              <p className="mt-1 text-xs text-ink-secondary">Share of source records linked to an approved standard.</p>
            </div>
            <div className="sm:text-right shrink-0">
              <span className="font-display text-4xl text-accent tabular-nums">{data.harmonization_progress_pct}%</span>
              <span className="ml-2 text-[10px] uppercase tracking-wider text-ink-muted">mapped</span>
            </div>
          </div>
          <div
            className="mt-5 h-3 w-full bg-surface-muted border border-hairline-subtle"
            role="progressbar"
            aria-label="Harmonization progress"
            aria-valuenow={Math.min(data.harmonization_progress_pct, 100)}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full bg-accent transition-[width] duration-500"
              style={{ width: `${Math.min(Math.max(data.harmonization_progress_pct, 0), 100)}%` }}
            />
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-4">
            {[
              { label: 'Approved', value: data.approved_mappings, color: 'bg-emerald-700' },
              { label: 'Pending', value: data.pending_mappings, color: 'bg-amber-600' },
              { label: 'Rejected', value: data.rejected_mappings, color: 'bg-rose-700' },
            ].map((item) => (
              <div key={item.label} className="flex items-start gap-2 min-w-0">
                <span className={`w-2 h-2 mt-1 shrink-0 ${item.color}`} />
                <div className="min-w-0">
                  <div className="text-sm font-bold text-ink tabular-nums">{numberFormat.format(item.value)}</div>
                  <div className="text-[10px] text-ink-muted">{item.label} mappings</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="dashboard-panel min-w-0 p-4 sm:p-5 flex flex-col">
          <div className="flex items-start justify-between gap-3 pb-3 border-b border-hairline-subtle">
            <div>
              <p className="text-[10px] uppercase tracking-[0.16em] text-accent font-bold">Distribution</p>
              <h2 className="font-display text-2xl sm:text-3xl leading-tight text-ink">By category</h2>
              <p className="mt-1 text-xs text-ink-secondary">Source material volume.</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('materials')}
              className="p-2 text-ink-secondary hover:text-accent hover:bg-accent-soft"
              aria-label="Browse materials"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="h-52 w-full mt-2">
            {categoryChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categoryChartData} cx="50%" cy="48%" innerRadius={48} outerRadius={74} paddingAngle={2} dataKey="value">
                    {categoryChartData.map((_, index) => (
                      <Cell key={`category-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#fffdf8', border: '1px solid #d8cdbd', borderRadius: '2px', color: '#29221e', fontSize: '11px' }} />
                  <Legend wrapperStyle={{ fontSize: '10px' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-ink-muted">No category data recorded.</div>
            )}
          </div>
        </div>
      </section>

      <section className="dashboard-grid">
        <div className="dashboard-panel min-w-0 p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3 pb-3 border-b border-hairline-subtle">
            <div>
              <p className="text-[10px] uppercase tracking-[0.16em] text-accent font-bold">Enterprise inventory</p>
              <h2 className="font-display text-2xl sm:text-3xl leading-tight text-ink">Records &amp; standards</h2>
              <p className="mt-1 text-xs text-ink-secondary">Catalogued and harmonized material counts by organization.</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('organizations')}
              className="p-2 text-ink-secondary hover:text-accent hover:bg-accent-soft"
              aria-label="View enterprise directory"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="h-64 w-full mt-3">
            {orgChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={orgChartData} margin={{ top: 8, right: 6, left: -20, bottom: 0 }} barGap={4}>
                  <CartesianGrid vertical={false} stroke="#e8dfd2" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#675e56' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: '#675e56' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#fffdf8', border: '1px solid #d8cdbd', borderRadius: '2px', color: '#29221e', fontSize: '11px' }} />
                  <Bar dataKey="Total" fill="#c9bca9" name="Source records" />
                  <Bar dataKey="Harmonized" fill="#6f2025" name="Harmonized" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-ink-muted">No enterprise inventory data recorded.</div>
            )}
          </div>
        </div>

        <div className="dashboard-panel min-w-0 p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3 pb-3 border-b border-hairline-subtle">
            <div>
              <p className="text-[10px] uppercase tracking-[0.16em] text-accent font-bold">Recent activity</p>
              <h2 className="font-display text-2xl sm:text-3xl leading-tight text-ink">Import register</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('import')}
              className="inline-flex items-center gap-1.5 px-2 py-1.5 text-[11px] font-semibold text-accent hover:bg-accent-soft"
            >
              New import <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {data.recent_imports?.length ? (
            <div className="divide-y divide-hairline-subtle">
              {data.recent_imports.map((imp) => (
                <div key={imp.id} className="py-3 flex items-start justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <div className="font-semibold text-ink truncate">{imp.file_name}</div>
                    <div className="mt-1 text-[10px] text-ink-secondary">
                      {imp.organization_name} · {numberFormat.format(imp.successful_rows)} of {numberFormat.format(imp.total_rows)} rows
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <StatusBadge status={imp.status} />
                    <div className="text-[10px] text-ink-muted mt-1">
                      {new Date(imp.created_at).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-xs text-ink-muted">No spreadsheet imports recorded yet.</div>
          )}
        </div>
      </section>

      <section className="dashboard-panel p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-hairline-subtle">
          <div>
            <p className="text-[10px] uppercase tracking-[0.16em] text-accent font-bold">Governance</p>
            <h2 className="font-display text-2xl sm:text-3xl leading-tight text-ink">Latest ledger entries</h2>
            <p className="mt-1 text-xs text-ink-secondary">A trace of recent changes to the material register.</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('audit-logs')}
            className="inline-flex items-center gap-1.5 px-2 py-1.5 text-[11px] font-semibold text-accent hover:bg-accent-soft"
          >
            Open ledger <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        {data.recent_audit?.length ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-x-5">
            {data.recent_audit.slice(0, 6).map((log) => (
              <div key={log.id} className="py-3 border-b border-hairline-subtle min-w-0">
                <div className="flex items-center gap-2 text-[10px] uppercase tracking-wider text-ink-muted">
                  <Clock3 className="w-3.5 h-3.5" />
                  <span>{new Date(log.created_at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</span>
                </div>
                <div className="mt-1.5 text-xs font-bold text-ink capitalize">{log.action}: {log.entity_type}</div>
                <p className="mt-1 text-[11px] leading-relaxed text-ink-secondary line-clamp-2">{log.description}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-8 text-center text-xs text-ink-muted flex items-center justify-center gap-2">
            <ShieldCheck className="w-4 h-4" />
            No audit activity recorded yet.
          </div>
        )}
      </section>
    </div>
  );
};
