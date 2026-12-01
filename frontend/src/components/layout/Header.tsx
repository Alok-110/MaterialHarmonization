import React, { useState } from 'react';
import { Search, ClipboardCheck, Menu } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { NavTab } from './Sidebar';

interface HeaderProps {
  currentTab: NavTab;
  onNavigate: (tab: NavTab) => void;
  onSearch?: (query: string) => void;
  pendingReviewsCount: number;
  onMenuToggle: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onNavigate,
  onSearch,
  pendingReviewsCount,
  onMenuToggle,
}) => {
  const { user } = useAuth();
  const [searchVal, setSearchVal] = useState('');

  const getPageTitle = (tab: NavTab) => {
    switch (tab) {
      case 'dashboard':
        return { title: 'Overview', subtitle: 'Enterprise material harmonization' };
      case 'materials':
        return { title: 'Material register', subtitle: 'Source records and technical specifications' };
      case 'import':
        return { title: 'Ingest records', subtitle: 'Spreadsheet import and validation' };
      case 'matching':
        return { title: 'Equivalence analysis', subtitle: 'Candidate pairs and match runs' };
      case 'harmonization':
        return { title: 'Standard master', subtitle: 'Canonical materials and source lineage' };
      case 'reviews':
        return { title: 'Review queue', subtitle: 'Human verification and mapping decisions' };
      case 'organizations':
        return { title: 'Enterprise directory', subtitle: 'Participating public sector enterprises' };
      case 'audit-logs':
        return { title: 'Audit ledger', subtitle: 'Governance actions and transaction history' };
      default:
        return { title: 'Material register', subtitle: 'Unified CPSE material catalog' };
    }
  };

  const pageInfo = getPageTitle(currentTab);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchVal(e.target.value);
    if (onSearch) {
      onSearch(e.target.value);
    }
  };

  return (
    <header className="portal-header flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          aria-label="Open navigation"
          onClick={onMenuToggle}
          className="lg:hidden -ml-2 p-2 text-ink-secondary hover:bg-surface-muted"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="min-w-0">
          <div className="text-sm font-bold text-ink truncate">{pageInfo.title}</div>
          <p className="text-[11px] text-ink-muted truncate">{pageInfo.subtitle}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4 pl-3">
        <div className="relative hidden md:block w-56">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-ink-muted" />
          <input
            type="search"
            aria-label="Search"
            placeholder="Search material records"
            value={searchVal}
            onChange={handleSearchChange}
            className="w-full pl-9 pr-3 py-2 text-xs bg-surface border border-hairline rounded-sm focus:outline-none focus:border-accent placeholder:text-ink-muted"
          />
        </div>
        <button
          type="button"
          onClick={() => onNavigate('reviews')}
          className="relative inline-flex items-center gap-2 px-2.5 sm:px-3 py-2 text-xs font-semibold text-ink-secondary hover:text-accent hover:bg-accent-soft transition-colors"
          aria-label={`Open review queue${pendingReviewsCount ? `, ${pendingReviewsCount} pending` : ''}`}
        >
          <ClipboardCheck className="w-4 h-4" />
          <span className="hidden sm:inline">Reviews</span>
          {pendingReviewsCount > 0 && (
            <span className="min-w-4 h-4 px-1 flex items-center justify-center bg-accent text-white text-[9px] rounded-full">
              {pendingReviewsCount}
            </span>
          )}
        </button>
        <div className="hidden sm:block h-8 border-l border-hairline" />
        <div className="hidden sm:block text-right max-w-36">
          <div className="text-xs font-semibold text-ink truncate">
            {user ? `${user.first_name} ${user.last_name}` : 'CPSE User'}
          </div>
          <div className="text-[10px] text-ink-muted capitalize truncate">
            {user?.role.replaceAll('_', ' ')}
          </div>
        </div>
        <div className="w-8 h-8 flex items-center justify-center bg-accent text-white text-xs font-bold shrink-0">
          {user?.first_name ? user.first_name[0].toUpperCase() : 'U'}
        </div>
      </div>
    </header>
  );
};
