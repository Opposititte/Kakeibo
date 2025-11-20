import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { AnimatePresence, motion } from 'framer-motion';
import { useMemo } from 'react';
import { formatCurrency, formatDisplayDate } from '../utils';
import { useAppState } from '../hooks';
export const TransactionList = ({ transactions, onEdit, onDelete, showRunningTotal = true, emptyMessage }) => {
    const normalizedTransactions = Array.isArray(transactions) ? transactions : [];
    const { state: { settings, categories } } = useAppState();
    const categoryLookup = useMemo(() => categories.reduce((acc, category) => {
        acc[category.id] = category.name;
        return acc;
    }, {}), [categories]);
    const ascendingTransactions = useMemo(() => normalizedTransactions.length === 0
        ? []
        : normalizedTransactions
            .slice()
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime() ||
            a.createdAt.localeCompare(b.createdAt)), [transactions]);
    const runningTotalMap = useMemo(() => {
        const totals = new Map();
        let running = 0;
        ascendingTransactions.forEach((transaction) => {
            running += transaction.amount;
            totals.set(transaction.id, running);
        });
        return totals;
    }, [ascendingTransactions]);
    const sortedTransactions = useMemo(() => {
        if (normalizedTransactions.length === 0) {
            return [];
        }
        return normalizedTransactions
            .slice()
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime() ||
            b.createdAt.localeCompare(a.createdAt));
    }, [transactions]);
    if (!sortedTransactions.length) {
        return (_jsx("div", { className: "rounded-3xl bg-slate-900/60 p-6 text-center text-sm text-slate-400", children: emptyMessage ?? 'No transactions recorded this month.' }));
    }
    return (_jsx(motion.ul, { layout: true, className: "space-y-3", children: _jsx(AnimatePresence, { initial: false, children: sortedTransactions.map((transaction) => {
                const isIncome = transaction.amount > 0;
                const amountLabel = formatCurrency(Math.abs(transaction.amount), settings.locale, settings.currency);
                const description = transaction.description && transaction.description.trim().length > 0
                    ? transaction.description
                    : 'No description';
                const categoryLabel = categoryLookup[transaction.category] ?? transaction.category;
                return (_jsxs(motion.li, { layout: true, initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -16 }, transition: { duration: 0.2, ease: 'easeOut' }, className: "rounded-3xl border border-white/20 bg-slate-900/70 p-4 shadow-sm transition hover:border-slate-700 hover:bg-slate-800/80", children: [_jsxs("div", { className: "flex items-start justify-between", children: [_jsxs("div", { children: [_jsx("p", { className: "text-sm font-semibold text-slate-100", children: description }), _jsx("p", { className: "text-xs text-slate-400", children: categoryLabel })] }), _jsx("p", { className: `text-right text-sm font-semibold ${isIncome ? 'text-emerald-400' : 'text-rose-400'}`, children: amountLabel })] }), _jsxs("div", { className: "mt-3 flex items-center justify-between text-xs text-slate-400", children: [_jsx("span", { children: formatDisplayDate(transaction.date) }), showRunningTotal && (_jsxs("span", { children: ["Running total:", ' ', _jsx("span", { className: "font-semibold text-slate-200", children: formatCurrency(runningTotalMap.get(transaction.id) ?? 0, settings.locale, settings.currency) })] }))] }), (onEdit || onDelete) && (_jsxs("div", { className: "mt-3 flex gap-2 text-xs", children: [onEdit && (_jsx("button", { type: "button", onClick: () => onEdit(transaction), className: "rounded-full bg-slate-800 px-3 py-1 font-semibold text-slate-200 transition hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/50", children: "Edit" })), onDelete && (_jsx("button", { type: "button", onClick: () => {
                                        if (window.confirm('Are you sure you want to delete this transaction?')) {
                                            onDelete(transaction.id);
                                        }
                                    }, className: "rounded-full bg-rose-500/10 px-3 py-1 font-semibold text-rose-300 transition hover:bg-rose-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400/50", children: "Delete" }))] }))] }, transaction.id));
            }) }) }));
};
