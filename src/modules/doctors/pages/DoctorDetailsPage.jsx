import { useMemo, useState } from 'react';
import { ArrowLeft, CalendarCheck2, CalendarClock, CalendarDays, Stethoscope, Users } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { DoctorAppointmentHistory } from '@/modules/doctors/components/DoctorAppointmentHistory';
import { DoctorAvailability } from '@/modules/doctors/components/DoctorAvailability';
import { DoctorOverview } from '@/modules/doctors/components/DoctorOverview';
import { DoctorProfileHeader } from '@/modules/doctors/components/DoctorProfileHeader';
import { DoctorReviews } from '@/modules/doctors/components/DoctorReviews';
import { DoctorConsultationHistory } from '@/modules/doctors/components/DoctorConsultationHistory';
import { useDoctorStore } from '@/store/doctorStore';
import { useConsultationStore } from '@/store/consultationStore';
import { cn } from '@/utils/cn';

const tabs = ['Overview', 'Availability', 'Appointment History', 'Consultations', 'Reviews'];

export default function DoctorDetailsPage() {
  const { id } = useParams();
  const doctor = useDoctorStore((state) => state.getDoctorById(id));
  const updateDoctorStatus = useDoctorStore((state) => state.updateDoctorStatus);
  const [activeTab, setActiveTab] = useState(tabs[0]);
  const consultations = useConsultationStore((state) => state.consultations);
  const doctorConsultations = useMemo(
    () => consultations.filter((item) => item.doctorId === doctor?.id),
    [consultations, doctor?.id],
  );
  const stats = useMemo(() => [
    { label: 'Total Appointments', value: 248, icon: CalendarDays, note: 'Demo history' },
    { label: 'Completed', value: 217, icon: CalendarCheck2, note: 'Demo history' },
    { label: 'Upcoming', value: 12, icon: CalendarClock, note: 'Demo schedule' },
    { label: 'Total Patients', value: 186, icon: Users, note: 'Demo patients' },
    { label: 'Total Consultations', value: doctorConsultations.length, icon: Stethoscope, note: 'Actual demo records' },
    { label: 'Completed Consultations', value: doctorConsultations.filter((item) => item.status === 'Completed').length, icon: CalendarCheck2, note: 'Actual demo records' },
  ], [doctorConsultations]);

  if (!doctor) return <Card className="page-enter flex min-h-96 flex-col items-center justify-center p-8 text-center"><Stethoscope className="h-10 w-10 text-primary/40" /><h1 className="mt-4 text-xl font-bold">Doctor not found</h1><p className="mt-1 text-sm text-muted-foreground">This profile may have been removed or the link is invalid.</p><Button asChild className="mt-5"><Link to="/doctors">Back to doctors</Link></Button></Card>;

  const changeStatus = (status) => {
    try {
      updateDoctorStatus(doctor.id, status);
      toast.success(`${doctor.fullName} is now ${status.toLowerCase()}`);
    } catch (error) { toast.error(error.message); }
  };

  return (
    <section className="page-enter space-y-6">
      <Button asChild variant="ghost" size="sm" className="-ml-2 text-slate-500"><Link to="/doctors"><ArrowLeft className="h-4 w-4" />Back to doctors</Link></Button>
      <DoctorProfileHeader doctor={doctor} onStatusChange={changeStatus} />
      <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-3 2xl:grid-cols-6">
        {stats.map(({ label, value, icon: Icon, note }) => <Card key={label} variant="interactive" className="group"><div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-gradient-to-br from-cyan-500/15 to-transparent opacity-75 blur-2xl transition-transform duration-500 group-hover:scale-125" aria-hidden="true" /><CardContent className="relative flex items-center gap-3 p-4"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0B5261] to-[#17A2B8] text-white shadow-lg shadow-cyan-900/20 transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3"><Icon className="h-5 w-5" /></span><div><p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/85">{label}</p><p className="mt-0.5 text-xl font-extrabold tracking-tight text-foreground tabular-nums">{value}</p><p className="text-[10px] text-muted-foreground/75">{note}</p></div></CardContent></Card>)}
      </div>
      <div>
        <div className="mb-5 flex overflow-x-auto border-b border-border" role="tablist" aria-label="Doctor profile sections">
          {tabs.map((tab) => <button key={tab} type="button" role="tab" aria-selected={activeTab === tab} onClick={() => setActiveTab(tab)} className={cn('relative shrink-0 px-4 py-3 text-sm font-semibold transition-colors sm:px-6', activeTab === tab ? 'text-primary' : 'text-slate-500 hover:text-primary')}>{tab}{activeTab === tab && <span className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-primary" />}</button>)}
        </div>
        {activeTab === 'Overview' && <DoctorOverview doctor={doctor} />}
        {activeTab === 'Availability' && <DoctorAvailability doctor={doctor} />}
        {activeTab === 'Appointment History' && <DoctorAppointmentHistory doctor={doctor} />}
        {activeTab === 'Consultations' && <DoctorConsultationHistory doctor={doctor} />}
        {activeTab === 'Reviews' && <DoctorReviews />}
      </div>
    </section>
  );
}
