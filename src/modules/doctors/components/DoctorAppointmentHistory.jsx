import { CalendarClock } from 'lucide-react';
import { format } from 'date-fns';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { AppointmentStatusBadge } from '@/modules/dashboard/components/AppointmentStatusBadge';

const patients = ['Aarav Sharma', 'Meera Iyer', 'Rohan Mehta', 'Kavya Nair', 'Vikram Singh'];

export function DoctorAppointmentHistory({ doctor }) {
  return (
    <Card>
      <CardHeader><CardTitle>Appointment history</CardTitle><CardDescription>Fictional sample records for visual demonstration only.</CardDescription></CardHeader>
      <CardContent className="p-0">
        <div className="divide-y divide-border">
          {patients.map((name, index) => <div key={name} className="grid gap-3 px-5 py-4 sm:grid-cols-[1.2fr_0.8fr_0.8fr_auto] sm:items-center">
            <div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-mint text-primary"><CalendarClock className="h-4 w-4" /></span><div><p className="text-sm font-semibold text-foreground">{name}</p><p className="text-[11px] text-muted-foreground">Demo patient · CI-PT-{1001 + index}</p></div></div>
            <p className="text-xs text-muted-foreground">{format(new Date(2026, 11, 27 - index), 'd MMM yyyy')}</p>
            <p className="text-xs font-medium text-foreground">{['09:30 AM', '10:15 AM', '11:00 AM', '02:30 PM', '03:15 PM'][index]}</p>
            <div><AppointmentStatusBadge status={index === 4 ? 'Confirmed' : index === 2 ? 'Cancelled' : 'Completed'} /></div>
          </div>)}
        </div>
        <p className="border-t border-border px-5 py-3 text-[11px] text-muted-foreground">Appointments shown are sample history for {doctor.fullName}; booking is out of scope for this step.</p>
      </CardContent>
    </Card>
  );
}
