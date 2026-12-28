import { cn } from '@/utils/cn';

export function ChartPeriodFilter({ periods, value, onChange, label }) {
  return (
    <div
      className="flex max-w-full items-center gap-0.5 overflow-x-auto rounded-lg bg-slate-100 p-1"
      aria-label={label}
    >
      {periods.map((period) => (
        <button
          key={period}
          type="button"
          onClick={() => onChange(period)}
          aria-pressed={value === period}
          className={cn(
            'whitespace-nowrap rounded-md px-2.5 py-1.5 text-[11px] font-semibold transition-all sm:text-xs',
            value === period
              ? 'bg-white text-primary shadow-sm'
              : 'text-slate-500 hover:bg-white/60 hover:text-foreground',
          )}
        >
          {period}
        </button>
      ))}
    </div>
  );
}
