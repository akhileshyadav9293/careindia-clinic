import { ArrowDownRight, ArrowUpRight, CalendarDays, IndianRupee, Stethoscope, Users } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { cn } from '@/utils/cn';

const iconMap = {
  patients: Users,
  appointments: CalendarDays,
  doctors: Stethoscope,
  collection: IndianRupee,
};

const iconTones = {
  patients: 'bg-mint text-primary',
  appointments: 'bg-teal-50 text-primary',
  doctors: 'bg-mint text-primary',
  collection: 'bg-amber-50 text-warning',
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
  const Icon = iconMap[stat.icon];
  const isPositive = stat.comparison >= 0;

  return (
    <Card className="group overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className={cn('flex h-11 w-11 items-center justify-center rounded-xl', iconTones[stat.icon])}>
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
          <span className={cn(
            'inline-flex items-center gap-0.5 rounded-full px-2 py-1 text-[11px] font-bold',
            isPositive ? 'bg-mint text-primary' : 'bg-red-50 text-danger',
          )}>
            {isPositive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
            {stat.comparisonSuffix ? `${Math.abs(stat.comparison)} ${stat.comparisonSuffix}` : `${Math.abs(stat.comparison)}%`}
          </span>
        </div>
        <p className="mt-5 text-sm font-medium text-muted-foreground">{stat.label}</p>
        <p className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-[1.7rem]">
          {formatStatValue(stat.value, stat.currency)}
        </p>
        <p className="mt-1 text-xs text-slate-400">{stat.comparisonLabel}</p>
      </CardContent>
    </Card>
  );
}
