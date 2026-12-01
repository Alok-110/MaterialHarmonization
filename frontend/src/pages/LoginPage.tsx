import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Lock, User, AlertCircle, ArrowRight, Building2, Home } from 'lucide-react';

interface LoginPageProps {
  onGoHome?: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onGoHome }) => {
  const { login } = useAuth();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('Admin@1234');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login({ username, password });
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Invalid username or password.');
    } finally {
      setLoading(false);
    }
  };

  const setDemoAccount = (u: string) => {
    setUsername(u);
    setPassword('Admin@1234');
  };

  return (
    <div className="min-h-screen bg-canvas text-ink font-sans">
      {/* Top strip */}
      <div className="border-b border-hairline bg-surface">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-2 text-[11px] text-ink-muted">
          <span className="font-medium">Government of India · Department of Public Enterprises</span>
          {onGoHome && (
            <button
              onClick={onGoHome}
              className="inline-flex items-center gap-1.5 font-semibold text-ink hover:text-accent"
            >
              <Home className="h-3.5 w-3.5" /> Back
            </button>
          )}
        </div>
      </div>

      <div className="mx-auto grid min-h-[calc(100vh-37px)] max-w-6xl gap-10 px-6 py-12 lg:grid-cols-2 lg:items-center">
        {/* Left — editorial intro */}
        <div className="hidden lg:block">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center bg-accent font-display text-2xl font-semibold text-ink-inverse">
              M
            </div>
            <div>
              <div className="font-display text-xl font-semibold leading-none">Material Register</div>
              <div className="mt-1.5 text-[10px] uppercase tracking-[0.16em] text-ink-muted">CPSE Harmonization Portal</div>
            </div>
          </div>
          <h1 className="font-display text-[clamp(2.5rem,5vw,4rem)] font-medium leading-[0.95] tracking-[-0.04em] text-ink">
            Sign in to<br />the register.
          </h1>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-ink-secondary">
            Access the unified material master, equivalence analysis and governance review queue.
            Source records are never overwritten.
          </p>
          <div className="mt-8 space-y-3">
            {[
              'Role-based access across administrators, reviewers and enterprise managers.',
              'Reversible standard mappings with immutable audit trail.',
              'Spreadsheet ingestion with column mapping and validation.',
            ].map((line) => (
              <div key={line} className="flex items-start gap-2.5 text-xs text-ink-secondary">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 bg-accent" />
                <span>{line}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right — login form */}
        <div className="lg:pl-10">
          <div className="border border-hairline bg-surface p-8">
            <div className="mb-6 flex items-center gap-3 lg:hidden">
              <div className="flex h-10 w-10 items-center justify-center bg-accent font-display text-lg font-semibold text-ink-inverse">
                M
              </div>
              <div className="font-display text-base font-semibold">Material Register</div>
            </div>

            <h2 className="font-display text-2xl font-semibold text-ink">Sign in</h2>
            <p className="mt-1 text-xs text-ink-secondary">
              Enter your credentials to access the harmonization portal.
            </p>

            {error && (
              <div className="mt-5 flex items-center gap-2 border border-danger-border bg-danger-soft p-3 text-xs font-medium text-danger">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink">Username</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full border border-hairline bg-surface py-2.5 pl-9 pr-3 text-sm text-ink focus:border-accent focus:outline-none"
                    placeholder="Enter username"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full border border-hairline bg-surface py-2.5 pl-9 pr-3 text-sm text-ink focus:border-accent focus:outline-none"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 bg-accent py-2.5 text-sm font-semibold text-white hover:bg-accent-hover transition-colors disabled:opacity-70"
              >
                {loading ? (
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                ) : (
                  <>
                    Sign in <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            {/* Demo accounts */}
            <div className="mt-6 border-t border-hairline pt-5">
              <div className="mb-2.5 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                <span>Demo accounts</span>
                <span className="text-accent">click to select</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { u: 'admin', label: 'Administrator', desc: 'Full access', icon: null },
                  { u: 'reviewer', label: 'Reviewer', desc: 'Approval authority', icon: null },
                  { u: 'bhel_mgr', label: 'BHEL Manager', desc: 'Store inventory', icon: Building2 },
                  { u: 'ongc_mgr', label: 'ONGC Manager', desc: 'Store inventory', icon: Building2 },
                ].map((acc) => (
                  <button
                    key={acc.u}
                    type="button"
                    onClick={() => setDemoAccount(acc.u)}
                    className={`border p-2.5 text-left text-xs transition-colors ${
                      username === acc.u
                        ? 'border-accent bg-accent-soft text-ink'
                        : 'border-hairline bg-surface text-ink hover:bg-surface-hover'
                    }`}
                  >
                    <div className="flex items-center gap-1 font-semibold">
                      {acc.icon && <acc.icon className="h-3 w-3 text-accent" />}
                      {acc.label}
                    </div>
                    <div className="mt-0.5 text-[10px] text-ink-muted">{acc.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-center gap-2 text-xs text-ink-muted">
            <ShieldCheck className="h-4 w-4 text-accent" />
            <span>Role-based access control · audit compliant</span>
          </div>
        </div>
      </div>
    </div>
  );
};
