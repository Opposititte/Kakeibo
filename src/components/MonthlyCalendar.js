import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { addDays, format, getDay, getDaysInMonth, parseISO, startOfMonth } from 'date-fns';
import { formatCurrency } from '../utils';
import { useAppState } from '../hooks';
const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const MonthlyCalendar = ({ monthKey, transactions, selectedDate, onSelectDate }) => {
    const { state: { settings } } = useAppState();
    const firstOfMonth = startOfMonth(parseISO(`${monthKey}-01`));
    const startWeekday = getDay(firstOfMonth);
    const daysInMonth = getDaysInMonth(firstOfMonth);
    const totalCells = Math.ceil((startWeekday + daysInMonth) / 7) * 7;
    const dailyActivity = transactions.reduce((acc, transaction) => {
        const date = parseISO(transaction.date);
        if (Number.isNaN(date.getTime()))
            return acc;
        if (date.getMonth() !== firstOfMonth.getMonth() || date.getFullYear() !== firstOfMonth.getFullYear()) {
            return acc;
        }
        const day = date.getDate();
        const entry = acc[day] ?? { income: 0, expense: 0 };
        if (transaction.amount >= 0) {
            entry.income += transaction.amount;
        }
        else {
            entry.expense += Math.abs(transaction.amount);
        }
        acc[day] = entry;
        return acc;
    }, {});
    return (_jsxs("div", { className: "rounded-3xl bg-slate-900/60 p-4 shadow", children: [_jsxs("div", { className: "mb-3 flex items-center justify-between", children: [_jsx("h3", { className: "text-sm font-semibold text-slate-200", children: "Calendar view" }), _jsxs("span", { className: "text-xs text-slate-400", children: ["Showing daily activity for ", format(firstOfMonth, 'MMMM yyyy')] })] }), _jsxs("div", { className: "grid grid-cols-7 gap-2 text-xs", children: [WEEKDAY_LABELS.map((label) => (_jsx("div", { className: "text-center font-semibold uppercase tracking-wider text-slate-500", children: label }, label))), Array.from({ length: totalCells }).map((_, index) => {
                        const dayNumber = index - startWeekday + 1;
                        const inCurrentMonth = dayNumber > 0 && dayNumber <= daysInMonth;
                        if (!inCurrentMonth) {
                            return _jsx("div", { className: "min-h-[72px]" }, index);
                        }
                        const currentDate = addDays(firstOfMonth, dayNumber - 1);
                        const isoDate = format(currentDate, 'yyyy-MM-dd');
                        const activity = dailyActivity[dayNumber] ?? { income: 0, expense: 0 };
                        const { income, expense } = activity;
                        const isSelected = selectedDate === isoDate;
                        const handleClick = () => {
                            if (!onSelectDate)
                                return;
                            onSelectDate(isSelected ? null : isoDate);
                        };
                        return (_jsxs("button", { type: "button", onClick: handleClick, "aria-pressed": isSelected, className: `flex h-full min-h-[72px] w-full flex-col justify-between rounded-2xl border p-2 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60 ${isSelected
                                ? 'border-brand-primary/60 bg-brand-primary/20 text-slate-100'
                                : 'border-slate-800 bg-slate-950/60 text-slate-200 hover:border-brand-primary/40 hover:bg-slate-900'}`, children: [_jsxs("div", { className: "flex items-center justify-between text-[10px]", children: [_jsx("span", { className: "font-semibold", children: format(currentDate, 'd') }), _jsxs("div", { className: "flex gap-1", children: [income > 0 && (_jsx("span", { className: "h-2 w-2 rounded-full bg-emerald-400", title: formatCurrency(income, settings.locale, settings.currency) })), expense > 0 && (_jsx("span", { className: "h-2 w-2 rounded-full bg-rose-400", title: formatCurrency(expense, settings.locale, settings.currency) }))] })] }), _jsxs("div", { className: "mt-2 space-y-1 text-[10px] leading-tight", children: [income > 0 && (_jsx("p", { className: "font-semibold text-emerald-300", children: formatCurrency(income, settings.locale, settings.currency) })), expense > 0 && (_jsx("p", { className: "font-semibold text-rose-300", children: formatCurrency(expense, settings.locale, settings.currency) }))] }), _jsxs("div", { className: "mt-2 flex gap-1", children: [income > 0 && (_jsx("span", { className: "h-1 w-full rounded-full bg-emerald-500/70", "aria-hidden": "true" })), expense > 0 && (_jsx("span", { className: "h-1 w-full rounded-full bg-rose-500/70", "aria-hidden": "true" }))] })] }, index));
                    })] })] }));
};
