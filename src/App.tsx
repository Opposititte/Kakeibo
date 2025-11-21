import { useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

import { NavigationBar } from './components/NavigationBar';
import { AuthGate } from './components/AuthGate';
import { AppStateProvider, AuthProvider, ProfilesProvider } from './providers';
import { ProfileStorageGate } from './components/ProfileStorageGate';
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
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route
          path="/"
          element={
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.2 }}
            >
              <HomePage />
            </motion.div>
          }
        />
        <Route
          path="/transactions"
          element={
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.2 }}
            >
              <TransactionsPage />
            </motion.div>
          }
        />
        <Route
          path="/transactions/new"
          element={
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.2 }}
            >
              <NewTransactionPage />
            </motion.div>
          }
        />
        <Route
          path="/monthly"
          element={
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.2 }}
            >
              <MonthlyViewPage />
            </motion.div>
          }
        />
        <Route
          path="/reports"
          element={
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.2 }}
            >
              <ReportsPage />
            </motion.div>
          }
        />
        <Route
          path="/presavings"
          element={
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.2 }}
            >
              <PreSavingsPage />
            </motion.div>
          }
        />
        <Route
          path="/accounts"
          element={
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.2 }}
            >
              <AccountsPage />
            </motion.div>
          }
        />
        <Route
          path="/transactions/:id/edit"
          element={
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.2 }}
            >
              <EditTransactionPage />
            </motion.div>
          }
        />
        <Route
          path="/settings"
          element={
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.2 }}
            >
              <SettingsPage />
            </motion.div>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
};

const AppShell = () => {
  return (
    <>
      <ThemeController />
      <PageContainer>
        <AnimatedRoutes />
      </PageContainer>
      <NavigationBar />
    </>
  );
};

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
