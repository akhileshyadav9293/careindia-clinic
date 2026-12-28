import { Clock3 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { formatDoctorAvailability, formatDoctorTime, weekDays } from '@/modules/doctors/utils/doctorHelpers';

export function DoctorAvailability({ doctor }) {
  return (
    <Card>
      <CardHeader><CardTitle>Weekly availability</CardTitle><CardDescription>Working hours and break schedule for {doctor.fullName}.</CardDescription></CardHeader>
      <CardContent>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-7">
          {weekDays.map((day) => {
            const schedule = doctor.availability[day];
            return <div key={day} className={`rounded-xl border p-4 ${schedule.available ? 'border-primary/20 bg-mint/50' : 'border-border bg-muted/40'}`}>
              <div className="flex items-center justify-between xl:block"><p className="text-sm font-bold text-foreground">{day.slice(0, 3)}</p><span className={`mt-2 inline-flex rounded-full px-2 py-1 text-[10px] font-semibold ${schedule.available ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>{schedule.available ? 'Available' : 'Unavailable'}</span></div>
              <p className="mt-4 text-xs font-semibold text-foreground">{formatDoctorAvailability(schedule)}</p>
              {schedule.available && schedule.breakStart && <p className="mt-2 text-[11px] text-muted-foreground">Break<br />{formatDoctorTime(schedule.breakStart)} – {formatDoctorTime(schedule.breakEnd)}</p>}
            </div>;
          })}
        </div>
        <div className="mt-5 flex items-center gap-2 rounded-lg bg-muted/60 px-4 py-3 text-xs text-muted-foreground"><Clock3 className="h-4 w-4 text-primary" />{doctor.consultationDuration}-minute consultation duration</div>
      </CardContent>
    </Card>
  );
}
