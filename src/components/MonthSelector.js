import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import { addMonths, format } from 'date-fns';
import { useEffect, useMemo, useRef, useState } from 'react';
import { getMonthKey, startOfMonth } from '../utils';
const MONTH_INDICES = Array.from({ length: 12 }, (_, index) => index);
export const MonthSelector = ({ value, onChange }) => {
    const date = startOfMonth(value);
    const monthLabel = format(date, 'MMMM yyyy');
    const selectedYear = date.getFullYear();
    const selectedMonthIndex = date.getMonth();
    const containerRef = useRef(null);
    const [isPickerOpen, setIsPickerOpen] = useState(false);
    const [pickerYear, setPickerYear] = useState(selectedYear);
    useEffect(() => {
        setPickerYear(selectedYear);
    }, [selectedYear]);
    useEffect(() => {
        if (!isPickerOpen)
            return;
        const handleClickOutside = (event) => {
            if (!containerRef.current?.contains(event.target)) {
                setIsPickerOpen(false);
            }
        };
        const handleKey = (event) => {
            if (event.key === 'Escape') {
                setIsPickerOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleKey);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKey);
        };
    }, [isPickerOpen]);
    const monthNames = useMemo(() => MONTH_INDICES.map((monthIndex) => format(new Date(Date.UTC(pickerYear, monthIndex, 1)), 'MMM')), [pickerYear]);
    const handlePrev = () => {
        const previousMonth = addMonths(date, -1);
        onChange(getMonthKey(previousMonth));
    };
    const handleNext = () => {
        const nextMonth = addMonths(date, 1);
        onChange(getMonthKey(nextMonth));
    };
    const handleSelectMonth = (monthIndex) => {
        const nextDate = new Date(Date.UTC(pickerYear, monthIndex, 1));
        onChange(getMonthKey(nextDate));
        setIsPickerOpen(false);
    };
    return (_jsxs("div", { ref: containerRef, className: "relative flex items-center justify-between rounded-2xl bg-slate-800 px-4 py-3", children: [_jsx("button", { type: "button", "aria-label": "Previous month", onClick: handlePrev, className: "rounded-full p-2 text-slate-300 transition hover:bg-slate-700/80 hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60", children: _jsx(ChevronLeftIcon, { className: "h-5 w-5", "aria-hidden": "true" }) }), _jsx("button", { type: "button", onClick: () => setIsPickerOpen((prev) => !prev), "aria-haspopup": "dialog", "aria-expanded": isPickerOpen, className: "text-sm font-semibold uppercase tracking-wider text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60", children: monthLabel }), _jsx("button", { type: "button", "aria-label": "Next month", onClick: handleNext, className: "rounded-full p-2 text-slate-300 transition hover:bg-slate-700/80 hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60", children: _jsx(ChevronRightIcon, { className: "h-5 w-5", "aria-hidden": "true" }) }), isPickerOpen && (_jsxs("div", { className: "absolute left-1/2 top-full z-30 mt-3 w-64 -translate-x-1/2 rounded-2xl border border-slate-700 bg-slate-900/95 p-4 shadow-xl backdrop-blur", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("button", { type: "button", onClick: () => setPickerYear((prev) => prev - 1), className: "rounded-full p-2 text-slate-300 transition hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60", children: _jsx(ChevronLeftIcon, { className: "h-4 w-4", "aria-hidden": "true" }) }), _jsx("p", { className: "text-sm font-semibold text-slate-200", children: pickerYear }), _jsx("button", { type: "button", onClick: () => setPickerYear((prev) => prev + 1), className: "rounded-full p-2 text-slate-300 transition hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60", children: _jsx(ChevronRightIcon, { className: "h-4 w-4", "aria-hidden": "true" }) })] }), _jsx("div", { className: "mt-3 grid grid-cols-3 gap-2", children: MONTH_INDICES.map((monthIndex) => {
                            const isSelected = pickerYear === selectedYear && monthIndex === selectedMonthIndex;
                            return (_jsx("button", { type: "button", onClick: () => handleSelectMonth(monthIndex), className: `rounded-xl px-3 py-2 text-xs font-semibold uppercase tracking-wider transition ${isSelected
                                    ? 'bg-brand-primary text-white'
                                    : 'bg-slate-800 text-slate-200 hover:bg-slate-700'}`, children: monthNames[monthIndex] }, monthIndex));
                        }) })] }))] }));
};
