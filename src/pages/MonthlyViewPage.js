import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppState } from '../hooks';
import { formatCurrency, formatDisplayDate } from '../utils';
import { calculateCategoryDistribution } from '../utils/distribution';
export const MonthlyViewPage = () => {
    const { state: { selectedMonth, monthlyBalance, settings, categories }, actions } = useAppState();
    const navigate = useNavigate();
    const [selectedDate, setSelectedDate] = useState(null);
    useEffect(() => {
        setSelectedDate(null);
    }, [selectedMonth]);
    const { displayedTransactions, dailyTotals } = useMemo(() => {
        const transactions = monthlyBalance?.transactions ?? [];
        if (!selectedDate) {
            return {
                displayedTransactions: transactions,
                dailyTotals: null
            };
        }
        const filtered = transactions.filter((transaction) => transaction.date === selectedDate);
        const income = filtered
            .filter((transaction) => transaction.amount > 0)
            .reduce((acc, transaction) => acc + transaction.amount, 0);
        const expenses = filtered
            .filter((transaction) => transaction.amount < 0)
            .reduce((acc, transaction) => acc + Math.abs(transaction.amount), 0);
        return {
            displayedTransactions: filtered,
            dailyTotals: {
                income,
                expenses,
                net: income - expenses
            }
        };
    }, [monthlyBalance, selectedDate]);
    const categoryLookup = useMemo(() => categories.reduce((acc, category) => {
        acc[category.id] = category.name;
        return acc;
    }, {}), [categories]);
    const categoryNameFor = (categoryId) => categoryLookup[categoryId] ??
        categoryId
            .split(/[_-]/)
            .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
            .join(' ');
    const monthLabel = useMemo(() => {
        const [yearStr, monthStr] = selectedMonth.split('-');
        const year = Number.parseInt(yearStr, 10);
        const month = Number.parseInt(monthStr, 10);
        if (!Number.isFinite(year) || !Number.isFinite(month)) {
            return selectedMonth;
        }
        try {
            return new Intl.DateTimeFormat(settings.locale, {
                month: 'long',
                year: 'numeric'
            }).format(new Date(Date.UTC(year, month - 1, 1)));
        }
        catch {
            return selectedMonth;
        }
    }, [selectedMonth, settings.locale]);
    const monthlyCategoryDistributions = useMemo(() => {
        const transactions = monthlyBalance?.transactions ?? [];
        return {
            expense: calculateCategoryDistribution(transactions, 'expense', { limit: Infinity }),
            income: calculateCategoryDistribution(transactions, 'income', { limit: Infinity })
        };
    }, [monthlyBalance]);
    const expenseCategories = monthlyCategoryDistributions.expense.entries;
    const incomeCategories = monthlyCategoryDistributions.income.entries;
    const totalExpenses = monthlyCategoryDistributions.expense.total;
    const totalIncome = monthlyCategoryDistributions.income.total;
    const hasCategoryBreakdown = expenseCategories.length > 0 || incomeCategories.length > 0;
    const emptyMessage = selectedDate
        ? `No transactions recorded on ${formatDisplayDate(selectedDate)}.`
        : undefined;
    return (_jsx("div", { className: "space-y-5 pb-24", children: _jsxs("section", { className: "rounded-3xl bg-slate-900/60 p-4 text-sm text-slate-200 shadow", children: [_jsxs("div", { className: "flex flex-wrap items-start justify-between gap-3", children: [_jsxs("div", { children: [_jsx("h3", { className: "text-sm font-semibold text-slate-200", children: "Category breakdown" }), _jsxs("p", { className: "text-xs text-slate-400", children: ["Income and expenses for ", monthLabel, "."] })] }), _jsxs("div", { className: "text-right text-xs text-slate-400", children: [_jsxs("p", { children: ["Income", ' ', _jsx("span", { className: "font-semibold text-emerald-300", children: formatCurrency(totalIncome, settings.locale, settings.currency) })] }), _jsxs("p", { children: ["Expenses", ' ', _jsx("span", { className: "font-semibold text-rose-300", children: formatCurrency(totalExpenses, settings.locale, settings.currency) })] })] })] }), hasCategoryBreakdown ? (_jsxs("div", { className: "mt-4 grid gap-3 sm:grid-cols-2", children: [_jsxs("div", { className: "rounded-2xl bg-slate-900/70 p-4", children: [_jsxs("header", { className: "flex items-center justify-between text-xs uppercase tracking-wider text-slate-400", children: [_jsx("span", { children: "Expenses" }), _jsxs("span", { children: [expenseCategories.length, " categories"] })] }), _jsx("ul", { className: "mt-3 space-y-2 text-sm", children: expenseCategories.map((entry) => (_jsxs("li", { className: "flex items-center justify-between rounded-xl bg-slate-900/80 px-3 py-2", children: [_jsx("span", { className: "text-slate-300", children: categoryNameFor(entry.category) }), _jsx("span", { className: "font-semibold text-rose-300", children: formatCurrency(entry.total, settings.locale, settings.currency) })] }, `expense-${entry.category}`))) }), !expenseCategories.length && (_jsx("p", { className: "mt-3 text-xs text-slate-500", children: "No expenses recorded this month." }))] }), _jsxs("div", { className: "rounded-2xl bg-slate-900/70 p-4", children: [_jsxs("header", { className: "flex items-center justify-between text-xs uppercase tracking-wider text-slate-400", children: [_jsx("span", { children: "Income" }), _jsxs("span", { children: [incomeCategories.length, " categories"] })] }), _jsx("ul", { className: "mt-3 space-y-2 text-sm", children: incomeCategories.map((entry) => (_jsxs("li", { className: "flex items-center justify-between rounded-xl bg-slate-900/80 px-3 py-2", children: [_jsx("span", { className: "text-slate-300", children: categoryNameFor(entry.category) }), _jsx("span", { className: "font-semibold text-emerald-300", children: formatCurrency(entry.total, settings.locale, settings.currency) })] }, `income-${entry.category}`))) }), !incomeCategories.length && (_jsx("p", { className: "mt-3 text-xs text-slate-500", children: "No income recorded this month." }))] })] })) : (_jsx("p", { className: "mt-4 text-xs text-slate-400", children: "No income or expense data recorded for this month yet." }))] }) }));
};
