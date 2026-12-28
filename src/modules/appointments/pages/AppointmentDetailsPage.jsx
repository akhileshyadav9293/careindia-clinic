import { useState } from 'react';
import { ArrowLeft, CalendarDays, CalendarX, Clock3, Pencil, RefreshCw, Stethoscope, UserRound } from 'lucide-react';
import { format } from 'date-fns';
import { Link,useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card,CardContent,CardHeader,CardTitle } from '@/components/ui/Card';
import { AppointmentActivityTimeline } from '@/modules/appointments/components/AppointmentActivityTimeline';
import { AppointmentStatusBadge } from '@/modules/appointments/components/AppointmentStatusBadge';
import { AppointmentStatusDialog } from '@/modules/appointments/components/AppointmentStatusDialog';
import { CancelAppointmentDialog } from '@/modules/appointments/components/CancelAppointmentDialog';
import { RescheduleDialog } from '@/modules/appointments/components/RescheduleDialog';
import { DoctorAvatar } from '@/modules/doctors/components/DoctorAvatar';
import { PatientAvatar } from '@/modules/patients/components/PatientAvatar';
import { calculateAge } from '@/modules/patients/utils/patientUtils';
import { formatAppointmentTime } from '@/modules/appointments/utils/appointmentHelpers';
import { useAppointmentStore } from '@/store/appointmentStore';
import { useDoctorStore } from '@/store/doctorStore';
import { usePatientStore } from '@/modules/patients/store/patientStore';
import { useConsultationStore } from '@/store/consultationStore';
import { useIsAdmin, usePermission } from '@/hooks/usePermission';

function Detail({label,value}){return <div><dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{label}</dt><dd className="mt-1 text-sm font-medium text-foreground">{value||'Not recorded'}</dd></div>;}

export default function AppointmentDetailsPage(){
  const {id}=useParams(); const appointment=useAppointmentStore((state)=>state.getAppointmentById(id)); const patients=usePatientStore((state)=>state.patients); const doctors=useDoctorStore((state)=>state.doctors); const store=useAppointmentStore();
  const consultation = useConsultationStore((state) => appointment ? state.consultations.find((item) => item.appointmentId === appointment.id) : null);
  const canEdit = usePermission('appointments.edit');
  const canCancel = usePermission('appointments.cancel');
  const canConsult = usePermission('consultations.view');
  const isAdmin = useIsAdmin();
  const [statusOpen,setStatusOpen]=useState(false); const [cancelOpen,setCancelOpen]=useState(false); const [rescheduleOpen,setRescheduleOpen]=useState(false);
  if(!appointment)return <Card className="page-enter flex min-h-96 flex-col items-center justify-center text-center"><CalendarX className="h-10 w-10 text-primary/40"/><h1 className="mt-4 text-xl font-bold">Appointment not found</h1><Button asChild className="mt-5"><Link to="/appointments">Back to appointments</Link></Button></Card>;
  const patient=patients.find((item)=>item.id===appointment.patientId); const doctor=doctors.find((item)=>item.id===appointment.doctorId);
  const locked=['Completed','Cancelled'].includes(appointment.status);
  return <section className="page-enter space-y-6">
    <Button asChild variant="ghost" size="sm" className="-ml-2"><Link to="/appointments"><ArrowLeft className="h-4 w-4"/>Back to appointments</Link></Button>
    <Card className="overflow-hidden"><div className="bg-gradient-to-r from-dark-green via-primary to-teal p-6 text-white"><div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center"><div><div className="flex flex-wrap items-center gap-2"><h1 className="text-2xl font-bold sm:text-3xl">{appointment.appointmentId}</h1><AppointmentStatusBadge status={appointment.status}/></div><p className="mt-2 text-cyan-100">{format(new Date(`${appointment.date}T00:00:00`),'EEEE, d MMMM yyyy')} · {formatAppointmentTime(appointment.startTime)} · {appointment.type}</p>{canConsult&&consultation&&<Link to={`/consultations/${consultation.id}`} className="mt-2 inline-flex text-xs font-semibold text-white underline underline-offset-4">Consultation: {consultation.consultationId} · {consultation.status}</Link>}</div>{!locked&&<div className="flex flex-wrap gap-2">{isAdmin&&!consultation&&['Confirmed','Checked-in'].includes(appointment.status)&&<Button asChild className="bg-white text-primary hover:bg-mint"><Link to={`/consultations/new?appointmentId=${appointment.id}`}><Stethoscope className="h-4 w-4"/>Start consultation</Link></Button>}{canEdit&&<><Button asChild variant="outline" className="border-white/30 bg-white/10 text-white hover:bg-white/20"><Link to={`/appointments/${appointment.id}/edit`}><Pencil className="h-4 w-4" />Edit</Link></Button><Button variant="outline" className="border-white/30 bg-white/10 text-white hover:bg-white/20" onClick={()=>setRescheduleOpen(true)}><RefreshCw className="h-4 w-4" />Reschedule</Button><Button className="bg-white text-primary hover:bg-mint" onClick={()=>setStatusOpen(true)}>Change status</Button></>}{canCancel&&<Button variant="destructive" onClick={()=>setCancelOpen(true)}>Cancel</Button>}</div>}{locked&&canConsult&&consultation&&<Button asChild className="bg-white text-primary hover:bg-mint"><Link to={`/consultations/${consultation.id}`}>View consultation</Link></Button>}</div></div></Card>
    <div className="grid gap-5 lg:grid-cols-2">
      <Card><CardHeader><div className="flex items-center justify-between"><CardTitle className="flex items-center gap-2 text-base"><UserRound className="h-5 w-5 text-primary"/>Patient information</CardTitle>{patient&&<Button asChild variant="ghost" size="sm"><Link to={`/patients/${patient.id}`}>View profile</Link></Button>}</div></CardHeader><CardContent className="flex gap-4">{patient&&<PatientAvatar patient={patient} size="lg"/>}<dl className="grid flex-1 grid-cols-2 gap-4"><Detail label="Patient" value={appointment.patientName}/><Detail label="Patient ID" value={appointment.patientCode}/><Detail label="Age / gender" value={patient?`${calculateAge(patient.dateOfBirth)} yrs · ${patient.gender}`:'—'}/><Detail label="Contact" value={appointment.patientPhone}/></dl></CardContent></Card>
      <Card><CardHeader><div className="flex items-center justify-between"><CardTitle className="flex items-center gap-2 text-base"><Stethoscope className="h-5 w-5 text-primary"/>Doctor information</CardTitle>{doctor&&<Button asChild variant="ghost" size="sm"><Link to={`/doctors/${doctor.id}`}>View profile</Link></Button>}</div></CardHeader><CardContent className="flex gap-4">{doctor&&<DoctorAvatar doctor={doctor} size="lg"/>}<dl className="grid flex-1 grid-cols-2 gap-4"><Detail label="Doctor" value={appointment.doctorName}/><Detail label="Doctor ID" value={appointment.doctorCode}/><Detail label="Specialization" value={appointment.specialization}/><Detail label="Consultation fee" value={`₹${appointment.consultationFee.toLocaleString('en-IN')}`}/></dl></CardContent></Card>
    </div>
    <div className="grid gap-5 xl:grid-cols-[1.4fr_0.8fr]"><Card><CardHeader><CardTitle className="text-base">Appointment information</CardTitle></CardHeader><CardContent><dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"><Detail label="Appointment date" value={format(new Date(`${appointment.date}T00:00:00`),'d MMM yyyy')}/><Detail label="Start / end" value={`${formatAppointmentTime(appointment.startTime)} – ${formatAppointmentTime(appointment.endTime)}`}/><Detail label="Duration" value={`${appointment.duration} minutes`}/><Detail label="Appointment type" value={appointment.type}/><Detail label="Consultation mode" value={appointment.mode}/><Detail label="Payment status" value={appointment.paymentStatus}/><Detail label="Reason for visit" value={appointment.reason}/><Detail label="Symptoms / notes" value={appointment.symptoms}/><Detail label="Instructions" value={appointment.instructions}/><Detail label="Consultation fee" value={`₹${appointment.consultationFee}`}/><Detail label="Discount" value={`₹${appointment.discount}`}/><Detail label="Final amount" value={`₹${appointment.finalAmount}`}/><Detail label="Created" value={format(new Date(appointment.createdAt),'d MMM yyyy, h:mm a')}/>{appointment.cancellation&&<Detail label="Cancellation" value={`${appointment.cancellation.reason} · ${appointment.cancellation.notes||''}`}/>}</dl></CardContent></Card><Card><CardHeader><CardTitle className="flex items-center gap-2 text-base"><Clock3 className="h-4 w-4 text-primary"/>Activity timeline</CardTitle></CardHeader><CardContent><AppointmentActivityTimeline activities={appointment.activities}/></CardContent></Card></div>
    <AppointmentStatusDialog appointment={statusOpen?appointment:null} onClose={()=>setStatusOpen(false)} onSubmit={(status)=>{try{store.changeStatus(appointment.id,status);toast.success(status === 'Confirmed' ? 'Appointment confirmed & SMS sent to patient' : `Appointment marked ${status}`);setStatusOpen(false);}catch(error){toast.error(error.message);}}}/>
    <CancelAppointmentDialog appointment={cancelOpen?appointment:null} onClose={()=>setCancelOpen(false)} onSubmit={(data)=>{try{store.cancelAppointment(appointment.id,data);toast.success('Appointment cancelled');setCancelOpen(false);}catch(error){toast.error(error.message);}}}/>
    <RescheduleDialog appointment={rescheduleOpen?appointment:null} onClose={()=>setRescheduleOpen(false)} onSubmit={(data)=>{try{store.rescheduleAppointment(appointment.id,data);toast.success('Appointment rescheduled');setRescheduleOpen(false);}catch(error){toast.error(error.message);}}}/>
  </section>;
}
