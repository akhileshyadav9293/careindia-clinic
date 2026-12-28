import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { DoctorForm } from '@/modules/doctors/components/DoctorForm';
import { useDoctorStore } from '@/store/doctorStore';

export default function AddDoctorPage() {
  const addDoctor = useDoctorStore((state) => state.addDoctor);
  return (
    <section className="page-enter space-y-6">
      <div className="flex items-start gap-3">
        <Button asChild variant="outline" size="icon" className="mt-0.5 shrink-0"><Link to="/doctors" aria-label="Back to doctors"><ArrowLeft className="h-4 w-4" /></Link></Button>
        <div><h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Add new doctor</h1><p className="mt-1 text-sm text-muted-foreground">Create a complete professional profile and weekly schedule.</p></div>
      </div>
      <DoctorForm onSubmit={addDoctor} />
    </section>
  );
}
