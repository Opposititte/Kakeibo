import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { NavigationBar } from './components/NavigationBar';
import { AuthGate } from './components/AuthGate';
import { AppStateProvider, AuthProvider, ProfilesProvider } from './providers';
import { ProfileStorageGate } from './components/ProfileStorageGate';
import { AccountsPage, EditTransactionPage, HomePage, MonthlyViewPage, NewTransactionPage, ReportsPage, SettingsPage, TransactionsPage } from './pages';
import { useAppState, useAuth, useProfiles } from './hooks';
import { setActiveProfileId } from './shared';
const PageContainer = ({ children }) => {
    return (_jsx("div", { className: "mx-auto min-h-screen w-full max-w-xl bg-slate-950 px-5 pb-24 pt-6", children: children }));
};

const ThemeController = () => {
    const { state: { settings } } = useAppState();
    useEffect(() => {
        const theme = settings.theme ?? 'dark';
        document.documentElement.setAttribute('data-theme', theme);
    }, [settings.theme]);
    return null;
};
const AnimatedRoutes = () => {
    const location = useLocation();
    return (_jsx(AnimatePresence, { mode: "wait", children: _jsxs(Routes, { location: location, children: [_jsx(Route, { path: "/", element: _jsx(motion.div, { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -16 }, transition: { duration: 0.2 }, children: _jsx(HomePage, {}) }) }), _jsx(Route, { path: "/transactions", element: _jsx(motion.div, { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -16 }, transition: { duration: 0.2 }, children: _jsx(TransactionsPage, {}) }) }), _jsx(Route, { path: "/transactions/new", element: _jsx(motion.div, { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -16 }, transition: { duration: 0.2 }, children: _jsx(NewTransactionPage, {}) }) }), _jsx(Route, { path: "/monthly", element: _jsx(motion.div, { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -16 }, transition: { duration: 0.2 }, children: _jsx(MonthlyViewPage, {}) }) }), _jsx(Route, { path: "/reports", element: _jsx(motion.div, { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -16 }, transition: { duration: 0.2 }, children: _jsx(ReportsPage, {}) }) }), _jsx(Route, { path: "/accounts", element: _jsx(motion.div, { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -16 }, transition: { duration: 0.2 }, children: _jsx(AccountsPage, {}) }) }), _jsx(Route, { path: "/transactions/:id/edit", element: _jsx(motion.div, { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -16 }, transition: { duration: 0.2 }, children: _jsx(EditTransactionPage, {}) }) }), _jsx(Route, { path: "/settings", element: _jsx(motion.div, { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -16 }, transition: { duration: 0.2 }, children: _jsx(SettingsPage, {}) }) }), _jsx(Route, { path: "*", element: _jsx(Navigate, { to: "/", replace: true }) })] }, location.pathname) }));
};
const AppShell = () => {
    return (_jsxs(_Fragment, { children: [_jsx(ThemeController, {}), _jsx(PageContainer, { children: _jsx(AnimatedRoutes, {}) }), _jsx(NavigationBar, {})] }));
};
const ProfileScopedAppState = ({ children }) => {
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
        if (!activeProfileId)
            return;
        if (currentUser?.preferredProfileId === activeProfileId)
            return;
        setPreferredProfileId(activeProfileId);
    }, [activeProfileId, currentUser?.preferredProfileId, setPreferredProfileId]);
    if (!activeProfileId || !profileScopeReady) {
        return null;
    }
    return _jsx(AppStateProvider, { children: children }, activeProfileId);
};
const AuthenticatedApp = () => {
    const { currentUser } = useAuth();
    return (_jsx(ProfileStorageGate, { children: _jsx(ProfilesProvider, { initialProfileId: currentUser?.preferredProfileId, children: _jsx(ProfileScopedAppState, { children: _jsx(AppShell, {}) }) }) }));
};
const App = () => {
    return (_jsx(AuthProvider, { children: _jsx(AuthGate, { children: _jsx(AuthenticatedApp, {}) }) }));
};
export default App;
