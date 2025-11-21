import { jsx, jsxs } from "react/jsx-runtime";
import { NavLink } from "react-router-dom";
import {
  HomeIcon,
  PlusCircleIcon,
  CalendarIcon,
  ChartPieIcon,
  BanknotesIcon
} from "@heroicons/react/24/outline";
const navItems = [
  { to: "/", label: "Home", icon: HomeIcon },
  { to: "/transactions/new", label: "Add", icon: PlusCircleIcon },
  { to: "/monthly", label: "Monthly", icon: CalendarIcon },
  { to: "/reports", label: "Reports", icon: ChartPieIcon },
  { to: "/accounts", label: "Accounts", icon: BanknotesIcon }
];
const NavigationBar = () => {
  return /* @__PURE__ */ jsx("nav", { className: "fixed bottom-0 left-0 right-0 z-50 border-t border-slate-800 bg-slate-900/95 backdrop-blur", children: /* @__PURE__ */ jsx("ul", { className: "mx-auto flex max-w-md justify-between px-4 py-3 text-xs font-medium text-slate-400", children: navItems.map((item) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(
    NavLink,
    {
      to: item.to,
      className: ({ isActive }) => `flex flex-col items-center gap-1 rounded-full px-3 py-1 transition-colors ${isActive ? "text-brand-primary" : "hover:text-brand-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/50"}`,
      children: [
        /* @__PURE__ */ jsx(item.icon, { className: "h-6 w-6", "aria-hidden": "true" }),
        /* @__PURE__ */ jsx("span", { children: item.label })
      ]
    }
  ) }, item.label)) }) });
};
export {
  NavigationBar
};
