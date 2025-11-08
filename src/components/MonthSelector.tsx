import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import { addMonths, format } from 'date-fns';
import { useEffect, useMemo, useRef, useState } from 'react';

import { getMonthKey, startOfMonth } from '../utils';

interface MonthSelectorProps {
  value: string;
  onChange: (month: string) => void;
}

const MONTH_INDICES = Array.from({ length: 12 }, (_, index) => index);

export const MonthSelector = ({ value, onChange }: MonthSelectorProps) => {
  const date = startOfMonth(value);
  const monthLabel = format(date, 'MMMM yyyy');
  const selectedYear = date.getFullYear();
  const selectedMonthIndex = date.getMonth();

  const containerRef = useRef<HTMLDivElement>(null);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [pickerYear, setPickerYear] = useState(selectedYear);

  useEffect(() => {
    setPickerYear(selectedYear);
  }, [selectedYear]);

  useEffect(() => {
    if (!isPickerOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsPickerOpen(false);
      }
    };

    const handleKey = (event: KeyboardEvent) => {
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

  const monthNames = useMemo(
    () =>
      MONTH_INDICES.map((monthIndex) =>
        format(new Date(Date.UTC(pickerYear, monthIndex, 1)), 'MMM')
      ),
    [pickerYear]
  );

  const handlePrev = () => {
    const previousMonth = addMonths(date, -1);
    onChange(getMonthKey(previousMonth));
  };

  const handleNext = () => {
    const nextMonth = addMonths(date, 1);
    onChange(getMonthKey(nextMonth));
  };

  const handleSelectMonth = (monthIndex: number) => {
    const nextDate = new Date(Date.UTC(pickerYear, monthIndex, 1));
    onChange(getMonthKey(nextDate));
    setIsPickerOpen(false);
  };

  return (
    <div
      ref={containerRef}
      className="relative flex items-center justify-between rounded-2xl bg-slate-800 px-4 py-3"
    >
      <button
        type="button"
        aria-label="Previous month"
        onClick={handlePrev}
        className="rounded-full p-2 text-slate-300 transition hover:bg-slate-700/80 hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60"
      >
        <ChevronLeftIcon className="h-5 w-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => setIsPickerOpen((prev) => !prev)}
        aria-haspopup="dialog"
        aria-expanded={isPickerOpen}
        className="text-sm font-semibold uppercase tracking-wider text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60"
      >
        {monthLabel}
      </button>
      <button
        type="button"
        aria-label="Next month"
        onClick={handleNext}
        className="rounded-full p-2 text-slate-300 transition hover:bg-slate-700/80 hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60"
      >
        <ChevronRightIcon className="h-5 w-5" aria-hidden="true" />
      </button>

      {isPickerOpen && (
        <div className="absolute left-1/2 top-full z-30 mt-3 w-64 -translate-x-1/2 rounded-2xl border border-slate-700 bg-slate-900/95 p-4 shadow-xl backdrop-blur">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setPickerYear((prev) => prev - 1)}
              className="rounded-full p-2 text-slate-300 transition hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60"
            >
              <ChevronLeftIcon className="h-4 w-4" aria-hidden="true" />
            </button>
            <p className="text-sm font-semibold text-slate-200">{pickerYear}</p>
            <button
              type="button"
              onClick={() => setPickerYear((prev) => prev + 1)}
              className="rounded-full p-2 text-slate-300 transition hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60"
            >
              <ChevronRightIcon className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {MONTH_INDICES.map((monthIndex) => {
              const isSelected =
                pickerYear === selectedYear && monthIndex === selectedMonthIndex;
              return (
                <button
                  key={monthIndex}
                  type="button"
                  onClick={() => handleSelectMonth(monthIndex)}
                  className={`rounded-xl px-3 py-2 text-xs font-semibold uppercase tracking-wider transition ${
                    isSelected
                      ? 'bg-brand-primary text-white'
                      : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                  }`}
                >
                  {monthNames[monthIndex]}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
