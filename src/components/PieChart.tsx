interface PieSlice {
  label: string;
  value: number;
  color?: string;
}

interface PieChartProps {
  slices: PieSlice[];
  emptyMessage?: string;
}

const DEFAULT_COLORS = ['#3b82f6', '#14b8a6', '#f97316', '#facc15', '#a855f7', '#f472b6'];

export const PieChart = ({ slices, emptyMessage }: PieChartProps) => {
  const total = slices.reduce((acc, slice) => acc + slice.value, 0);

  if (total <= 0) {
    return (
      <div className="flex h-40 flex-col items-center justify-center rounded-3xl bg-slate-900/70 px-4 text-sm text-slate-400">
        {emptyMessage ?? 'No data to chart yet.'}
      </div>
    );
  }

  let currentAngle = 0;
  const segments: string[] = [];
  const decoratedSlices = slices.map((slice, index) => {
    const color = slice.color ?? DEFAULT_COLORS[index % DEFAULT_COLORS.length];
    const proportion = slice.value / total;
    const startAngle = currentAngle;
    const endAngle = currentAngle + proportion * 360;
    segments.push(`${color} ${startAngle}deg ${endAngle}deg`);
    currentAngle = endAngle;
    return {
      ...slice,
      color,
      percentage: Math.round(proportion * 100)
    };
  });

  const background = `conic-gradient(${segments.join(', ')})`;

  return (
    <div className="flex flex-col items-center gap-4">
      <div
        className="h-40 w-40 rounded-full shadow-inner"
        style={{ background }}
        aria-hidden="true"
      />
      <ul className="w-full space-y-2 text-xs">
        {decoratedSlices.map((slice) => (
          <li key={slice.label} className="flex items-center justify-between rounded-2xl bg-slate-900/70 px-3 py-2">
            <div className="flex items-center gap-2">
              <span
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: slice.color }}
              />
              <span className="font-semibold text-slate-100">{slice.label}</span>
            </div>
            <span className="text-slate-300">{slice.percentage}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
};
