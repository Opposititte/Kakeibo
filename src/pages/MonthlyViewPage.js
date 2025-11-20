import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BalanceCard } from '../components/BalanceCard';
import { MonthSelector } from '../components/MonthSelector';
import { MonthlyCalendar } from '../components/MonthlyCalendar';
import { TransactionList } from '../components/TransactionList';
import { useAppState } from '../hooks';
import { formatDisplayDate } from '../utils';
export const MonthlyViewPage = () => {
    const { state: { selectedMonth, monthlyBalance, categoryBalances }, actions } = useAppState();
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
    const emptyMessage = selectedDate
        ? `No transactions recorded on ${formatDisplayDate(selectedDate)}.`
        : undefined;
    const handleAddTransaction = () => {
        navigate('/transactions/new');
    };
    return (_jsxs("div", { className: "space-y-5 pb-24", children: [_jsxs("header", { className: "flex flex-wrap items-center justify-between gap-3", children: [_jsx("div", { children: _jsx("h1", { className: "text-lg font-semibold text-slate-200", children: "Monthly focus" }) }), _jsx("button", { type: "button", onClick: handleAddTransaction, className: "rounded-full bg-brand-primary px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white shadow transition hover:bg-brand-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60", children: "Add transaction" })] }), _jsx(MonthSelector, { value: selectedMonth, onChange: actions.selectMonth }), _jsx(MonthlyCalendar, { monthKey: selectedMonth, transactions: monthlyTransactions, selectedDate: selectedDate, onSelectDate: setSelectedDate }), _jsx(BalanceCard, { monthlyBalance: monthlyBalance, categoryBalances: categoryBalances, variant: "compact" }), _jsxs("section", { className: "space-y-3 rounded-3xl border border-white/20 bg-slate-900/60 p-4", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("h3", { className: "text-base font-semibold text-slate-200", children: selectedDate
                                    ? `Transactions on ${formatDisplayDate(selectedDate)}`
                                    : 'All transactions this month' }), _jsx("button", { type: "button", onClick: handleAddTransaction, className: "text-xs font-semibold uppercase tracking-wider text-brand-primary", children: "Add new" })] }), _jsx(TransactionList, { transactions: displayedTransactions, emptyMessage: emptyMessage, onEdit: (transaction) => navigate(`/transactions/${transaction.id}/edit`), onDelete: actions.removeTransaction })] })] }));
};
