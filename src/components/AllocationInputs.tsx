import { useEffect, useMemo, useState } from 'react';

import type { AllocationPercentages } from '../types';

interface AllocationInputsProps {
  value: AllocationPercentages;
  onChange: (value: AllocationPercentages) => void;
  disabled?: boolean;
}

export const AllocationInputs = ({ value, onChange, disabled }: AllocationInputsProps) => {
  const [inputValues, setInputValues] = useState<Record<string, string>>(() => {
    const entries: Record<string, string> = {};
    Object.entries(value).forEach(([key, percentage]) => {
      entries[key] = Number.isFinite(percentage) ? String(percentage) : '';
    });
    return entries;
  });
  const [errors, setErrors] = useState<Record<string, string | null>>({});

  useEffect(() => {
    const next: Record<string, string> = {};
    Object.entries(value).forEach(([key, percentage]) => {
      next[key] = Number.isFinite(percentage) ? String(percentage) : '';
    });
    setInputValues(next);
  }, [value]);

  const total = useMemo(
    () => Object.values(value).reduce((acc, percentage) => acc + percentage, 0),
    [value]
  );

  const handleChange = (key: keyof AllocationPercentages, rawValue: string) => {
    if (disabled) return;
    if (!/^\d{0,3}$/.test(rawValue)) return;
    setInputValues((current) => ({ ...current, [key]: rawValue }));
    if (rawValue === '') {
      setErrors((current) => ({ ...current, [key]: 'Enter a value' }));
      return;
    }
    const parsed = Number(rawValue);
    if (!Number.isFinite(parsed) || parsed < 0 || parsed > 100) {
      setErrors((current) => ({ ...current, [key]: '0-100 only' }));
      return;
    }
    setErrors((current) => ({ ...current, [key]: null }));
    onChange({ ...value, [key]: parsed });
  };

  return (
    <fieldset className="space-y-3 rounded-3xl bg-slate-900/60 p-4">
      <legend className="text-sm font-semibold text-slate-200">
        Allocation percentages <span className="text-xs text-slate-400">(max 100%)</span>
      </legend>
      <div className="grid grid-cols-3 gap-3 text-xs font-medium text-slate-400">
        {Object.entries(value).map(([key, percentage]) => (
          <label key={key} className="flex flex-col gap-1">
            <span className="capitalize text-slate-300">{key}</span>
            <div>
              <input
                type="text"
                inputMode="numeric"
                disabled={disabled}
                value={inputValues[key] ?? ''}
                onChange={(event) => handleChange(key as keyof AllocationPercentages, event.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-center text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
              />
              {errors[key] && (
                <p className="mt-1 text-xs text-rose-300" role="alert">
                  {errors[key]}
                </p>
              )}
            </div>
          </label>
        ))}
      </div>
      <p
        className={`text-xs font-semibold ${
          total > 100 ? 'text-rose-400' : 'text-slate-400'
        }`}
        aria-live="polite"
      >
        Total allocation: {total}%
      </p>
    </fieldset>
  );
};
