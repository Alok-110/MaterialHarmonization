import React from 'react';
import { ArrowRight, ShieldCheck, GitMerge, Layers, FileSpreadsheet, ScrollText, ArrowUpRight } from 'lucide-react';

interface LandingPageProps {
  onEnterPortal: () => void;
}

const ENTERPRISES = [
  { code: 'BHEL', name: 'Bharat Heavy Electricals' },
  { code: 'ONGC', name: 'Oil & Natural Gas Corp' },
  { code: 'NTPC', name: 'NTPC Limited' },
  { code: 'IOCL', name: 'Indian Oil Corporation' },
  { code: 'SAIL', name: 'Steel Authority of India' },
  { code: 'GAIL', name: 'GAIL (India) Limited' },
];

const PIPELINE = [
  { step: '01', title: 'Normalization', body: 'Engineering acronyms and abbreviations expanded to a common vocabulary.' },
  { step: '02', title: 'Attribute parsing', body: 'Dimensions, grades, standards and units extracted from free-text descriptions.' },
  { step: '03', title: 'Semantic comparison', body: 'TF-IDF vector similarity measures contextual proximity across catalogs.' },
  { step: '04', title: 'Compatibility check', body: 'Category, unit, grade and dimensional parity validated before scoring.' },
  { step: '05', title: 'Human review', body: 'Reviewers approve or reject mappings with a reversible audit trail.' },
];

export const LandingPage: React.FC<LandingPageProps> = ({ onEnterPortal }) => {
  return (
    <div className="min-h-screen bg-canvas text-ink font-sans">
      {/* Top institutional strip */}
      <div className="border-b border-hairline bg-surface">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-2 text-[11px] text-ink-muted">
          <span className="font-medium">Government of India · Department of Public Enterprises</span>
          <span className="hidden sm:inline">Material code standardization initiative</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="sticky top-0 z-40 border-b border-hairline bg-canvas/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center bg-accent font-display text-lg font-semibold text-ink-inverse">
              M
            </div>
            <div>
              <div className="font-display text-lg font-semibold leading-none">Material Register</div>
              <div className="mt-1 text-[10px] uppercase tracking-[0.16em] text-ink-muted">CPSE Harmonization</div>
            </div>
          </div>
          <button
            onClick={onEnterPortal}
            className="inline-flex items-center gap-2 bg-accent px-4 py-2.5 text-xs font-semibold text-white hover:bg-accent-hover transition-colors"
          >
            Open portal <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </nav>

      {/* Hero — editorial, typography-led */}
      <section className="mx-auto max-w-7xl px-6 pt-16 pb-20 sm:pt-24">
        <div className="max-w-4xl">
          <div className="mb-5 flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.18em] text-accent">
            <span className="h-px w-8 bg-accent" />
            A national material master
          </div>
          <h1 className="font-display text-[clamp(2.75rem,7vw,5.5rem)] font-medium leading-[0.92] tracking-[-0.04em] text-ink">
            One standard<br />for every code.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-ink-secondary sm:text-lg">
            Public sector enterprises historically maintain independent material codes and nomenclature for
            physically identical items. This register links those divergent descriptions to a verified
            standard master — without overwriting the original records.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              onClick={onEnterPortal}
              className="inline-flex min-h-12 items-center gap-2 bg-ink px-6 py-3 text-sm font-semibold text-ink-inverse hover:bg-accent transition-colors"
            >
              Enter the portal <ArrowRight className="h-4 w-4" />
            </button>
            <a
              href="#method"
              className="inline-flex min-h-12 items-center gap-2 border border-hairline px-6 py-3 text-sm font-semibold text-ink hover:bg-surface-hover transition-colors"
            >
              How it works
            </a>
          </div>
        </div>

        {/* Four product principles instead of fake metrics */}
        <div className="mt-16 grid grid-cols-2 gap-px overflow-hidden border border-hairline bg-hairline lg:grid-cols-4">
          {[
            { icon: Layers, label: 'Source records retained', body: 'Original codes and descriptions are never modified.' },
            { icon: GitMerge, label: 'Reversible mappings', body: 'Any link to a standard can be undone with justification.' },
            { icon: ShieldCheck, label: 'Immutable audit trail', body: 'Every approval, rejection and reversal is logged.' },
            { icon: FileSpreadsheet, label: 'Bulk ingestion', body: 'Spreadsheet manifests with column mapping and validation.' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="bg-surface p-5">
                <Icon className="mb-3 h-5 w-5 text-accent" />
                <div className="text-sm font-semibold text-ink">{item.label}</div>
                <p className="mt-1 text-xs leading-relaxed text-ink-secondary">{item.body}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Canonical match demonstration */}
      <section className="border-y border-hairline bg-surface">
        <div className="mx-auto max-w-7xl px-6 py-16">
          <div className="mb-10 max-w-2xl">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-accent">The challenge</p>
            <h2 className="mt-2 font-display text-4xl font-medium tracking-tight text-ink sm:text-5xl">
              Three divergent codes. One physical item.
            </h2>
            <p className="mt-4 text-sm text-ink-secondary">
              The same fastener described three ways across three enterprises — resolved to a single
              canonical standard while preserving each source record.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {[
              { org: 'BHEL', code: 'MAT-101', desc: 'Stainless Steel Hex Bolt M10', grade: '304', size: 'M10 x 50mm', std: 'IS 1364' },
              { org: 'ONGC', code: '50021', desc: 'SS Bolt, 10mm Hex Head', grade: 'SS304', size: '10mm dia x 50mm lg', std: 'IS 1364' },
              { org: 'IOCL', code: 'BOLT-09', desc: 'Stainless Steel Fastener M10', grade: 'AISI 304', size: 'M10', std: 'ASTM A193 B8' },
            ].map((item) => (
              <div key={item.org} className="border border-hairline bg-surface p-5">
                <div className="flex items-center justify-between">
                  <span className="border border-accent-border bg-accent-soft px-2 py-0.5 font-mono text-[11px] font-bold text-accent">
                    {item.org}
                  </span>
                  <span className="font-mono text-[11px] text-ink-muted">{item.code}</span>
                </div>
                <div className="mt-3 font-display text-lg font-semibold leading-snug text-ink">{item.desc}</div>
                <dl className="mt-4 space-y-1.5 text-xs">
                  <div className="flex justify-between gap-2"><dt className="text-ink-muted">Grade</dt><dd className="font-medium text-ink">{item.grade}</dd></div>
                  <div className="flex justify-between gap-2"><dt className="text-ink-muted">Size</dt><dd className="font-medium text-ink">{item.size}</dd></div>
                  <div className="flex justify-between gap-2"><dt className="text-ink-muted">Standard</dt><dd className="font-medium text-ink">{item.std}</dd></div>
                </dl>
              </div>
            ))}
          </div>

          <div className="mt-6 flex items-center gap-3 border border-hairline-strong bg-ink p-6 text-ink-inverse">
            <ScrollText className="h-6 w-6 shrink-0 text-accent" />
            <div className="min-w-0">
              <div className="text-[10px] uppercase tracking-[0.16em] text-ink-inverse/60">Resolved standard</div>
              <div className="mt-1 font-display text-xl font-semibold">
                <span className="font-mono text-accent">STD-FST-00001</span>
                <span className="mx-3 text-ink-inverse/40">·</span>
                Stainless Steel Hexagonal Head Bolt M10 (Grade 304 / IS 1364)
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Method pipeline */}
      <section id="method" className="mx-auto max-w-7xl px-6 py-20">
        <div className="mb-10 max-w-2xl">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-accent">Method</p>
          <h2 className="mt-2 font-display text-4xl font-medium tracking-tight text-ink sm:text-5xl">
            A five-stage matching pipeline.
          </h2>
          <p className="mt-4 text-sm text-ink-secondary">
            Hybrid reasoning combines text normalization, semantic vectors and physical attribute checks,
            followed by human governance.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          {PIPELINE.map((stage) => (
            <div key={stage.step} className="border border-hairline bg-surface p-5">
              <div className="font-display text-3xl font-medium text-accent">{stage.step}</div>
              <h3 className="mt-2 text-sm font-semibold text-ink">{stage.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">{stage.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Enterprises */}
      <section className="border-t border-hairline bg-surface-muted">
        <div className="mx-auto max-w-7xl px-6 py-16">
          <div className="mb-10 max-w-2xl">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-accent">Participating enterprises</p>
            <h2 className="mt-2 font-display text-4xl font-medium tracking-tight text-ink sm:text-5xl">
              Across the public sector.
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-px overflow-hidden border border-hairline bg-hairline sm:grid-cols-3 lg:grid-cols-6">
            {ENTERPRISES.map((org) => (
              <div key={org.code} className="bg-surface p-5 text-center">
                <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center border border-hairline font-mono text-xs font-bold text-ink">
                  {org.code}
                </div>
                <div className="text-xs font-semibold text-ink">{org.name}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="flex flex-col items-start justify-between gap-6 border border-hairline bg-ink p-8 text-ink-inverse sm:flex-row sm:items-center sm:p-12">
          <div className="max-w-xl">
            <h2 className="font-display text-3xl font-medium tracking-tight sm:text-4xl">
              Begin harmonizing material codes.
            </h2>
            <p className="mt-3 text-sm text-ink-inverse/70">
              Sign in with a demo account to explore the dashboard, matching engine and review queue.
            </p>
          </div>
          <button
            onClick={onEnterPortal}
            className="inline-flex min-h-12 shrink-0 items-center gap-2 bg-accent px-6 py-3 text-sm font-semibold text-white hover:bg-accent-hover transition-colors"
          >
            Open portal <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-hairline bg-surface">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-6 py-8 text-xs text-ink-muted sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center bg-accent font-display text-sm font-semibold text-ink-inverse">M</div>
            <span>CPSE Material Harmonization Portal · National master repository</span>
          </div>
          <button onClick={onEnterPortal} className="font-semibold text-ink hover:text-accent">
            Sign in to portal
          </button>
        </div>
      </footer>
    </div>
  );
};
