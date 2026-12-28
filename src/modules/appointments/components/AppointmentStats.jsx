import { CalendarCheck2, CalendarClock, CalendarDays, CircleX, ListChecks } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { AppointmentStatusBadge } from './AppointmentStatusBadge';
import { appointmentStatuses } from '@/modules/appointments/utils/appointmentHelpers';

export function AppointmentStats({ stats, appointments }) {
  const cards = [
    ['Total Appointments', stats.total, ListChecks],
    ["Today's Appointments", stats.today, CalendarDays],
    ['Upcoming', stats.upcoming, CalendarClock],
    ['Completed', stats.completed, CalendarCheck2],
    ['Cancelled', stats.cancelled, CircleX],
  ];
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-5">
        {cards.map(([label, value, Icon]) => <Card key={label}><CardContent className="flex items-center gap-3 p-4"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-mint text-primary"><Icon className="h-4 w-4" /></span><div><p className="text-[11px] text-muted-foreground">{label}</p><p className="text-xl font-bold text-foreground">{value}</p></div></CardContent></Card>)}
      </div>
      <Card><CardContent className="flex flex-wrap items-center gap-2 p-3.5"><span className="mr-2 text-xs font-semibold text-muted-foreground">Status overview</span>{appointmentStatuses.map((status) => <div key={status} className="flex items-center gap-1"><AppointmentStatusBadge status={status} /><span className="text-xs font-bold text-muted-foreground">{appointments.filter((item) => item.status === status).length}</span></div>)}</CardContent></Card>
    </div>
  );
}
