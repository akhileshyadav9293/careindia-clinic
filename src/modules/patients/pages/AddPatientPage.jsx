import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { PatientForm } from '@/modules/patients/components/PatientForm';
import { usePatientStore } from '@/modules/patients/store/patientStore';

export default function AddPatientPage() {
  const addPatient = usePatientStore((state) => state.addPatient);

  return (
    <section className="page-enter space-y-6">
      <div className="flex items-start gap-3">
        <Button asChild variant="outline" size="icon" className="mt-0.5 shrink-0" aria-label="Back to patients">
          <Link to="/patients"><ArrowLeft className="h-4 w-4" /></Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Add new patient</h1>
          <p className="mt-1 text-sm text-muted-foreground">Create a complete patient record for your clinic.</p>
        </div>
      </div>
      <PatientForm onSubmit={addPatient} />
    </section>
  );
}
