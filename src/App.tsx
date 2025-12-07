import { useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';


import { NavigationBar } from './components/NavigationBar';
import { AuthGate } from './components/AuthGate';
import { AppStateProvider, AuthProvider, ProfilesProvider } from './providers';
import { ProfileStorageGate } from './components/ProfileStorageGate';
import { GlobalErrorBoundary } from './components/GlobalErrorBoundary';

import {
  AccountsPage,
  EditTransactionPage,
  HomePage,
  MonthlyViewPage,
  NewTransactionPage,
  PreSavingsPage,
  ReportsPage,
  SettingsPage,
  TransactionsPage
} from './pages';
import { useAppState, useAuth, useProfiles } from './hooks';
import { setActiveProfileId } from './shared';

const PageContainer = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="mx-auto min-h-screen w-full max-w-xl bg-slate-950 px-5 pb-24 pt-6">
      {children}
    </div>
  );
};

const ThemeController = () => {
  const {
    state: { settings }
  } = useAppState();

  useEffect(() => {
    const theme = settings.theme ?? 'dark';
    document.documentElement.setAttribute('data-theme', theme);
  }, [settings.theme]);

  return null;
};

const AnimatedRoutes = () => {
  return (
    <div className="animate-fade-in">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/transactions" element={<TransactionsPage />} />
        <Route path="/transactions/new" element={<NewTransactionPage />} />
        <Route path="/monthly" element={<MonthlyViewPage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/presavings" element={<PreSavingsPage />} />
        <Route path="/accounts" element={<AccountsPage />} />
        <Route path="/transactions/:id/edit" element={<EditTransactionPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
};

const AppShell = () => (
  <GlobalErrorBoundary>
    <div className="min-h-screen bg-slate-950 pb-20 text-slate-100 antialiased selection:bg-brand-primary/30">
      <div className="mx-auto max-w-lg px-4 pt-4 sm:px-6">
        <AnimatedRoutes />
      </div>
      <NavigationBar />
    </div>
  </GlobalErrorBoundary>
);

const ProfileScopedAppState = ({ children }: { children: React.ReactNode }) => {
  const { activeProfileId } = useProfiles();
  const { currentUser, setPreferredProfileId } = useAuth();
  const [profileScopeReady, setProfileScopeReady] = useState(false);

  useEffect(() => {
    if (!activeProfileId) {
      setProfileScopeReady(false);
      return;
    }
    setProfileScopeReady(false);
    setActiveProfileId(activeProfileId);
    setProfileScopeReady(true);
  }, [activeProfileId]);

  useEffect(() => {
    if (!activeProfileId) return;
    if (currentUser?.preferredProfileId === activeProfileId) return;
    setPreferredProfileId(activeProfileId);
  }, [activeProfileId, currentUser?.preferredProfileId, setPreferredProfileId]);

  if (!activeProfileId || !profileScopeReady) {
    return null;
  }
  return <AppStateProvider key={activeProfileId}>{children}</AppStateProvider>;
};

const AuthenticatedApp = () => {
  const { currentUser } = useAuth();
  return (
    <ProfileStorageGate>
      <ProfilesProvider initialProfileId={currentUser?.preferredProfileId}>
        <ProfileScopedAppState>
          <AppShell />
        </ProfileScopedAppState>
      </ProfilesProvider>
    </ProfileStorageGate>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <AuthGate>
        <AuthenticatedApp />
      </AuthGate>
    </AuthProvider>
  );
};

export default App;
