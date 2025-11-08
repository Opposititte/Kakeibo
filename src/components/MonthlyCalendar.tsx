import {
  addDays,
  format,
  getDay,
  getDaysInMonth,
  parseISO,
  startOfMonth
} from 'date-fns';

import type { Transaction } from '../types';
import { formatCurrency } from '../utils';
import { useAppState } from '../hooks';

interface MonthlyCalendarProps {
  monthKey: string; // yyyy-MM
  transactions: Transaction[];
  selectedDate?: string | null;
  onSelectDate?: (date: string | null) => void;
}

const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const MonthlyCalendar = ({
  monthKey,
  transactions,
  selectedDate,
  onSelectDate
}: MonthlyCalendarProps) => {
  const {
    state: { settings }
  } = useAppState();

  const firstOfMonth = startOfMonth(parseISO(`${monthKey}-01`));
  const startWeekday = getDay(firstOfMonth);
  const daysInMonth = getDaysInMonth(firstOfMonth);
  const totalCells = Math.ceil((startWeekday + daysInMonth) / 7) * 7;

  const dailyActivity = transactions.reduce<Record<number, { income: number; expense: number }>>(
    (acc, transaction) => {
      const date = parseISO(transaction.date);
      if (Number.isNaN(date.getTime())) return acc;
      if (date.getMonth() !== firstOfMonth.getMonth() || date.getFullYear() !== firstOfMonth.getFullYear()) {
        return acc;
      }
      const day = date.getDate();
      const entry = acc[day] ?? { income: 0, expense: 0 };
      if (transaction.amount >= 0) {
        entry.income += transaction.amount;
      } else {
        entry.expense += Math.abs(transaction.amount);
      }
      acc[day] = entry;
      return acc;
    },
    {}
  );

  return (
    <div className="rounded-3xl bg-slate-900/60 p-4 shadow">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-200">Calendar view</h3>
        <span className="text-xs text-slate-400">
          Showing daily activity for {format(firstOfMonth, 'MMMM yyyy')}
        </span>
      </div>
      <div className="grid grid-cols-7 gap-2 text-xs">
        {WEEKDAY_LABELS.map((label) => (
          <div key={label} className="text-center font-semibold uppercase tracking-wider text-slate-500">
            {label}
          </div>
        ))}
        {Array.from({ length: totalCells }).map((_, index) => {
          const dayNumber = index - startWeekday + 1;
          const inCurrentMonth = dayNumber > 0 && dayNumber <= daysInMonth;
          if (!inCurrentMonth) {
            return <div key={index} className="min-h-[72px]" />;
          }

          const currentDate = addDays(firstOfMonth, dayNumber - 1);
          const isoDate = format(currentDate, 'yyyy-MM-dd');
          const activity = dailyActivity[dayNumber] ?? { income: 0, expense: 0 };
          const { income, expense } = activity;
          const isSelected = selectedDate === isoDate;

          const handleClick = () => {
            if (!onSelectDate) return;
            onSelectDate(isSelected ? null : isoDate);
          };

          return (
            <button
              key={index}
              type="button"
              onClick={handleClick}
              aria-pressed={isSelected}
              className={`flex h-full min-h-[72px] w-full flex-col justify-between rounded-2xl border p-2 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60 ${
                isSelected
                  ? 'border-brand-primary/60 bg-brand-primary/20 text-slate-100'
                  : 'border-slate-800 bg-slate-950/60 text-slate-200 hover:border-brand-primary/40 hover:bg-slate-900'
              }`}
            >
              <div className="flex items-center justify-between text-[10px]">
                <span className="font-semibold">{format(currentDate, 'd')}</span>
                <div className="flex gap-1">
                  {income > 0 && (
                    <span
                      className="h-2 w-2 rounded-full bg-emerald-400"
                      title={formatCurrency(income, settings.locale, settings.currency)}
                    />
                  )}
                  {expense > 0 && (
                    <span
                      className="h-2 w-2 rounded-full bg-rose-400"
                      title={formatCurrency(expense, settings.locale, settings.currency)}
                    />
                  )}
                </div>
              </div>
              <div className="mt-2 space-y-1 text-[10px] leading-tight">
                {income > 0 && (
                  <p className="font-semibold text-emerald-300">
                    {formatCurrency(income, settings.locale, settings.currency)}
                  </p>
                )}
                {expense > 0 && (
                  <p className="font-semibold text-rose-300">
                    {formatCurrency(expense, settings.locale, settings.currency)}
                  </p>
                )}
              </div>
              <div className="mt-2 flex gap-1">
                {income > 0 && (
                  <span className="h-1 w-full rounded-full bg-emerald-500/70" aria-hidden="true" />
                )}
                {expense > 0 && (
                  <span className="h-1 w-full rounded-full bg-rose-500/70" aria-hidden="true" />
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
