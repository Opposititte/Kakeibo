import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useMemo } from 'react';
export const AllocationInputs = ({ value, onChange, disabled }) => {
    const total = useMemo(() => Object.values(value).reduce((acc, percentage) => acc + percentage, 0), [value]);
    const handleChange = (key, newValue) => {
        onChange({ ...value, [key]: newValue });
    };
    return (_jsxs("fieldset", { className: "space-y-3 rounded-3xl bg-slate-900/60 p-4", children: [_jsxs("legend", { className: "text-sm font-semibold text-slate-200", children: ["Allocation percentages ", _jsx("span", { className: "text-xs text-slate-400", children: "(max 100%)" })] }), _jsx("div", { className: "grid grid-cols-3 gap-3 text-xs font-medium text-slate-400", children: Object.entries(value).map(([key, percentage]) => (_jsxs("label", { className: "flex flex-col gap-1", children: [_jsx("span", { className: "capitalize text-slate-300", children: key }), _jsx("input", { type: "number", min: 0, max: 100, step: 1, disabled: disabled, value: percentage, onChange: (event) => handleChange(key, Number(event.target.value)), className: "rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30" })] }, key))) }), _jsxs("p", { className: `text-xs font-semibold ${total > 100 ? 'text-rose-400' : 'text-slate-400'}`, "aria-live": "polite", children: ["Total allocation: ", total, "%"] })] }));
};
