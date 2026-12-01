import React from 'react';
import {
  LayoutDashboard,
  Layers,
  UploadCloud,
  Sparkles,
  CheckCircle2,
  GitMerge,
  Building2,
  ShieldAlert,
  LogOut,
  Home,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export type NavTab =
  | 'dashboard'
  | 'materials'
  | 'import'
  | 'matching'
  | 'harmonization'
  | 'reviews'
  | 'organizations'
  | 'audit-logs';

interface SidebarProps {
  currentTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  pendingReviewsCount?: number;
  onGoHome?: () => void;
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onTabChange,
  pendingReviewsCount = 0,
  onGoHome,
  isOpen = false,
  onClose,
}) => {
  const { user, logout } = useAuth();

  const navItems = [
    {
      id: 'dashboard' as NavTab,
      label: 'Executive Dashboard',
      icon: LayoutDashboard,
      badge: null,
    },
    {
      id: 'materials' as NavTab,
      label: 'CPSE Material Master',
      icon: Layers,
      badge: null,
    },
    {
      id: 'import' as NavTab,
      label: 'Excel / CSV Import',
      icon: UploadCloud,
      badge: null,
    },
    {
      id: 'matching' as NavTab,
      label: 'AI Matching Engine',
      icon: Sparkles,
      badge: null,
      badgeColor: '',
    },
    {
      id: 'harmonization' as NavTab,
      label: 'Standardized Master',
      icon: GitMerge,
      badge: null,
    },
    {
      id: 'reviews' as NavTab,
      label: 'Review & Approvals',
      icon: CheckCircle2,
      badge: pendingReviewsCount > 0 ? pendingReviewsCount.toString() : null,
      badgeColor: 'bg-amber-500 text-white font-bold',
    },
    {
      id: 'organizations' as NavTab,
      label: 'CPSE Enterprises',
      icon: Building2,
      badge: null,
    },
    {
      id: 'audit-logs' as NavTab,
      label: 'Compliance & Audit',
      icon: ShieldAlert,
      badge: null,
    },
  ];

  return (
    <aside className={`portal-sidebar flex flex-col shrink-0 select-none ${isOpen ? 'is-open' : ''}`}>
      <div className="flex items-center justify-between px-5 py-5 border-b border-hairline-subtle">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 flex items-center justify-center bg-accent text-ink-inverse font-display text-lg font-semibold shrink-0">
            M
          </div>
          <div className="min-w-0">
            <div className="font-display text-[19px] font-semibold leading-none text-ink truncate">
              Material Register
            </div>
            <div className="text-[10px] uppercase tracking-[0.14em] text-ink-muted mt-1.5 truncate">
              Department of Public Enterprises
            </div>
          </div>
        </div>
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="lg:hidden p-2 text-ink-secondary hover:bg-surface-muted"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav aria-label="Main navigation" className="flex-1 py-5 px-3 overflow-y-auto">
        <p className="px-3 pb-2 text-[10px] font-bold tracking-[0.16em] text-ink-muted uppercase">
          Workspaces
        </p>
        <div className="space-y-1">
          {navItems.map((item, index) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <React.Fragment key={item.id}>
                {index === 5 && (
                  <p className="px-3 pt-5 pb-2 text-[10px] font-bold tracking-[0.16em] text-ink-muted uppercase">
                    Governance
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 text-left text-xs transition-colors ${
                    isActive
                      ? 'bg-accent-soft text-accent font-bold border-l-2 border-accent'
                      : 'text-ink-secondary hover:bg-surface-muted hover:text-ink border-l-2 border-transparent'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label.replace('Executive ', '').replace('CPSE ', '')}</span>
                  </span>
                  {item.id === 'reviews' && pendingReviewsCount > 0 && (
                    <span className="min-w-5 h-5 px-1 flex items-center justify-center bg-accent text-white text-[10px] font-bold rounded-full">
                      {pendingReviewsCount}
                    </span>
                  )}
                </button>
              </React.Fragment>
            );
          })}
        </div>

        {onGoHome && (
          <div className="mt-5 pt-3 border-t border-hairline-subtle">
            <button
              type="button"
              onClick={onGoHome}
              className="w-full flex items-center gap-3 px-3 py-2.5 text-xs text-ink-muted hover:bg-surface-muted hover:text-ink transition-colors"
            >
              <Home className="w-4 h-4" />
              <span>Public information</span>
            </button>
          </div>
        )}
      </nav>

      <div className="px-5 py-4 border-t border-hairline-subtle">
        <div className="text-[10px] uppercase tracking-[0.14em] text-ink-muted">Active scope</div>
        <div className="mt-1 text-xs font-semibold text-ink truncate">
          {user?.organization_name || 'All enterprises'}
        </div>
        <div className="mt-4 pt-4 border-t border-hairline-subtle flex items-center gap-2.5">
          <div className="w-8 h-8 flex items-center justify-center bg-surface-muted text-accent font-bold text-xs shrink-0">
            {user?.first_name ? user.first_name[0].toUpperCase() : 'U'}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold text-ink truncate">
              {user ? `${user.first_name} ${user.last_name}` : 'Not signed in'}
            </div>
            <div className="text-[10px] text-ink-muted mt-0.5 truncate">
              {user?.role.replaceAll('_', ' ')}
            </div>
          </div>
          <button
            type="button"
            onClick={logout}
            title="Sign out"
            aria-label="Sign out"
            className="p-2 text-ink-muted hover:text-accent hover:bg-accent-soft transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};
