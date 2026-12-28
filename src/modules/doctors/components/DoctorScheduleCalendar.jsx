import { addDays, format, isSameDay, startOfWeek } from 'date-fns';
import { Coffee, Stethoscope } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { cn } from '@/utils/cn';
import { formatDoctorTime, weekDays } from '@/modules/doctors/utils/doctorHelpers';

const sampleTimes = ['09:30', '10:30', '11:30', '14:30', '15:30'];

export function DoctorScheduleCalendar({ doctor, weekStart }) {
  const monday = startOfWeek(weekStart, { weekStartsOn: 1 });
  return (
    <div className="grid min-w-[940px] grid-cols-7 gap-px overflow-hidden rounded-xl border border-border bg-border">
      {weekDays.map((day, index) => {
        const date = addDays(monday, index);
        const availability = doctor.availability[day];
        const today = isSameDay(date, new Date());
        return (
          <section key={day} className={cn('min-h-[470px] bg-card', today && 'bg-primary/[0.025]')}>
            <div className={cn('border-b border-border px-3 py-4 text-center', today && 'bg-mint')}><p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">{day.slice(0, 3)}</p><p className={cn('mt-1 text-xl font-bold', today ? 'text-primary' : 'text-foreground')}>{format(date, 'd')}</p><p className="text-[10px] text-slate-400">{format(date, 'MMM')}</p></div>
            <div className="p-3">
              {availability.available ? <>
                <div className="mb-3 rounded-lg bg-mint p-2 text-center"><p className="text-[10px] font-semibold text-primary">Working hours</p><p className="mt-0.5 text-[11px] font-bold text-foreground">{formatDoctorTime(availability.startTime)} – {formatDoctorTime(availability.endTime)}</p></div>
                {sampleTimes.map((time, slot) => (
                  <Card key={time} className={cn('mb-2 border-primary/10 shadow-none', slot === 2 && 'opacity-55')}>
                    <CardContent className="p-2.5"><div className="flex items-center gap-1.5"><Stethoscope className="h-3 w-3 text-primary" /><span className="text-[11px] font-bold text-foreground">{formatDoctorTime(time)}</span></div><p className="mt-1 text-[10px] text-muted-foreground">Demo consultation</p><p className="mt-1 text-[9px] font-semibold uppercase tracking-wide text-primary">Schedule preview</p></CardContent>
                  </Card>
                ))}
                {availability.breakStart && <div className="rounded-lg border border-dashed border-warning/40 bg-amber-50 p-2 text-center"><Coffee className="mx-auto h-3.5 w-3.5 text-warning" /><p className="mt-1 text-[10px] font-semibold text-amber-700">Break</p><p className="text-[9px] text-amber-700">{formatDoctorTime(availability.breakStart)} – {formatDoctorTime(availability.breakEnd)}</p></div>}
              </> : <div className="flex h-64 flex-col items-center justify-center rounded-lg bg-muted/40 p-3 text-center"><CalendarOffIcon /><p className="mt-2 text-xs font-semibold text-muted-foreground">Unavailable</p></div>}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function CalendarOffIcon() {
  return <span className="flex h-9 w-9 items-center justify-center rounded-full bg-muted text-muted-foreground">—</span>;
}
