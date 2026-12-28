import { ArrowLeft, Stethoscope } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DoctorForm } from '@/modules/doctors/components/DoctorForm';
import { useDoctorStore } from '@/store/doctorStore';

export default function EditDoctorPage() {
  const { id } = useParams();
  const doctor = useDoctorStore((state) => state.getDoctorById(id));
  const updateDoctor = useDoctorStore((state) => state.updateDoctor);
  if (!doctor) return <Card className="page-enter flex min-h-96 flex-col items-center justify-center p-8 text-center"><Stethoscope className="h-10 w-10 text-primary/40" /><h1 className="mt-4 text-xl font-bold">Doctor not found</h1><p className="mt-1 text-sm text-muted-foreground">This profile may have been removed.</p><Button asChild className="mt-5"><Link to="/doctors">Back to doctors</Link></Button></Card>;
  return (
    <section className="page-enter space-y-6">
      <div className="flex items-start gap-3"><Button asChild variant="outline" size="icon"><Link to={`/doctors/${doctor.id}`} aria-label="Back to doctor profile"><ArrowLeft className="h-4 w-4" /></Link></Button><div><h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Edit doctor</h1><p className="mt-1 text-sm text-muted-foreground">Update {doctor.fullName} · {doctor.doctorId}</p></div></div>
      <DoctorForm doctor={doctor} onSubmit={(data) => updateDoctor(doctor.id, data)} />
    </section>
  );
}
