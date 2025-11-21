import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MonthSelector } from "../components/MonthSelector";
import { MonthlyCalendar } from "../components/MonthlyCalendar";
import { TransactionList } from "../components/TransactionList";
import { useAppState } from "../hooks";
import { formatDisplayDate } from "../utils";
const MonthlyViewPage = () => {
  const {
    state: { selectedMonth, monthlyBalance, categoryBalances },
    actions
  } = useAppState();
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState(null);
  const monthlyTransactions = monthlyBalance?.transactions ?? [];
  useEffect(() => {
    setSelectedDate(null);
  }, [selectedMonth]);
  const displayedTransactions = useMemo(() => {
    const transactions = monthlyBalance?.transactions ?? [];
    if (!selectedDate) {
      return transactions;
    }
    return transactions.filter((transaction) => transaction.date === selectedDate);
  }, [monthlyBalance, selectedDate]);
  const emptyMessage = selectedDate ? `No transactions recorded on ${formatDisplayDate(selectedDate)}.` : void 0;
  const handleAddTransaction = () => {
    navigate("/transactions/new");
  };
  return /* @__PURE__ */ jsxs("div", { className: "space-y-5 pb-24", children: [
    /* @__PURE__ */ jsxs("header", { className: "flex flex-wrap items-center justify-between gap-3", children: [
      /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx("h1", { className: "text-lg font-semibold text-slate-200", children: "Monthly focus" }) }),
      /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          onClick: handleAddTransaction,
          className: "rounded-full bg-brand-primary px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white shadow transition hover:bg-brand-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60",
          children: "Add transaction"
        }
      )
    ] }),
    /* @__PURE__ */ jsx(MonthSelector, { value: selectedMonth, onChange: actions.selectMonth }),
    /* @__PURE__ */ jsx(
      MonthlyCalendar,
      {
        monthKey: selectedMonth,
        transactions: monthlyTransactions,
        selectedDate,
        onSelectDate: setSelectedDate
      }
    ),
    /* @__PURE__ */ jsxs("section", { className: "space-y-3 rounded-3xl border border-white/20 bg-slate-900/60 p-4", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between", children: [
        /* @__PURE__ */ jsx("h3", { className: "text-base font-semibold text-slate-200", children: selectedDate ? `Transactions on ${formatDisplayDate(selectedDate)}` : "All transactions this month" }),
        /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            onClick: handleAddTransaction,
            className: "text-xs font-semibold uppercase tracking-wider text-brand-primary",
            children: "Add new"
          }
        )
      ] }),
      /* @__PURE__ */ jsx(
        TransactionList,
        {
          transactions: displayedTransactions,
          emptyMessage,
          onEdit: (transaction) => navigate(`/transactions/${transaction.id}/edit`),
          onDelete: actions.removeTransaction
        }
      )
    ] })
  ] });
};
export {
  MonthlyViewPage
};
