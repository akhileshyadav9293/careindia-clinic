import { ArrowLeft, UserRoundX } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PatientForm } from '@/modules/patients/components/PatientForm';
import { usePatientStore } from '@/modules/patients/store/patientStore';

export default function EditPatientPage() {
  const { id } = useParams();
  const patient = usePatientStore((state) => state.getPatientById(id));
  const updatePatient = usePatientStore((state) => state.updatePatient);

  if (!patient) {
    return (
      <Card className="page-enter flex min-h-96 flex-col items-center justify-center p-8 text-center">
        <UserRoundX className="h-10 w-10 text-primary/40" />
        <h1 className="mt-4 text-xl font-bold text-foreground">Patient not found</h1>
        <p className="mt-1 text-sm text-muted-foreground">This record may have been removed or the link is invalid.</p>
        <Button asChild className="mt-5"><Link to="/patients">Back to patients</Link></Button>
      </Card>
    );
  }

  return (
    <section className="page-enter space-y-6">
      <div className="flex items-start gap-3">
        <Button asChild variant="outline" size="icon" className="mt-0.5 shrink-0" aria-label="Back to patient profile">
          <Link to={`/patients/${patient.id}`}><ArrowLeft className="h-4 w-4" /></Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Edit patient</h1>
          <p className="mt-1 text-sm text-muted-foreground">Update details for {patient.fullName} · {patient.patientId}</p>
        </div>
      </div>
      <PatientForm patient={patient} onSubmit={(data) => updatePatient(patient.id, data)} />
    </section>
  );
}
