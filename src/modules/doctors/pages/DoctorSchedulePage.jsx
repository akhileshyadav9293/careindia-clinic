import { useState } from 'react';
import { addDays, addWeeks, format, startOfWeek } from 'date-fns';
import { ArrowLeft, CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { DoctorAvatar } from '@/modules/doctors/components/DoctorAvatar';
import { DoctorScheduleCalendar } from '@/modules/doctors/components/DoctorScheduleCalendar';
import { DoctorStatusBadge } from '@/modules/doctors/components/DoctorStatusBadge';
import { useDoctorStore } from '@/store/doctorStore';
import { useIsAdmin } from '@/hooks/usePermission';

export default function DoctorSchedulePage() {
  const { id } = useParams();
  const doctor = useDoctorStore((state) => state.getDoctorById(id));
  const isAdmin=useIsAdmin();
  const [week, setWeek] = useState(() => startOfWeek(new Date(), { weekStartsOn: 1 }));

  if (!doctor) return <Card className="page-enter min-h-96 p-8 text-center"><CalendarDays className="mx-auto h-10 w-10 text-primary/40" /><h1 className="mt-4 text-xl font-bold">Schedule not found</h1><Button asChild className="mt-5"><Link to="/doctors">Back to doctors</Link></Button></Card>;
  const endDate = addDays(week, 6);

  return (
    <section className="page-enter space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="flex items-start gap-3">
          <Button asChild variant="outline" size="icon" className="mt-0.5"><Link to={`/doctors/${doctor.id}`} aria-label="Back to profile"><ArrowLeft className="h-4 w-4" /></Link></Button>
          <div><h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Doctor schedule</h1><p className="mt-1 text-sm text-muted-foreground">Weekly availability and demonstration consultation slots.</p></div>
        </div>
        {isAdmin&&<Button asChild variant="outline"><Link to={`/doctors/${doctor.id}/edit`}><CalendarDays className="h-4 w-4" />Edit availability</Link></Button>}
      </div>

      <Card>
        <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex items-center gap-3"><DoctorAvatar doctor={doctor} /><div><div className="flex flex-wrap items-center gap-2"><p className="font-semibold text-foreground">{doctor.fullName}</p><DoctorStatusBadge status={doctor.status} /></div><p className="mt-0.5 text-xs text-muted-foreground">{doctor.specialization} · {doctor.consultationDuration}-minute consultations</p></div></div>
          <div className="flex items-center justify-between gap-2">
            <Button variant="outline" size="icon" onClick={() => setWeek((current) => addWeeks(current, -1))} aria-label="Previous week"><ChevronLeft className="h-4 w-4" /></Button>
            <div className="min-w-48 text-center"><p className="text-xs font-medium text-muted-foreground">Week of</p><p className="text-sm font-bold text-foreground">{format(week, 'd MMM')} – {format(endDate, 'd MMM yyyy')}</p></div>
            <Button variant="outline" size="icon" onClick={() => setWeek((current) => addWeeks(current, 1))} aria-label="Next week"><ChevronRight className="h-4 w-4" /></Button>
          </div>
        </CardContent>
      </Card>

      <div className="overflow-x-auto pb-2"><DoctorScheduleCalendar doctor={doctor} weekStart={week} /></div>
      <p className="text-center text-xs text-muted-foreground">This calendar is a fictional availability preview. It does not reserve or book appointments.</p>
    </section>
  );
}
