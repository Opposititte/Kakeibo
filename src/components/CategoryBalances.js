import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from 'react';
import { formatCurrency } from '../utils';
import { useAppState } from '../hooks';
export const CategoryBalances = ({ balances, variant = 'standalone' }) => {
    const { state: { settings, categories }, actions: { adjustCategoryBalance, transferCategoryBalance } } = useAppState();
    const categoryLookup = useMemo(() => categories.reduce((acc, category) => {
        acc[category.id] = category.name;
        return acc;
    }, {}), [categories]);
    const availableCategories = useMemo(() => {
        const ids = new Set(Object.keys(balances));
        categories.forEach((category) => ids.add(category.id));
        return Array.from(ids);
    }, [balances, categories]);
    const canTransfer = availableCategories.length >= 2;
    const [showControls, setShowControls] = useState(false);
    const [adjustForm, setAdjustForm] = useState(() => ({
        category: availableCategories[0] ?? 'savings',
        amount: '',
        mode: 'deposit'
    }));
    const [transferForm, setTransferForm] = useState(() => ({
        from: availableCategories[0] ?? 'savings',
        to: availableCategories[1] ?? availableCategories[0] ?? 'investment',
        amount: ''
    }));
    const [adjustError, setAdjustError] = useState(null);
    const [transferError, setTransferError] = useState(null);
    useEffect(() => {
        if (!availableCategories.length)
            return;
        setAdjustForm((prev) => {
            const nextCategory = availableCategories.includes(prev.category)
                ? prev.category
                : availableCategories[0];
            return { ...prev, category: nextCategory };
        });
        setTransferForm((prev) => {
            const nextFrom = availableCategories.includes(prev.from)
                ? prev.from
                : availableCategories[0];
            const fallbackTo = availableCategories.find((candidate) => candidate !== nextFrom) ?? nextFrom;
            const nextTo = availableCategories.includes(prev.to) ? prev.to : fallbackTo;
            return { ...prev, from: nextFrom, to: nextTo };
        });
    }, [availableCategories]);
    const handleAdjustSubmit = (event) => {
        event.preventDefault();
        const parsedAmount = Number.parseFloat(adjustForm.amount);
        if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
            setAdjustError('Enter an amount greater than 0.');
            return;
        }
        const delta = adjustForm.mode === 'deposit' ? parsedAmount : -parsedAmount;
        adjustCategoryBalance(adjustForm.category, delta);
        setAdjustError(null);
        setAdjustForm((prev) => ({ ...prev, amount: '' }));
    };
    const handleTransferSubmit = (event) => {
        event.preventDefault();
        if (transferForm.from === transferForm.to) {
            setTransferError('Choose two different categories.');
            return;
        }
        const parsedAmount = Number.parseFloat(transferForm.amount);
        if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
            setTransferError('Enter an amount greater than 0.');
            return;
        }
        transferCategoryBalance(transferForm.from, transferForm.to, parsedAmount);
        setTransferError(null);
        setTransferForm((prev) => ({ ...prev, amount: '' }));
    };
    const renderCategoryLabel = (categoryId) => categoryLookup[categoryId] ??
        categoryId
            .split(/[_-]/)
            .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
            .join(' ');
    const renderOptions = () => availableCategories.map((categoryId) => (_jsx("option", { value: categoryId, children: renderCategoryLabel(categoryId) }, categoryId)));
    const containerClasses = variant === 'embedded'
        ? 'rounded-2xl border border-white/10 bg-slate-900/40 p-4'
        : 'rounded-3xl border border-white/20 bg-slate-900/60 p-4 shadow';
    const ContainerTag = (variant === 'embedded' ? 'div' : 'section');
    return (_jsxs(ContainerTag, { "aria-label": "Allocation category balances", className: containerClasses, children: [_jsxs("div", { className: "flex items-center justify-between gap-3", children: [_jsx("h2", { className: "text-sm font-semibold text-slate-200", children: "Category Balances" }), _jsx("button", { type: "button", onClick: () => setShowControls((prev) => !prev), "aria-expanded": showControls, className: "rounded-full bg-slate-800 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-slate-200 transition hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/50", children: showControls ? 'Close' : 'Adjust' })] }), _jsx("dl", { className: "mt-3 space-y-2 text-sm", children: Object.entries(balances).map(([category, amount]) => (_jsxs("div", { className: "flex items-center justify-between rounded-xl bg-slate-800/80 px-3 py-2", children: [_jsx("dt", { className: "text-slate-300", children: renderCategoryLabel(category) }), _jsx("dd", { className: `font-semibold ${amount >= 0 ? 'text-emerald-300' : 'text-rose-300'}`, children: formatCurrency(amount, settings.locale, settings.currency) })] }, category))) }), showControls && (_jsxs("div", { className: "mt-5 grid gap-4 lg:grid-cols-2", children: [_jsxs("form", { onSubmit: handleAdjustSubmit, className: "space-y-4 rounded-2xl bg-slate-800/60 p-6 text-sm text-slate-300", children: [_jsx("h3", { className: "text-xs font-semibold uppercase tracking-widest text-slate-400", children: "Adjust balance" }), _jsxs("div", { className: "space-y-4", children: [_jsxs("label", { className: "flex flex-col gap-2", children: ["Category", _jsx("select", { value: adjustForm.category, onChange: (event) => {
                                                    setAdjustForm((prev) => ({ ...prev, category: event.target.value }));
                                                    setAdjustError(null);
                                                }, className: "rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-base text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-1 focus:ring-brand-primary/60", children: renderOptions() })] }), _jsxs("label", { className: "flex flex-col gap-2", children: ["Amount", _jsx("input", { type: "number", min: "0", step: "0.01", value: adjustForm.amount, onChange: (event) => {
                                                    setAdjustForm((prev) => ({ ...prev, amount: event.target.value }));
                                                    setAdjustError(null);
                                                }, className: "rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-base text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-1 focus:ring-brand-primary/60", placeholder: "0.00" })] }), _jsx("div", { className: "flex gap-3", children: ['deposit', 'withdraw'].map((mode) => (_jsx("button", { type: "button", onClick: () => {
                                                setAdjustForm((prev) => ({ ...prev, mode }));
                                                setAdjustError(null);
                                            }, className: `rounded-full px-4 py-2.5 text-sm font-semibold uppercase tracking-wider transition ${adjustForm.mode === mode
                                                ? mode === 'deposit'
                                                    ? 'bg-emerald-500 text-white'
                                                    : 'bg-rose-500 text-white'
                                                : 'bg-slate-900 text-slate-300 hover:bg-slate-800'}`, children: mode === 'deposit' ? 'Deposit' : 'Withdraw' }, mode))) })] }), adjustError && _jsx("p", { className: "text-xs text-rose-300", children: adjustError }), _jsx("p", { className: "text-xs text-slate-500", children: "Withdrawals can exceed the current amount \u7AB6\u30FBbalances may go negative." }), _jsx("button", { type: "submit", className: "w-full rounded-full bg-brand-primary px-5 py-3 text-sm font-semibold uppercase tracking-wider text-white transition hover:bg-brand-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60", children: "Apply change" })] }), _jsxs("form", { onSubmit: handleTransferSubmit, className: "space-y-4 rounded-2xl bg-slate-800/60 p-6 text-sm text-slate-300", children: [_jsx("h3", { className: "text-xs font-semibold uppercase tracking-widest text-slate-400", children: "Transfer between categories" }), _jsxs("div", { className: "space-y-4", children: [_jsxs("label", { className: "flex flex-col gap-2", children: ["From", _jsx("select", { value: transferForm.from, onChange: (event) => {
                                                    setTransferForm((prev) => ({ ...prev, from: event.target.value }));
                                                    setTransferError(null);
                                                }, className: "rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-base text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-1 focus:ring-brand-primary/60", children: renderOptions() })] }), _jsxs("label", { className: "flex flex-col gap-2", children: ["To", _jsx("select", { value: transferForm.to, onChange: (event) => {
                                                    setTransferForm((prev) => ({ ...prev, to: event.target.value }));
                                                    setTransferError(null);
                                                }, className: "rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-base text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-1 focus:ring-brand-primary/60", children: renderOptions() })] }), _jsxs("label", { className: "flex flex-col gap-2", children: ["Amount", _jsx("input", { type: "number", min: "0", step: "0.01", value: transferForm.amount, onChange: (event) => {
                                                    setTransferForm((prev) => ({ ...prev, amount: event.target.value }));
                                                    setTransferError(null);
                                                }, className: "rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-base text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-1 focus:ring-brand-primary/60", placeholder: "0.00" })] })] }), transferError && _jsx("p", { className: "text-xs text-rose-300", children: transferError }), !canTransfer && (_jsx("p", { className: "text-xs text-slate-500", children: "Add another allocation category to enable transfers." })), _jsx("button", { type: "submit", disabled: !canTransfer, className: `w-full rounded-full px-5 py-3 text-sm font-semibold uppercase tracking-wider transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60 ${canTransfer
                                    ? 'bg-slate-200 text-slate-900 hover:bg-white'
                                    : 'cursor-not-allowed bg-slate-700 text-slate-400 opacity-60'}`, children: "Transfer funds" })] })] }))] }));
};
