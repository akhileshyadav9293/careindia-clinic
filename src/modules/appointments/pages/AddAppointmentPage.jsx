import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { AppointmentForm } from '@/modules/appointments/components/AppointmentForm';
import { useAppointmentStore } from '@/store/appointmentStore';

export default function AddAppointmentPage() {
  const addAppointment=useAppointmentStore((state)=>state.addAppointment);
  return <section className="page-enter space-y-6"><div className="flex items-start gap-3"><Button asChild variant="outline" size="icon"><Link to="/appointments" aria-label="Back to appointments"><ArrowLeft className="h-4 w-4"/></Link></Button><div><h1 className="text-2xl font-bold sm:text-3xl">Book appointment</h1><p className="mt-1 text-sm text-muted-foreground">Select a patient, doctor and conflict-free available slot.</p></div></div><AppointmentForm onSubmit={addAppointment}/></section>;
}
