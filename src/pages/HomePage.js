import { jsx, jsxs } from "react/jsx-runtime";
import { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BalanceCard, MonthSelector, TransactionList } from "../components";
import { useAppState } from "../hooks";
import { formatCurrency } from "../utils";
const HomePage = () => {
  const {
    state: {
      selectedMonth,
      monthlyBalance,
      categoryBalances,
      settings,
      preSavingsFolders,
      preSavingsEntries
    },
    actions
  } = useAppState();
  const navigate = useNavigate();
  const folderSummaries = useMemo(
    () => preSavingsFolders.map((folder) => ({
      id: folder.id,
      name: folder.name,
      total: preSavingsEntries.filter((entry) => entry.folderId === folder.id).reduce((acc, entry) => acc + entry.amount, 0)
    })),
    [preSavingsEntries, preSavingsFolders]
  );
  const preSavingsTotal = useMemo(
    () => folderSummaries.reduce((acc, folder) => acc + folder.total, 0),
    [folderSummaries]
  );
  return /* @__PURE__ */ jsxs("div", { className: "space-y-6 pb-24", children: [
    /* @__PURE__ */ jsxs("header", { className: "flex items-center justify-between", children: [
      /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx("h1", { className: "text-lg font-semibold text-slate-200", children: "Dashboard" }) }),
      /* @__PURE__ */ jsx(
        Link,
        {
          to: "/settings",
          className: "rounded-full bg-slate-800 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-slate-200 transition hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/50",
          children: "Settings"
        }
      )
    ] }),
    /* @__PURE__ */ jsx(MonthSelector, { value: selectedMonth, onChange: actions.selectMonth }),
    /* @__PURE__ */ jsx(BalanceCard, { monthlyBalance, categoryBalances }),
    /* @__PURE__ */ jsx("section", { className: "rounded-3xl border border-white/20 bg-slate-900/60 p-4", children: /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between", children: [
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("p", { className: "text-xs font-semibold uppercase tracking-wider text-slate-400", children: "Pre-savings" }),
        /* @__PURE__ */ jsx("p", { className: "mt-1 text-3xl font-semibold text-slate-100", children: formatCurrency(preSavingsTotal, settings.locale, settings.currency) })
      ] }),
      /* @__PURE__ */ jsx(
        Link,
        {
          to: "/presavings",
          className: "rounded-full bg-brand-primary px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white shadow transition hover:bg-brand-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60",
          children: "Open"
        }
      )
    ] }) }),
    /* @__PURE__ */ jsxs(
      "section",
      {
        "aria-labelledby": "recent-transactions",
        className: "rounded-3xl border border-white/20 bg-slate-900/60 p-4",
        children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between", children: [
            /* @__PURE__ */ jsx("h2", { id: "recent-transactions", className: "text-base font-semibold text-slate-200", children: "Recent transactions" }),
            /* @__PURE__ */ jsx(
              Link,
              {
                to: "/transactions",
                className: "text-xs font-semibold uppercase tracking-wider text-brand-primary",
                children: "View all"
              }
            )
          ] }),
          /* @__PURE__ */ jsx("div", { className: "mt-3", children: /* @__PURE__ */ jsx(
            TransactionList,
            {
              transactions: monthlyBalance?.transactions.slice(0, 5) ?? [],
              showRunningTotal: false,
              onEdit: (transaction) => navigate(`/transactions/${transaction.id}/edit`),
              onDelete: actions.removeTransaction
            }
          ) })
        ]
      }
    ),
    /* @__PURE__ */ jsx(
      Link,
      {
        to: "/transactions/new",
        className: "block rounded-3xl bg-brand-primary px-6 py-4 text-center text-sm font-semibold uppercase tracking-wider text-white shadow transition hover:bg-brand-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60",
        children: "Add transaction"
      }
    )
  ] });
};
export {
  HomePage
};
