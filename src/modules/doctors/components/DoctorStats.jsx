import { Activity, Stethoscope, UserCheck, UserX } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { cn } from '@/utils/cn';

export function DoctorStats({ stats }) {
  const cards = [
    {
      label: 'Total Doctors',
      value: stats.total,
      icon: Stethoscope,
      squircle: 'bg-gradient-to-br from-[#0B5261] to-[#17A2B8] text-white shadow-lg shadow-cyan-900/20',
      aura: 'from-cyan-500/15 to-transparent',
    },
    {
      label: 'Active Doctors',
      value: stats.active,
      icon: UserCheck,
      squircle: 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25',
      aura: 'from-emerald-500/15 to-transparent',
    },
    {
      label: 'Inactive Doctors',
      value: stats.inactive,
      icon: UserX,
      squircle: 'bg-gradient-to-br from-slate-500 to-slate-600 text-white shadow-lg shadow-slate-500/20',
      aura: 'from-slate-400/15 to-transparent',
    },
    {
      label: 'Available Today',
      value: stats.availableToday,
      icon: Activity,
      squircle: 'bg-gradient-to-br from-sky-500 to-cyan-500 text-white shadow-lg shadow-sky-500/25',
      aura: 'from-sky-500/15 to-transparent',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
      {cards.map(({ label, value, icon: Icon, squircle, aura }) => (
        <Card key={label} variant="interactive" className="group">
          <div
            className={cn(
              'pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-gradient-to-br opacity-75 blur-2xl transition-transform duration-500 group-hover:scale-125',
              aura,
            )}
            aria-hidden="true"
          />
          <CardContent className="relative flex items-center gap-3.5 p-4 sm:p-5">
            <span
              className={cn(
                'flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3',
                squircle,
              )}
            >
              <Icon className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/85">
                {label}
              </p>
              <p className="mt-1 text-xl font-extrabold tracking-tight text-foreground tabular-nums sm:text-2xl">
                {value}
              </p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
