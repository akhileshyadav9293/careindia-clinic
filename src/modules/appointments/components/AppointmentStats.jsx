import { CalendarCheck2, CalendarClock, CalendarDays, CircleX, ListChecks } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { AppointmentStatusBadge } from './AppointmentStatusBadge';
import { appointmentStatuses } from '@/modules/appointments/utils/appointmentHelpers';
import { cn } from '@/utils/cn';

export function AppointmentStats({ stats, appointments }) {
  const cards = [
    ['Total Appointments', stats.total, ListChecks, 'bg-gradient-to-br from-[#0B5261] to-[#17A2B8] text-white shadow-lg shadow-cyan-900/20', 'from-cyan-500/15 to-transparent'],
    ["Today's Appointments", stats.today, CalendarDays, 'bg-gradient-to-br from-sky-500 to-cyan-500 text-white shadow-lg shadow-sky-500/25', 'from-sky-500/15 to-transparent'],
    ['Upcoming', stats.upcoming, CalendarClock, 'bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/25', 'from-amber-500/15 to-transparent'],
    ['Completed', stats.completed, CalendarCheck2, 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25', 'from-emerald-500/15 to-transparent'],
    ['Cancelled', stats.cancelled, CircleX, 'bg-gradient-to-br from-rose-500 to-red-500 text-white shadow-lg shadow-rose-500/25', 'from-rose-500/15 to-transparent'],
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-5">
        {cards.map(([label, value, Icon, squircle, aura]) => (
          <Card key={label} variant="interactive" className="group">
            <div
              className={cn(
                'pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-gradient-to-br opacity-75 blur-2xl transition-transform duration-500 group-hover:scale-125',
                aura,
              )}
              aria-hidden="true"
            />
            <CardContent className="relative flex items-center gap-3.5 p-4">
              <span
                className={cn(
                  'flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3',
                  squircle,
                )}
              >
                <Icon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/85">
                  {label}
                </p>
                <p className="mt-0.5 text-xl font-extrabold tracking-tight text-foreground tabular-nums">
                  {value}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-card/80">
        <CardContent className="flex flex-wrap items-center gap-2.5 p-3.5">
          <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Status overview
          </span>
          {appointmentStatuses.map((status) => (
            <div
              key={status}
              className="flex items-center gap-1.5 rounded-full border border-border/70 bg-muted/40 px-2.5 py-1"
            >
              <AppointmentStatusBadge status={status} />
              <span className="text-xs font-bold text-foreground tabular-nums">
                {appointments.filter((item) => item.status === status).length}
              </span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
