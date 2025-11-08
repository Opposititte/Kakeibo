import { useMemo } from 'react';

import type { AllocationPercentages } from '../types';

interface AllocationInputsProps {
  value: AllocationPercentages;
  onChange: (value: AllocationPercentages) => void;
  disabled?: boolean;
}

export const AllocationInputs = ({ value, onChange, disabled }: AllocationInputsProps) => {
  const total = useMemo(
    () => Object.values(value).reduce((acc, percentage) => acc + percentage, 0),
    [value]
  );

  const handleChange = (key: keyof AllocationPercentages, newValue: number) => {
    onChange({ ...value, [key]: newValue });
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
            <input
              type="number"
              min={0}
              max={100}
              step={1}
              disabled={disabled}
              value={percentage}
              onChange={(event) => handleChange(key as keyof AllocationPercentages, Number(event.target.value))}
              className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
            />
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
