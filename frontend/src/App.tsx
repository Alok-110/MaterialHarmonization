import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Layout } from './components/layout/Layout';
import { NavTab } from './components/layout/Sidebar';
import { LoginPage } from './pages/LoginPage';
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { MaterialMasterPage } from './pages/MaterialMasterPage';
import { ImportPage } from './pages/ImportPage';
import { MatchingPage } from './pages/MatchingPage';
import { StandardizationPage } from './pages/StandardizationPage';
import { ReviewApprovalsPage } from './pages/ReviewApprovalsPage';
import { OrganizationsPage } from './pages/OrganizationsPage';
import { AuditLogsPage } from './pages/AuditLogsPage';
import { matchingAPI, harmonizationAPI } from './services/api';

const MainApp: React.FC = () => {
  const { user, loading, logout } = useAuth();
  const [currentTab, setCurrentTab] = useState<NavTab>('dashboard');
  const [pendingCount, setPendingCount] = useState<number>(0);
  const [showLanding, setShowLanding] = useState(true);

  const fetchPendingCounts = async () => {
    if (!user) return;
    try {
      const [candidates, mappings] = await Promise.all([
        matchingAPI.getCandidates({ status: 'pending' }),
        harmonizationAPI.getMappings({ status: 'pending' }),
      ]);
      setPendingCount(candidates.length + mappings.length);
    } catch (err) {
      // Quiet fail if not yet authenticated
    }
  };

  useEffect(() => {
    if (user) {
      fetchPendingCounts();
    }
  }, [user, currentTab]);

  if (loading) {
    return (
      <div className="min-h-screen bg-canvas flex flex-col items-center justify-center gap-3 px-4">
        <div className="w-8 h-8 border-2 border-ink border-t-accent rounded-full animate-spin"></div>
        <div className="text-sm font-medium text-ink-secondary">
          Loading CPSE Material Harmonization Portal...
        </div>
      </div>
    );
  }

  // Not logged in: show landing or login
  if (!user) {
    if (showLanding) {
      return <LandingPage onEnterPortal={() => setShowLanding(false)} />;
    }
    return <LoginPage onGoHome={() => setShowLanding(true)} />;
  }

  // Logged in: show main app
  const renderCurrentView = () => {
    switch (currentTab) {
      case 'dashboard':
        return <DashboardPage onNavigate={setCurrentTab} />;
      case 'materials':
        return <MaterialMasterPage />;
      case 'import':
        return <ImportPage />;
      case 'matching':
        return <MatchingPage />;
      case 'harmonization':
        return <StandardizationPage />;
      case 'reviews':
        return <ReviewApprovalsPage />;
      case 'organizations':
        return <OrganizationsPage />;
      case 'audit-logs':
        return <AuditLogsPage />;
      default:
        return <DashboardPage onNavigate={setCurrentTab} />;
    }
  };

  return (
    <Layout
      currentTab={currentTab}
      onTabChange={setCurrentTab}
      pendingReviewsCount={pendingCount}
      onGoHome={() => {
        logout();
        setShowLanding(true);
      }}
    >
      {renderCurrentView()}
    </Layout>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
};

export default App;
