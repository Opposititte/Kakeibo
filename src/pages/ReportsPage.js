import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from 'react';
import { PieChart } from '../components';
import { useAppState } from '../hooks';
import { getAllTransactions, getMonthlyAggregates } from '../services';
import { formatCurrency } from '../utils';
import { calculateCategoryDistribution } from '../utils/distribution';
const CategorySummaryList = ({ title, entries, total, settings, accent, emptyLabel, resolveCategoryName, onSelectCategory }) => {
    const accentClass = accent === 'income' ? 'text-emerald-300' : 'text-rose-300';
    const defaultEmpty = accent === 'income'
        ? 'No income data recorded for this selection.'
        : 'No expense data recorded for this selection.';
    return (_jsxs("div", { className: "rounded-2xl border border-white/20 bg-slate-900/50 p-4", children: [_jsx("h3", { className: "text-sm font-semibold text-slate-200", children: title }), _jsxs("ul", { className: "mt-3 space-y-3 text-sm", children: [entries.map((slice) => {
                        const label = resolveCategoryName?.(slice.category) ?? slice.category;
                        const percentage = total > 0 ? Math.round((slice.total / total) * 100) : 0;
                        return (_jsx("li", { children: _jsxs("button", { type: "button", onClick: () => onSelectCategory?.(slice.category, accent), disabled: !onSelectCategory, className: `w-full rounded-xl bg-slate-900/70 px-4 py-3 text-left transition ${onSelectCategory
                                    ? 'hover:bg-slate-900/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60'
                                    : 'cursor-default opacity-80'}`, children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("p", { className: "font-semibold text-slate-100", children: label }), _jsx("span", { className: `font-semibold ${accentClass}`, children: formatCurrency(slice.total, settings.locale, settings.currency) })] }), _jsxs("p", { className: "mt-1 text-xs text-slate-400", children: [percentage, "% of ", accent] })] }) }, slice.category));
                    }), !entries.length && (_jsx("li", { className: "rounded-xl bg-slate-900/70 px-4 py-3 text-xs text-slate-400", children: emptyLabel ?? defaultEmpty }))] })] }));
};
export const ReportsPage = () => {
    const { state: { settings, monthlyBalance, selectedMonth, categories } } = useAppState();
    const allTransactions = useMemo(() => getAllTransactions(), [monthlyBalance, selectedMonth]);
    const monthlyAggregates = useMemo(() => getMonthlyAggregates(), [monthlyBalance, selectedMonth]);
    const categoryLookup = useMemo(() => categories.reduce((acc, category) => {
        acc[category.id] = category.name;
        return acc;
    }, {}), [categories]);
    const resolveCategoryName = (categoryId) => categoryLookup[categoryId] ??
        categoryId
            .split(/[_-]/)
            .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
            .join(' ');
    const monthlySummaries = useMemo(() => {
        const aggregates = Object.values(monthlyAggregates);
        return aggregates
            .sort((a, b) => b.month.localeCompare(a.month))
            .map((summary) => ({
            month: summary.month,
            netBalance: summary.netBalance,
            endingBalance: summary.endingBalance,
            carryOver: summary.carryOverBalance,
            income: summary.totalIncome,
            expenses: summary.totalExpenses
        }));
    }, [monthlyAggregates]);
    const { yearlyTotals, distributionsByYear } = useMemo(() => {
        const yearlyTotalsMap = new Map();
        const distMap = new Map();
        allTransactions.forEach((transaction) => {
            const monthKey = transaction.month ?? transaction.date.slice(0, 7);
            const year = monthKey.slice(0, 4);
            if (!yearlyTotalsMap.has(year)) {
                yearlyTotalsMap.set(year, { income: 0, expenses: 0, net: 0 });
                distMap.set(year, { income: {}, expense: {} });
            }
            const totals = yearlyTotalsMap.get(year);
            const bucket = distMap.get(year);
            if (transaction.amount >= 0) {
                totals.income += transaction.amount;
                bucket.income[transaction.category] =
                    (bucket.income[transaction.category] ?? 0) + transaction.amount;
            }
            else {
                const expenseAmount = Math.abs(transaction.amount);
                totals.expenses += expenseAmount;
                bucket.expense[transaction.category] =
                    (bucket.expense[transaction.category] ?? 0) + expenseAmount;
            }
            totals.net = totals.income - totals.expenses;
        });
        const yearlyTotals = Array.from(yearlyTotalsMap.entries())
            .map(([year, totals]) => ({ year, ...totals }))
            .sort((a, b) => b.year.localeCompare(a.year));
        return {
            yearlyTotals,
            distributionsByYear: distMap
        };
    }, [allTransactions]);
    const yearlyTransactionsByYear = useMemo(() => {
        const map = new Map();
        allTransactions.forEach((transaction) => {
            const monthKey = transaction.month ?? transaction.date.slice(0, 7);
            const year = monthKey.slice(0, 4);
            if (!map.has(year)) {
                map.set(year, []);
            }
            map.get(year).push(transaction);
        });
        return map;
    }, [allTransactions]);
    const availableYears = useMemo(() => yearlyTotals.map((year) => year.year), [yearlyTotals]);
    const selectedMonthYear = selectedMonth.slice(0, 4);
    const [selectedMonthlyYear, setSelectedMonthlyYear] = useState(selectedMonthYear);
    const [selectedMonthlyMonth, setSelectedMonthlyMonth] = useState(Number.parseInt(selectedMonth.slice(5, 7), 10) || 1);
    const [monthlyChartKind, setMonthlyChartKind] = useState('expense');
    const [activeReportView, setActiveReportView] = useState('monthly');
    const [selectedYear, setSelectedYear] = useState(availableYears.includes(selectedMonthYear) ? selectedMonthYear : availableYears[0] ?? selectedMonthYear);
    const [yearlyChartKind, setYearlyChartKind] = useState('expense');
    const [categoryDrilldown, setCategoryDrilldown] = useState(null);
    const availableMonthlyYears = useMemo(() => {
        const years = new Set();
        Object.keys(monthlyAggregates).forEach((key) => years.add(key.slice(0, 4)));
        years.add(selectedMonthYear);
        return Array.from(years).sort((a, b) => b.localeCompare(a));
    }, [monthlyAggregates, selectedMonthYear]);
    useEffect(() => {
        setSelectedMonthlyYear(selectedMonthYear);
        setSelectedMonthlyMonth(Number.parseInt(selectedMonth.slice(5, 7), 10) || 1);
    }, [selectedMonth, selectedMonthYear]);
    useEffect(() => {
        if (!availableMonthlyYears.length)
            return;
        if (!availableMonthlyYears.includes(selectedMonthlyYear)) {
            setSelectedMonthlyYear(availableMonthlyYears[0]);
        }
    }, [availableMonthlyYears, selectedMonthlyYear]);
    useEffect(() => {
        if (!availableYears.length)
            return;
        if (!availableYears.includes(selectedYear)) {
            const fallback = availableYears.includes(selectedMonthYear)
                ? selectedMonthYear
                : availableYears[0];
            setSelectedYear(fallback);
        }
    }, [availableYears, selectedMonthYear, selectedYear]);
    const selectedYearlyTransactions = yearlyTransactionsByYear.get(selectedYear) ?? [];
    const monthNameFormatter = useMemo(() => new Intl.DateTimeFormat(settings.locale, { month: 'short' }), [settings.locale]);
    const monthLongFormatter = useMemo(() => new Intl.DateTimeFormat(settings.locale, { month: 'long', year: 'numeric' }), [settings.locale]);
    const selectedMonthlyKey = useMemo(() => {
        const monthValue = selectedMonthlyMonth.toString().padStart(2, '0');
        return `${selectedMonthlyYear}-${monthValue}`;
    }, [selectedMonthlyMonth, selectedMonthlyYear]);
    const selectedMonthlyBalance = monthlyAggregates[selectedMonthlyKey];
    const selectedMonthlyDate = useMemo(() => {
        const parsedYear = Number.parseInt(selectedMonthlyYear, 10);
        const safeYear = Number.isNaN(parsedYear) ? new Date().getFullYear() : parsedYear;
        return new Date(Date.UTC(safeYear, selectedMonthlyMonth - 1, 1));
    }, [selectedMonthlyMonth, selectedMonthlyYear]);
    const selectedMonthlyLabel = monthLongFormatter.format(selectedMonthlyDate);
    const monthlyDistributions = useMemo(() => {
        if (!selectedMonthlyBalance) {
            return {
                expense: { entries: [], total: 0 },
                income: { entries: [], total: 0 }
            };
        }
        return {
            expense: calculateCategoryDistribution(selectedMonthlyBalance.transactions, 'expense', {
                limit: Number.POSITIVE_INFINITY
            }),
            income: calculateCategoryDistribution(selectedMonthlyBalance.transactions, 'income', {
                limit: Number.POSITIVE_INFINITY
            })
        };
    }, [selectedMonthlyBalance]);
    const monthlySlices = monthlyDistributions[monthlyChartKind].entries.slice(0, 10).map((slice) => ({
        label: resolveCategoryName(slice.category),
        value: slice.total
    }));
    const monthlyExpenseEntries = monthlyDistributions.expense.entries;
    const monthlyExpenseTotal = monthlyDistributions.expense.total;
    const monthlyIncomeEntries = monthlyDistributions.income.entries;
    const monthlyIncomeTotal = monthlyDistributions.income.total;
    const monthlySummaryIncome = selectedMonthlyBalance?.totalIncome ?? 0;
    const monthlySummaryExpenses = selectedMonthlyBalance?.totalExpenses ?? 0;
    const monthlySummaryNet = selectedMonthlyBalance?.netBalance ?? monthlySummaryIncome - monthlySummaryExpenses;
    const monthlySummaryEnding = selectedMonthlyBalance?.endingBalance ?? 0;
    const monthlySummaryCarryOver = selectedMonthlyBalance?.carryOverBalance ?? 0;
    const openCategoryDrilldown = (scope, scopeKey, periodLabel, kind, categoryId, transactions) => {
        setCategoryDrilldown({
            scope,
            scopeKey,
            kind,
            categoryId,
            categoryName: resolveCategoryName(categoryId),
            periodLabel,
            transactions
        });
    };
    const handleSelectMonthlyCategory = (categoryId, kind) => {
        if (!selectedMonthlyBalance) {
            setCategoryDrilldown(null);
            return;
        }
        const filtered = selectedMonthlyBalance.transactions.filter((transaction) => transaction.category === categoryId &&
            (kind === 'income' ? transaction.amount >= 0 : transaction.amount < 0));
        openCategoryDrilldown('monthly', selectedMonthlyKey, selectedMonthlyLabel, kind, categoryId, filtered);
        setActiveReportView('monthly');
    };
    const handleSelectYearlyCategory = (categoryId, kind) => {
        const filtered = selectedYearlyTransactions.filter((transaction) => transaction.category === categoryId &&
            (kind === 'income' ? transaction.amount >= 0 : transaction.amount < 0));
        openCategoryDrilldown('yearly', selectedYear, selectedYear, kind, categoryId, filtered);
        setActiveReportView('yearly');
    };
    const yearlyDistributions = useMemo(() => {
        const bucket = distributionsByYear.get(selectedYear);
        if (!bucket) {
            return {
                expense: { entries: [], total: 0 },
                income: { entries: [], total: 0 }
            };
        }
        const expenseEntries = Object.entries(bucket.expense)
            .map(([category, total]) => ({ category, total }))
            .sort((a, b) => b.total - a.total)
            .slice(0, 10);
        const incomeEntries = Object.entries(bucket.income)
            .map(([category, total]) => ({ category, total }))
            .sort((a, b) => b.total - a.total)
            .slice(0, 10);
        return {
            expense: {
                entries: expenseEntries,
                total: expenseEntries.reduce((acc, entry) => acc + entry.total, 0)
            },
            income: {
                entries: incomeEntries,
                total: incomeEntries.reduce((acc, entry) => acc + entry.total, 0)
            }
        };
    }, [distributionsByYear, selectedYear]);
    useEffect(() => {
        if (!categoryDrilldown)
            return;
        if (categoryDrilldown.scope === 'monthly' && categoryDrilldown.scopeKey !== selectedMonthlyKey) {
            setCategoryDrilldown(null);
            return;
        }
        if (categoryDrilldown.scope === 'yearly' && categoryDrilldown.scopeKey !== selectedYear) {
            setCategoryDrilldown(null);
        }
    }, [categoryDrilldown, selectedMonthlyKey, selectedYear]);
    const categoryDrilldownData = useMemo(() => {
        if (!categoryDrilldown) {
            return null;
        }
        const isExpense = categoryDrilldown.kind === 'expense';
        const amountFor = (transaction) => isExpense ? Math.abs(transaction.amount) : transaction.amount;
        const periodFormatter = categoryDrilldown.scope === 'monthly'
            ? new Intl.DateTimeFormat(settings.locale, {
                month: 'short',
                day: 'numeric',
                weekday: 'short'
            })
            : new Intl.DateTimeFormat(settings.locale, { month: 'long' });
        const transactionFormatter = new Intl.DateTimeFormat(settings.locale, {
            month: 'short',
            day: 'numeric'
        });
        const periodTotals = new Map();
        categoryDrilldown.transactions.forEach((transaction) => {
            const periodKey = categoryDrilldown.scope === 'monthly'
                ? transaction.date
                : transaction.month ?? transaction.date.slice(0, 7);
            const amount = amountFor(transaction);
            const displayDate = categoryDrilldown.scope === 'monthly'
                ? new Date(transaction.date)
                : new Date(`${periodKey}-01`);
            const existing = periodTotals.get(periodKey);
            if (existing) {
                existing.total += amount;
            }
            else {
                periodTotals.set(periodKey, { total: amount, displayDate });
            }
        });
        const breakdown = Array.from(periodTotals.entries())
            .map(([key, value]) => ({
            key,
            total: value.total,
            label: periodFormatter.format(value.displayDate)
        }))
            .sort((a, b) => b.total - a.total);
        const sortedTransactions = [...categoryDrilldown.transactions].sort((a, b) => b.date.localeCompare(a.date));
        const totalAmount = sortedTransactions.reduce((acc, transaction) => acc + amountFor(transaction), 0);
        const averageValue = breakdown.length ? totalAmount / breakdown.length : 0;
        const recentTransactions = sortedTransactions.slice(0, 6).map((transaction) => ({
            id: transaction.id,
            label: transactionFormatter.format(new Date(transaction.date)),
            description: transaction.description,
            amount: amountFor(transaction)
        }));
        return {
            breakdown,
            totalAmount,
            averageValue,
            recentTransactions,
            unitLabel: categoryDrilldown.scope === 'monthly' ? 'day' : 'month'
        };
    }, [categoryDrilldown, settings.locale]);
    const yearlySlices = yearlyDistributions[yearlyChartKind].entries.map((slice) => ({
        label: resolveCategoryName(slice.category),
        value: slice.total
    }));
    const yearlyTotal = yearlyDistributions[yearlyChartKind].total;
    const yearlyExpenseEntries = yearlyDistributions.expense.entries;
    const yearlyExpenseTotal = yearlyDistributions.expense.total;
    const yearlyIncomeEntries = yearlyDistributions.income.entries;
    const yearlyIncomeTotal = yearlyDistributions.income.total;
    const monthlyYearChips = availableMonthlyYears.length > 1 ? (_jsx("div", { className: "mt-3 flex flex-wrap gap-2", children: availableMonthlyYears.map((year) => (_jsx("button", { type: "button", onClick: () => setSelectedMonthlyYear(year), className: `rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-wider transition ${selectedMonthlyYear === year
                ? 'border-brand-secondary text-brand-secondary'
                : 'border-slate-700 text-slate-300 hover:border-brand-secondary/60 hover:text-brand-secondary'}`, children: year }, year))) })) : null;
    return (_jsxs("div", { className: "space-y-6 pb-24", children: [_jsx("header", { className: "space-y-1", children: _jsx("h1", { className: "text-lg font-semibold text-slate-200", children: "Reports" }) }), _jsxs("div", { className: "grid grid-cols-2 gap-2", children: [_jsx("button", { type: "button", onClick: () => setActiveReportView('monthly'), className: `rounded-2xl py-3 text-sm font-semibold uppercase tracking-wider transition ${activeReportView === 'monthly'
                            ? 'bg-brand-primary text-white shadow'
                            : 'bg-slate-800 text-slate-200 hover:bg-slate-700'}`, children: "Monthly" }), _jsx("button", { type: "button", onClick: () => setActiveReportView('yearly'), className: `rounded-2xl py-3 text-sm font-semibold uppercase tracking-wider transition ${activeReportView === 'yearly'
                            ? 'bg-brand-primary text-white shadow'
                            : 'bg-slate-800 text-slate-200 hover:bg-slate-700'}`, children: "Yearly" })] }), activeReportView === 'monthly' && (_jsxs(_Fragment, { children: [monthlyYearChips, _jsx("div", { className: "mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-12", children: Array.from({ length: 12 }, (_, index) => index + 1).map((monthNumber) => {
                            const isSelected = selectedMonthlyMonth === monthNumber;
                            const monthKey = `${selectedMonthlyYear}-${monthNumber.toString().padStart(2, '0')}`;
                            const hasData = (monthlyAggregates[monthKey]?.transactions.length ?? 0) > 0;
                            const label = monthNameFormatter.format(new Date(Date.UTC(2000, monthNumber - 1, 1)));
                            return (_jsx("button", { type: "button", onClick: () => setSelectedMonthlyMonth(monthNumber), className: `rounded-full px-3 py-2 text-xs font-semibold uppercase tracking-wider transition ${isSelected
                                    ? 'bg-brand-primary text-white'
                                    : hasData
                                        ? 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                                        : 'bg-slate-900 text-slate-500 hover:bg-slate-800'}`, children: label }, monthNumber));
                        }) }), _jsxs("section", { className: "mt-5 rounded-3xl border border-white/20 bg-slate-900/60 p-5 shadow", children: [_jsxs("div", { className: "flex flex-wrap items-center justify-between gap-3", children: [_jsxs("div", { children: [_jsx("p", { className: "text-xs uppercase text-slate-500", children: "Monthly overview" }), _jsx("h2", { className: "text-base font-semibold text-slate-200", children: selectedMonthlyLabel })] }), _jsxs("p", { className: "text-xs text-slate-400", children: [selectedMonthlyBalance?.transactions.length ?? 0, " entries tracked"] })] }), _jsxs("div", { className: "mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5", children: [_jsxs("div", { className: "min-w-0 rounded-2xl border border-white/20 bg-slate-950/30 p-4", children: [_jsx("p", { className: "text-xs uppercase text-slate-400", children: "Net balance" }), _jsx("p", { className: `mt-2 text-xl font-semibold sm:text-2xl ${monthlySummaryNet >= 0 ? 'text-emerald-300' : 'text-rose-300'}`, children: formatCurrency(monthlySummaryNet, settings.locale, settings.currency) }), _jsx("p", { className: "text-xs text-slate-500", children: "Income minus expenses" })] }), _jsxs("div", { className: "min-w-0 rounded-2xl border border-white/20 bg-slate-950/30 p-4", children: [_jsx("p", { className: "text-xs uppercase text-slate-400", children: "Income" }), _jsx("p", { className: "mt-2 text-xl font-semibold text-emerald-300 sm:text-2xl", children: formatCurrency(monthlySummaryIncome, settings.locale, settings.currency) }), _jsx("p", { className: "text-xs text-slate-500", children: "All deposits" })] }), _jsxs("div", { className: "min-w-0 rounded-2xl border border-white/20 bg-slate-950/30 p-4", children: [_jsx("p", { className: "text-xs uppercase text-slate-400", children: "Expenses" }), _jsx("p", { className: "mt-2 text-xl font-semibold text-rose-300 sm:text-2xl", children: formatCurrency(monthlySummaryExpenses, settings.locale, settings.currency) }), _jsx("p", { className: "text-xs text-slate-500", children: "All spending" })] }), _jsxs("div", { className: "min-w-0 rounded-2xl border border-white/20 bg-slate-950/30 p-4", children: [_jsx("p", { className: "text-xs uppercase text-slate-400", children: "Ending balance" }), _jsx("p", { className: "mt-2 text-xl font-semibold text-slate-100 sm:text-2xl", children: formatCurrency(monthlySummaryEnding, settings.locale, settings.currency) }), _jsx("p", { className: "text-xs text-slate-500", children: "After activity" })] }), _jsxs("div", { className: "min-w-0 rounded-2xl border border-white/20 bg-slate-950/30 p-4", children: [_jsx("p", { className: "text-xs uppercase text-slate-400", children: "Carry-over" }), _jsx("p", { className: "mt-2 text-xl font-semibold text-slate-100 sm:text-2xl", children: formatCurrency(monthlySummaryCarryOver, settings.locale, settings.currency) }), _jsx("p", { className: "text-xs text-slate-500", children: "Sent to next month" })] })] }), _jsxs("div", { className: "mt-6 grid gap-4 sm:grid-cols-2", children: [_jsx(CategorySummaryList, { title: "Expenses by category", entries: monthlyExpenseEntries, resolveCategoryName: resolveCategoryName, total: monthlyExpenseTotal, settings: settings, accent: "expense", onSelectCategory: handleSelectMonthlyCategory, emptyLabel: "No expenses recorded for this month." }), _jsx(CategorySummaryList, { title: "Income by category", entries: monthlyIncomeEntries, resolveCategoryName: resolveCategoryName, total: monthlyIncomeTotal, settings: settings, accent: "income", onSelectCategory: handleSelectMonthlyCategory, emptyLabel: "No income recorded for this month." })] })] }), _jsxs("section", { className: "mt-5 rounded-3xl border border-white/20 bg-slate-900/60 p-5 shadow", children: [_jsx("h2", { className: "text-base font-semibold text-slate-200", children: "Monthly balance history" }), _jsxs("ul", { className: "mt-4 space-y-3 text-sm", children: [monthlySummaries.map((summary) => (_jsxs("li", { className: "flex items-center justify-between rounded-2xl bg-slate-900/70 px-4 py-3", children: [_jsxs("div", { children: [_jsx("p", { className: "font-semibold text-slate-100", children: summary.month }), _jsxs("p", { className: "text-xs text-slate-400", children: ["Ending balance:", ' ', _jsx("span", { className: "font-semibold text-slate-100", children: formatCurrency(summary.endingBalance, settings.locale, settings.currency) }), ' | ', "Carry-over:", ' ', _jsx("span", { className: "font-semibold text-slate-100", children: formatCurrency(summary.carryOver, settings.locale, settings.currency) })] })] }), _jsxs("div", { className: "text-right", children: [_jsx("p", { className: "text-xs uppercase text-slate-400", children: "Net" }), _jsx("p", { className: `text-sm font-semibold ${summary.netBalance >= 0 ? 'text-emerald-400' : 'text-rose-400'}`, children: formatCurrency(summary.netBalance, settings.locale, settings.currency) })] })] }, summary.month))), !monthlySummaries.length && (_jsx("li", { className: "rounded-2xl bg-slate-900/70 px-4 py-3 text-sm text-slate-400", children: "No monthly data available yet." }))] })] }), _jsxs("section", { className: "mt-5 rounded-3xl border border-white/20 bg-slate-900/60 p-5 shadow", children: [_jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2", children: [_jsx("h2", { className: "text-base font-semibold text-slate-200", children: "Monthly chart" }), _jsx("div", { className: "flex flex-wrap gap-2", children: ['expense', 'income'].map((kind) => (_jsx("button", { type: "button", onClick: () => setMonthlyChartKind(kind), className: `rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wider transition ${monthlyChartKind === kind
                                                ? 'bg-brand-primary text-white'
                                                : 'bg-slate-800 text-slate-200 hover:bg-slate-700'}`, children: kind === 'income' ? 'Income' : 'Expenses' }, kind))) })] }), _jsx("div", { className: "mt-4", children: _jsx(PieChart, { slices: monthlySlices, emptyMessage: `No ${monthlyChartKind === 'income' ? 'income' : 'expense'} data recorded for ${selectedMonthlyLabel}.` }) }), _jsxs("div", { className: "mt-6 grid gap-4 lg:grid-cols-2", children: [_jsx(CategorySummaryList, { title: "Top expense categories", accent: "expense", entries: monthlyExpenseEntries, resolveCategoryName: resolveCategoryName, total: monthlyExpenseTotal, settings: settings }), _jsx(CategorySummaryList, { title: "Top income categories", accent: "income", entries: monthlyIncomeEntries, resolveCategoryName: resolveCategoryName, total: monthlyIncomeTotal, settings: settings })] })] })] })), activeReportView === 'yearly' && (_jsxs(_Fragment, { children: [_jsx("div", { className: "mt-3 flex flex-wrap gap-2", children: availableYears.map((year) => (_jsx("button", { type: "button", onClick: () => setSelectedYear(year), className: `rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wider transition ${selectedYear === year
                                ? 'bg-brand-secondary text-white'
                                : 'bg-slate-800 text-slate-200 hover:bg-slate-700'}`, children: year }, year))) }), _jsxs("section", { className: "mt-5 rounded-3xl border border-white/20 bg-slate-900/60 p-5 shadow", children: [_jsx("h2", { className: "text-base font-semibold text-slate-200", children: "Yearly performance" }), _jsxs("ul", { className: "mt-4 space-y-3 text-sm", children: [yearlyTotals.map((year) => (_jsxs("li", { className: "flex items-center justify-between rounded-2xl bg-slate-900/70 px-4 py-3", children: [_jsxs("div", { children: [_jsx("p", { className: "font-semibold text-slate-100", children: year.year }), _jsxs("p", { className: "text-xs text-slate-400", children: ["Income:", ' ', _jsx("span", { className: "font-semibold text-emerald-300", children: formatCurrency(year.income, settings.locale, settings.currency) }), ' | ', "Expenses:", ' ', _jsx("span", { className: "font-semibold text-rose-300", children: formatCurrency(year.expenses, settings.locale, settings.currency) })] })] }), _jsxs("div", { className: "text-right", children: [_jsx("p", { className: "text-xs uppercase text-slate-400", children: "Net" }), _jsx("p", { className: `text-sm font-semibold ${year.net >= 0 ? 'text-emerald-400' : 'text-rose-400'}`, children: formatCurrency(year.net, settings.locale, settings.currency) })] })] }, year.year))), !yearlyTotals.length && (_jsx("li", { className: "rounded-2xl bg-slate-900/70 px-4 py-3 text-sm text-slate-400", children: "No yearly data available yet." }))] })] }), _jsxs("section", { className: "mt-5 rounded-3xl border border-white/20 bg-slate-900/60 p-5 shadow", children: [_jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2", children: [_jsx("h2", { className: "text-base font-semibold text-slate-200", children: "Yearly chart" }), _jsx("div", { className: "flex flex-wrap gap-2", children: ['expense', 'income'].map((kind) => (_jsx("button", { type: "button", onClick: () => setYearlyChartKind(kind), className: `rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wider transition ${yearlyChartKind === kind
                                                ? 'bg-brand-secondary text-white'
                                                : 'bg-slate-800 text-slate-200 hover:bg-slate-700'}`, children: kind === 'income' ? 'Income' : 'Expenses' }, kind))) })] }), _jsx("div", { className: "mt-4", children: _jsx(PieChart, { slices: yearlySlices, emptyMessage: `No ${yearlyChartKind === 'income' ? 'income' : 'expense'} data recorded for ${selectedYear}.` }) }), _jsxs("div", { className: "mt-6 grid gap-4 lg:grid-cols-2", children: [_jsx(CategorySummaryList, { title: "Top expense categories", accent: "expense", entries: yearlyExpenseEntries, resolveCategoryName: resolveCategoryName, total: yearlyExpenseTotal, settings: settings, onSelectCategory: handleSelectYearlyCategory }), _jsx(CategorySummaryList, { title: "Top income categories", accent: "income", entries: yearlyIncomeEntries, resolveCategoryName: resolveCategoryName, total: yearlyIncomeTotal, settings: settings, onSelectCategory: handleSelectYearlyCategory })] })] })] })), categoryDrilldown && categoryDrilldownData && (_jsxs("section", { className: "mt-6 rounded-3xl border border-white/20 bg-slate-950/80 p-5 shadow-lg", children: [_jsxs("div", { className: "flex flex-wrap items-start justify-between gap-3", children: [_jsxs("div", { children: [_jsxs("p", { className: "text-xs uppercase text-slate-500", children: [categoryDrilldown.scope === 'monthly' ? 'Monthly focus' : 'Yearly focus', " \u00B7", ' ', categoryDrilldown.periodLabel] }), _jsx("h2", { className: "text-lg font-semibold text-slate-100", children: categoryDrilldown.categoryName }), _jsxs("p", { className: "text-xs text-slate-400", children: [categoryDrilldown.transactions.length, ' ', categoryDrilldown.transactions.length === 1 ? 'entry' : 'entries', " \u00B7", ' ', categoryDrilldown.kind === 'income' ? 'Income' : 'Expense'] })] }), _jsx("button", { type: "button", onClick: () => setCategoryDrilldown(null), className: "rounded-full border border-slate-700 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-300 transition hover:border-slate-500 hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60", children: "Close" })] }), _jsxs("div", { className: "mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4", children: [_jsxs("div", { className: "rounded-2xl border border-white/20 bg-slate-900/60 p-4", children: [_jsx("p", { className: "text-xs uppercase text-slate-400", children: "Total" }), _jsx("p", { className: "mt-2 text-2xl font-semibold text-slate-50", children: formatCurrency(categoryDrilldownData.totalAmount, settings.locale, settings.currency) }), _jsx("p", { className: "text-xs text-slate-500", children: "Across this period" })] }), _jsxs("div", { className: "rounded-2xl border border-white/20 bg-slate-900/60 p-4", children: [_jsxs("p", { className: "text-xs uppercase text-slate-400", children: ["Avg per ", categoryDrilldownData.unitLabel] }), _jsx("p", { className: "mt-2 text-2xl font-semibold text-slate-100", children: formatCurrency(categoryDrilldownData.averageValue, settings.locale, settings.currency) }), _jsx("p", { className: "text-xs text-slate-500", children: "Smoothed view" })] }), _jsxs("div", { className: "rounded-2xl border border-white/20 bg-slate-900/60 p-4", children: [_jsxs("p", { className: "text-xs uppercase text-slate-400", children: ["Top ", categoryDrilldownData.unitLabel === 'day' ? 'day' : 'month'] }), categoryDrilldownData.breakdown.length ? (_jsxs(_Fragment, { children: [_jsx("p", { className: "mt-2 text-base font-semibold text-slate-100", children: categoryDrilldownData.breakdown[0].label }), _jsx("p", { className: "text-2xl font-semibold text-slate-50", children: formatCurrency(categoryDrilldownData.breakdown[0].total, settings.locale, settings.currency) })] })) : (_jsx("p", { className: "mt-2 text-sm text-slate-500", children: "No activity yet" }))] }), _jsxs("div", { className: "rounded-2xl border border-white/20 bg-slate-900/60 p-4", children: [_jsx("p", { className: "text-xs uppercase text-slate-400", children: "Most recent" }), categoryDrilldownData.recentTransactions.length ? (_jsxs(_Fragment, { children: [_jsx("p", { className: "mt-2 text-base font-semibold text-slate-100", children: categoryDrilldownData.recentTransactions[0].label }), _jsx("p", { className: "text-sm text-slate-400", children: categoryDrilldownData.recentTransactions[0].description || 'Untitled entry' }), _jsx("p", { className: "text-2xl font-semibold text-slate-50", children: formatCurrency(categoryDrilldownData.recentTransactions[0].amount, settings.locale, settings.currency) })] })) : (_jsx("p", { className: "mt-2 text-sm text-slate-500", children: "No transactions captured" }))] })] }), _jsxs("div", { className: "mt-6 grid gap-4 lg:grid-cols-2", children: [_jsxs("div", { className: "rounded-2xl border border-white/20 bg-slate-900/40 p-4", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("h3", { className: "text-sm font-semibold text-slate-200", children: ["Top ", categoryDrilldownData.unitLabel === 'day' ? 'days' : 'months'] }), _jsx("span", { className: "text-xs text-slate-500", children: "Sorted by amount" })] }), categoryDrilldownData.breakdown.length ? (_jsx("ul", { className: "mt-3 space-y-2 text-sm", children: categoryDrilldownData.breakdown.slice(0, 5).map((segment) => (_jsxs("li", { className: "flex items-center justify-between rounded-xl bg-slate-900/60 px-3 py-2", children: [_jsx("span", { className: "text-slate-300", children: segment.label }), _jsx("span", { className: "font-semibold text-slate-100", children: formatCurrency(segment.total, settings.locale, settings.currency) })] }, segment.key))) })) : (_jsx("p", { className: "mt-3 text-xs text-slate-500", children: "No grouped data to display yet." }))] }), _jsxs("div", { className: "rounded-2xl border border-white/20 bg-slate-900/40 p-4", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("h3", { className: "text-sm font-semibold text-slate-200", children: "Recent transactions" }), _jsxs("span", { className: "text-xs text-slate-500", children: ["Showing ", categoryDrilldownData.recentTransactions.length, " of", ' ', categoryDrilldown.transactions.length] })] }), categoryDrilldownData.recentTransactions.length ? (_jsx("ul", { className: "mt-3 space-y-2 text-sm", children: categoryDrilldownData.recentTransactions.map((transaction) => (_jsxs("li", { className: "flex items-center justify-between rounded-xl bg-slate-900/60 px-3 py-2", children: [_jsxs("div", { children: [_jsx("p", { className: "font-semibold text-slate-100", children: transaction.label }), _jsx("p", { className: "text-xs text-slate-500", children: transaction.description || 'Untitled entry' })] }), _jsx("span", { className: "font-semibold text-slate-100", children: formatCurrency(transaction.amount, settings.locale, settings.currency) })] }, transaction.id))) })) : (_jsx("p", { className: "mt-3 text-xs text-slate-500", children: "No recent transactions for this category." }))] })] })] }))] }));
};
