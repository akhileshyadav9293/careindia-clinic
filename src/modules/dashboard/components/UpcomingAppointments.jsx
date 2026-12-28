import { useMemo, useState } from 'react';
import { CalendarClock, ChevronRight, Clock3 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { cn } from '@/utils/cn';
import { AppointmentStatusBadge } from './AppointmentStatusBadge';
import { formatAppointmentTime } from '@/modules/appointments/utils/appointmentHelpers';

const filters = ['All', 'Confirmed', 'Pending', 'Completed'];

export function UpcomingAppointments({ appointments }) {
  const [activeFilter, setActiveFilter] = useState('All');
  const filteredAppointments = useMemo(
    () => appointments.filter((item) => activeFilter === 'All' || item.status === activeFilter),
    [activeFilter, appointments],
  );

  return (
    <Card className="min-w-0">
      <CardHeader className="gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <CardTitle>Upcoming appointments</CardTitle>
          <CardDescription>Your next scheduled patient visits</CardDescription>
        </div>
        <Link
          to="/appointments"
          className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-primary hover:text-primary/80"
        >
          View all <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </CardHeader>
      <CardContent className="p-0">
        <div className="flex gap-1.5 overflow-x-auto border-b border-slate-100 px-5 pb-3">
          {filters.map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setActiveFilter(filter)}
              aria-pressed={activeFilter === filter}
              className={cn(
                'whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors',
                activeFilter === filter ? 'bg-primary text-white' : 'bg-slate-50 text-slate-500 hover:bg-mint hover:text-primary',
              )}
            >
              {filter}
            </button>
          ))}
        </div>

        {filteredAppointments.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {filteredAppointments.map((appointment) => (
              <div key={appointment.id} className="group flex gap-3 px-5 py-4 transition-colors hover:bg-slate-50/70 sm:items-center">
                <div className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-lg bg-mint text-primary">
                  <Clock3 className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <Link
                      to={`/patients/${appointment.patientId}`}
                      className="truncate text-sm font-semibold text-foreground hover:text-primary"
                    >
                      {appointment.patientName}
                    </Link>
                    <span className="text-[11px] text-slate-400">{appointment.patientId}</span>
                  </div>
                  <p className="mt-1 truncate text-xs text-muted-foreground">
                    {appointment.doctor} · {appointment.specialty}
                  </p>
                  <div className="mt-2 flex items-center gap-2 sm:hidden">
                    <span className="text-xs font-semibold text-primary">{formatAppointmentTime(appointment.time)}</span>
                    <AppointmentStatusBadge status={appointment.status} />
                  </div>
                </div>
                <div className="hidden shrink-0 text-right sm:block">
                  <p className="text-xs font-bold text-foreground">{formatAppointmentTime(appointment.time)}</p>
                  <p className="mt-0.5 text-[11px] text-slate-400">{appointment.type}</p>
                </div>
                <div className="hidden w-[82px] shrink-0 text-right md:block">
                  <AppointmentStatusBadge status={appointment.status} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex min-h-56 flex-col items-center justify-center px-6 py-10 text-center">
            <CalendarClock className="h-8 w-8 text-primary/40" />
            <p className="mt-3 text-sm font-semibold text-foreground">No {activeFilter.toLowerCase()} appointments</p>
            <p className="mt-1 text-xs text-muted-foreground">Try another status to view scheduled visits.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
