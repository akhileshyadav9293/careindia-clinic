import { ArrowLeft, CalendarX } from 'lucide-react';
import { Link,useParams } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { AppointmentForm } from '@/modules/appointments/components/AppointmentForm';
import { useAppointmentStore } from '@/store/appointmentStore';

export default function EditAppointmentPage() {
  const {id}=useParams(); const appointment=useAppointmentStore((state)=>state.getAppointmentById(id)); const update=useAppointmentStore((state)=>state.updateAppointment);
  if(!appointment)return <Card className="page-enter flex min-h-96 flex-col items-center justify-center text-center"><CalendarX className="h-10 w-10 text-primary/40"/><h1 className="mt-4 text-xl font-bold">Appointment not found</h1><Button asChild className="mt-5"><Link to="/appointments">Back to appointments</Link></Button></Card>;
  if(['Completed','Cancelled'].includes(appointment.status))return <Card className="page-enter flex min-h-96 flex-col items-center justify-center text-center"><h1 className="text-xl font-bold">This appointment cannot be edited</h1><p className="mt-1 text-sm text-muted-foreground">{appointment.status} appointments are locked for history integrity.</p><Button asChild className="mt-5"><Link to={`/appointments/${appointment.id}`}>View appointment</Link></Button></Card>;
  return <section className="page-enter space-y-6"><div className="flex items-start gap-3"><Button asChild variant="outline" size="icon"><Link to={`/appointments/${appointment.id}`}><ArrowLeft className="h-4 w-4"/></Link></Button><div><h1 className="text-2xl font-bold sm:text-3xl">Edit appointment</h1><p className="mt-1 text-sm text-muted-foreground">{appointment.appointmentId} · {appointment.patientName}</p></div></div><AppointmentForm appointment={appointment} onSubmit={(data)=>update(appointment.id,data)}/></section>;
}
