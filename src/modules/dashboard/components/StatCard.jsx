import { ArrowDownRight, ArrowUpRight, CalendarDays, IndianRupee, Stethoscope, Users } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { cn } from '@/utils/cn';

const iconMap = {
  patients: Users,
  appointments: CalendarDays,
  doctors: Stethoscope,
  collection: IndianRupee,
};

const bentoThemes = {
  patients: {
    squircle: 'bg-gradient-to-br from-[#0B5261] to-[#17A2B8] text-white shadow-lg shadow-cyan-900/20',
    aura: 'from-cyan-500/15 via-teal-400/5 to-transparent',
    pill: 'bg-cyan-500/10 text-primary ring-cyan-500/20',
    accentDot: 'bg-primary',
  },
  appointments: {
    squircle: 'bg-gradient-to-br from-sky-500 to-cyan-500 text-white shadow-lg shadow-sky-500/25',
    aura: 'from-sky-500/15 via-cyan-400/5 to-transparent',
    pill: 'bg-sky-500/10 text-sky-700 dark:text-sky-300 ring-sky-500/20',
    accentDot: 'bg-sky-500',
  },
  doctors: {
    squircle: 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25',
    aura: 'from-emerald-500/15 via-teal-400/5 to-transparent',
    pill: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 ring-emerald-500/20',
    accentDot: 'bg-emerald-500',
  },
  collection: {
    squircle: 'bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/25',
    aura: 'from-amber-500/15 via-orange-400/5 to-transparent',
    pill: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 ring-amber-500/20',
    accentDot: 'bg-amber-500',
  },
};

function formatStatValue(value, currency) {
  if (!currency) return new Intl.NumberFormat('en-IN').format(value);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);
}

export function StatCard({ stat }) {
  const Icon = iconMap[stat.icon] || Users;
  const theme = bentoThemes[stat.icon] || bentoThemes.patients;
  const isPositive = stat.comparison >= 0;

  return (
    <Card variant="interactive" className="group">
      <div
        className={cn(
          'pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-gradient-to-br opacity-80 blur-2xl transition-all duration-500 group-hover:scale-125 group-hover:opacity-100',
          theme.aura,
        )}
        aria-hidden="true"
      />
      <CardContent className="relative p-5">
        <div className="flex items-start justify-between gap-2">
          <div
            className={cn(
              'flex h-12 w-12 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3',
              theme.squircle,
            )}
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
          <span
            className={cn(
              'inline-flex items-center gap-0.5 rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 backdrop-blur-sm',
              isPositive ? theme.pill : 'bg-red-500/10 text-danger ring-red-500/20',
            )}
          >
            {isPositive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
            {stat.comparisonSuffix
              ? `${Math.abs(stat.comparison)} ${stat.comparisonSuffix}`
              : `${Math.abs(stat.comparison)}%`}
          </span>
        </div>

        <div className="mt-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/85">
            {stat.label}
          </p>
          <p className="mt-1.5 text-2xl font-extrabold tracking-tight text-foreground tabular-nums sm:text-[1.85rem]">
            {formatStatValue(stat.value, stat.currency)}
          </p>
        </div>

        <div className="mt-3 flex items-center gap-2 border-t border-border/50 pt-2.5 text-[11px] font-medium text-muted-foreground">
          <span className={cn('h-1.5 w-1.5 rounded-full', theme.accentDot)} aria-hidden="true" />
          <span className="truncate">{stat.comparisonLabel}</span>
        </div>
      </CardContent>
    </Card>
  );
}
