import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { NavigationBar } from "./components/NavigationBar";
import { AuthGate } from "./components/AuthGate";
import { AppStateProvider, AuthProvider, ProfilesProvider } from "./providers";
import { ProfileStorageGate } from "./components/ProfileStorageGate";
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
} from "./pages";
import { useAppState, useAuth, useProfiles } from "./hooks";
import { setActiveProfileId } from "./shared";
const PageContainer = ({ children }) => {
  return /* @__PURE__ */ jsx("div", { className: "mx-auto min-h-screen w-full max-w-xl bg-slate-950 px-5 pb-24 pt-6", children });
};
const ThemeController = () => {
  const {
    state: { settings }
  } = useAppState();
  useEffect(() => {
    const theme = settings.theme ?? "dark";
    document.documentElement.setAttribute("data-theme", theme);
  }, [settings.theme]);
  return null;
};
const AnimatedRoutes = () => {
  const location = useLocation();
  return /* @__PURE__ */ jsx(AnimatePresence, { mode: "wait", children: /* @__PURE__ */ jsxs(Routes, { location, children: [
    /* @__PURE__ */ jsx(
      Route,
      {
        path: "/",
        element: /* @__PURE__ */ jsx(
          motion.div,
          {
            initial: { opacity: 0, y: 16 },
            animate: { opacity: 1, y: 0 },
            exit: { opacity: 0, y: -16 },
            transition: { duration: 0.2 },
            children: /* @__PURE__ */ jsx(HomePage, {})
          }
        )
      }
    ),
    /* @__PURE__ */ jsx(
      Route,
      {
        path: "/transactions",
        element: /* @__PURE__ */ jsx(
          motion.div,
          {
            initial: { opacity: 0, y: 16 },
            animate: { opacity: 1, y: 0 },
            exit: { opacity: 0, y: -16 },
            transition: { duration: 0.2 },
            children: /* @__PURE__ */ jsx(TransactionsPage, {})
          }
        )
      }
    ),
    /* @__PURE__ */ jsx(
      Route,
      {
        path: "/transactions/new",
        element: /* @__PURE__ */ jsx(
          motion.div,
          {
            initial: { opacity: 0, y: 16 },
            animate: { opacity: 1, y: 0 },
            exit: { opacity: 0, y: -16 },
            transition: { duration: 0.2 },
            children: /* @__PURE__ */ jsx(NewTransactionPage, {})
          }
        )
      }
    ),
    /* @__PURE__ */ jsx(
      Route,
      {
        path: "/monthly",
        element: /* @__PURE__ */ jsx(
          motion.div,
          {
            initial: { opacity: 0, y: 16 },
            animate: { opacity: 1, y: 0 },
            exit: { opacity: 0, y: -16 },
            transition: { duration: 0.2 },
            children: /* @__PURE__ */ jsx(MonthlyViewPage, {})
          }
        )
      }
    ),
    /* @__PURE__ */ jsx(
      Route,
      {
        path: "/reports",
        element: /* @__PURE__ */ jsx(
          motion.div,
          {
            initial: { opacity: 0, y: 16 },
            animate: { opacity: 1, y: 0 },
            exit: { opacity: 0, y: -16 },
            transition: { duration: 0.2 },
            children: /* @__PURE__ */ jsx(ReportsPage, {})
          }
        )
      }
    ),
    /* @__PURE__ */ jsx(
      Route,
      {
        path: "/presavings",
        element: /* @__PURE__ */ jsx(
          motion.div,
          {
            initial: { opacity: 0, y: 16 },
            animate: { opacity: 1, y: 0 },
            exit: { opacity: 0, y: -16 },
            transition: { duration: 0.2 },
            children: /* @__PURE__ */ jsx(PreSavingsPage, {})
          }
        )
      }
    ),
    /* @__PURE__ */ jsx(
      Route,
      {
        path: "/accounts",
        element: /* @__PURE__ */ jsx(
          motion.div,
          {
            initial: { opacity: 0, y: 16 },
            animate: { opacity: 1, y: 0 },
            exit: { opacity: 0, y: -16 },
            transition: { duration: 0.2 },
            children: /* @__PURE__ */ jsx(AccountsPage, {})
          }
        )
      }
    ),
    /* @__PURE__ */ jsx(
      Route,
      {
        path: "/transactions/:id/edit",
        element: /* @__PURE__ */ jsx(
          motion.div,
          {
            initial: { opacity: 0, y: 16 },
            animate: { opacity: 1, y: 0 },
            exit: { opacity: 0, y: -16 },
            transition: { duration: 0.2 },
            children: /* @__PURE__ */ jsx(EditTransactionPage, {})
          }
        )
      }
    ),
    /* @__PURE__ */ jsx(
      Route,
      {
        path: "/settings",
        element: /* @__PURE__ */ jsx(
          motion.div,
          {
            initial: { opacity: 0, y: 16 },
            animate: { opacity: 1, y: 0 },
            exit: { opacity: 0, y: -16 },
            transition: { duration: 0.2 },
            children: /* @__PURE__ */ jsx(SettingsPage, {})
          }
        )
      }
    ),
    /* @__PURE__ */ jsx(Route, { path: "*", element: /* @__PURE__ */ jsx(Navigate, { to: "/", replace: true }) })
  ] }, location.pathname) });
};
const AppShell = () => {
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(ThemeController, {}),
    /* @__PURE__ */ jsx(PageContainer, { children: /* @__PURE__ */ jsx(AnimatedRoutes, {}) }),
    /* @__PURE__ */ jsx(NavigationBar, {})
  ] });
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
    if (!activeProfileId) return;
    if (currentUser?.preferredProfileId === activeProfileId) return;
    setPreferredProfileId(activeProfileId);
  }, [activeProfileId, currentUser?.preferredProfileId, setPreferredProfileId]);
  if (!activeProfileId || !profileScopeReady) {
    return null;
  }
  return /* @__PURE__ */ jsx(AppStateProvider, { children }, activeProfileId);
};
const AuthenticatedApp = () => {
  const { currentUser } = useAuth();
  return /* @__PURE__ */ jsx(ProfileStorageGate, { children: /* @__PURE__ */ jsx(ProfilesProvider, { initialProfileId: currentUser?.preferredProfileId, children: /* @__PURE__ */ jsx(ProfileScopedAppState, { children: /* @__PURE__ */ jsx(AppShell, {}) }) }) });
};
const App = () => {
  return /* @__PURE__ */ jsx(AuthProvider, { children: /* @__PURE__ */ jsx(AuthGate, { children: /* @__PURE__ */ jsx(AuthenticatedApp, {}) }) });
};
var App_default = App;
export {
  App_default as default
};
