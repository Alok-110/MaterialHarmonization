import React, { useState } from 'react';
import { Sidebar, NavTab } from './Sidebar';
import { Header } from './Header';

interface LayoutProps {
  currentTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  pendingReviewsCount?: number;
  children: React.ReactNode;
  onGlobalSearch?: (query: string) => void;
  onGoHome?: () => void;
}

export const Layout: React.FC<LayoutProps> = ({
  currentTab,
  onTabChange,
  pendingReviewsCount = 0,
  children,
  onGlobalSearch,
  onGoHome,
}) => {
  const [navigationOpen, setNavigationOpen] = useState(false);

  const handleTabChange = (tab: NavTab) => {
    onTabChange(tab);
    setNavigationOpen(false);
  };

  return (
    <div className="flex min-h-screen bg-canvas font-sans text-ink">
      <button
        type="button"
        aria-label="Close navigation"
        className={`mobile-nav-backdrop ${navigationOpen ? 'is-open' : ''}`}
        onClick={() => setNavigationOpen(false)}
        tabIndex={navigationOpen ? 0 : -1}
      />
      <Sidebar
        currentTab={currentTab}
        onTabChange={handleTabChange}
        pendingReviewsCount={pendingReviewsCount}
        onGoHome={onGoHome}
        isOpen={navigationOpen}
        onClose={() => setNavigationOpen(false)}
      />
      <div className="flex-1 flex flex-col min-w-0">
        <Header
          currentTab={currentTab}
          onNavigate={handleTabChange}
          onSearch={onGlobalSearch}
          pendingReviewsCount={pendingReviewsCount}
          onMenuToggle={() => setNavigationOpen(!navigationOpen)}
        />
        <main className="portal-main flex-1">
          {children}
        </main>
      </div>
    </div>
  );
};
