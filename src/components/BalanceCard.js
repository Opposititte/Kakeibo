import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { formatCurrency } from '../utils';
import { CategoryBalances } from './CategoryBalances';
import { useAppState } from '../hooks';
export const BalanceCard = ({ monthlyBalance, categoryBalances, variant = 'default' }) => {
    const { state: { settings } } = useAppState();
    if (!monthlyBalance) {
        return (_jsx("div", { className: "rounded-3xl bg-slate-800 p-6 shadow-lg", children: _jsx("p", { className: "text-sm text-slate-400", children: "No data available" }) }));
    }
    const { locale, currency } = settings;
    const isCompact = variant === 'compact';
    const containerClasses = isCompact
        ? 'rounded-3xl border border-white/20 bg-gradient-to-br from-slate-800 to-slate-900 p-4 shadow-md'
        : 'rounded-3xl border border-white/20 bg-gradient-to-br from-slate-800 to-slate-900 p-6 shadow-lg';
    const monthHeadingClass = isCompact
        ? 'text-xs font-semibold uppercase tracking-widest text-slate-400'
        : 'text-sm font-semibold uppercase tracking-widest text-slate-400';
    const labelClass = isCompact
        ? 'text-[11px] uppercase text-slate-400'
        : 'text-xs uppercase text-slate-400';
    const netBalanceClass = isCompact
        ? 'mt-1 text-2xl font-bold text-slate-50'
        : 'mt-1 text-3xl font-bold text-slate-50';
    const sectionSpacing = isCompact ? 'mt-4' : 'mt-6';
    const gridGap = isCompact ? 'gap-3' : 'gap-4';
    const cardPadding = isCompact ? 'p-3' : 'p-4';
    const subValueClass = isCompact
        ? 'mt-1 text-base font-semibold'
        : 'mt-2 text-lg font-semibold';
    const hasCategoryBalances = categoryBalances && Object.keys(categoryBalances).length > 0;
    return (_jsxs("section", { "aria-label": "Monthly financial summary", className: containerClasses, children: [_jsx("h2", { className: monthHeadingClass, children: monthlyBalance.month }), _jsx("p", { className: `${labelClass} mt-3`, children: "Net Balance" }), _jsx("p", { className: netBalanceClass, children: formatCurrency(monthlyBalance.netBalance, locale, currency) }), _jsxs("div", { className: `${sectionSpacing} grid grid-cols-2 ${gridGap} text-sm`, children: [_jsxs("div", { className: `rounded-2xl bg-slate-900/50 ${cardPadding}`, children: [_jsx("p", { className: "text-slate-400", children: "Income" }), _jsx("p", { className: `${subValueClass} text-emerald-400`, children: formatCurrency(monthlyBalance.totalIncome, locale, currency) })] }), _jsxs("div", { className: `rounded-2xl bg-slate-900/50 ${cardPadding}`, children: [_jsx("p", { className: "text-slate-400", children: "Expenses" }), _jsx("p", { className: `${subValueClass} text-rose-400`, children: formatCurrency(monthlyBalance.totalExpenses, locale, currency) })] })] }), _jsxs("div", { className: `mt-4 grid grid-cols-2 ${gridGap} text-sm`, children: [_jsxs("div", { className: `rounded-2xl bg-slate-900/40 ${cardPadding}`, children: [_jsx("p", { className: "text-slate-400", children: "Carry-over" }), _jsx("p", { className: `${subValueClass} text-slate-100`, children: formatCurrency(monthlyBalance.carryOverBalance, locale, currency) })] }), _jsxs("div", { className: `rounded-2xl bg-slate-900/40 ${cardPadding}`, children: [_jsx("p", { className: "text-slate-400", children: "Ending balance" }), _jsx("p", { className: `${subValueClass} text-slate-100`, children: formatCurrency(monthlyBalance.endingBalance, locale, currency) })] })] }), hasCategoryBalances && (_jsx("div", { className: sectionSpacing, children: _jsx(CategoryBalances, { balances: categoryBalances, variant: "embedded" }) }))] }));
};
