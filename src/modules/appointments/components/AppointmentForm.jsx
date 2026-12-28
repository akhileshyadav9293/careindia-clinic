import { useEffect, useMemo, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { LoaderCircle, Save } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { FormField } from '@/modules/patients/components/FormField';
import { DoctorSelector } from './DoctorSelector';
import { PatientSelector } from './PatientSelector';
import { AvailableTimeSlots } from './AvailableTimeSlots';
import { AppointmentSummary } from './AppointmentSummary';
import { appointmentSchema } from '@/modules/appointments/validations/appointmentSchema';
import { appointmentTypes, consultationModes } from '@/modules/appointments/utils/appointmentHelpers';
import { doctorAvailableOnDate, findPatientConflict, generateAvailableSlots } from '@/modules/appointments/utils/appointmentAvailability';
import { usePatientStore } from '@/modules/patients/store/patientStore';
import { useDoctorStore } from '@/store/doctorStore';
import { useAppointmentStore } from '@/store/appointmentStore';

function Section({ number,title,description,children }) {
  return <Card><CardHeader className="border-b border-border bg-muted/40"><div className="flex gap-3"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-mint text-xs font-bold text-primary">{number}</span><div><CardTitle className="text-base">{title}</CardTitle><CardDescription>{description}</CardDescription></div></div></CardHeader><CardContent className="pt-6">{children}</CardContent></Card>;
}

export function AppointmentForm({ appointment, onSubmit }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const patients = usePatientStore((state) => state.patients);
  const doctors = useDoctorStore((state) => state.doctors);
  const appointments = useAppointmentStore((state) => state.appointments);
  const [patientQuery,setPatientQuery] = useState('');
  const [confirmed,setConfirmed] = useState(false);
  const requestedPatientKey = searchParams.get('patientId') || location.state?.patientId || '';
  const preselectedPatient = useMemo(
    () => patients.find((item) => item.id === requestedPatientKey || item.patientId === requestedPatientKey) || null,
    [patients, requestedPatientKey],
  );
  const form = useForm({
    resolver: zodResolver(appointmentSchema),
    defaultValues: appointment || {
      patientId: preselectedPatient?.id || '',
      doctorId: searchParams.get('doctorId') || '',
      date: searchParams.get('date') || '',
      startTime: '',
      type: 'New Consultation',
      mode: 'In-person',
      reason: '',
      symptoms: '',
      instructions: '',
      consultationFee: 0,
      discount: 0,
      finalAmount: 0,
    },
    mode: 'onBlur',
  });
  const {register,handleSubmit,setValue,control,formState:{errors,isSubmitting}} = form;
  useEffect(() => {
    if (!appointment && preselectedPatient?.id) {
      setValue('patientId', preselectedPatient.id, { shouldValidate: true });
    }
  }, [appointment, preselectedPatient?.id, setValue]);
  const values = useWatch({control});
  const patient=patients.find((item)=>item.id===values.patientId);
  const doctor=doctors.find((item)=>item.id===values.doctorId);
  const duration=doctor?.consultationDuration || 30;
  const slots=useMemo(()=>doctor && values.date ? generateAvailableSlots(doctor,values.date,appointments,{duration,excludeId:appointment?.id}) : [],[appointment?.id,appointments,doctor,duration,values.date]);
  const available=doctor && values.date ? doctorAvailableOnDate(doctor,values.date) : true;
  const patientConflict=patient && doctor && values.date && values.startTime ? findPatientConflict(appointments,{patientId:patient.id,doctorId:doctor.id,date:values.date,startTime:values.startTime,duration},appointment?.id) : null;

  const chooseDoctor=(id)=>{ const selected=doctors.find((item)=>item.id===id); setValue('doctorId',id,{shouldValidate:true}); setValue('startTime',''); setValue('consultationFee',selected?.consultationFee || 0); setValue('finalAmount',Math.max((selected?.consultationFee || 0)-Number(values.discount||0),0)); };
  const chooseType=(event)=>{ const type=event.target.value; const fee=type==='Follow-up'?(doctor?.followUpFee||0):type==='Emergency'?(doctor?.emergencyFee||0):(doctor?.consultationFee||0); setValue('type',type); setValue('consultationFee',fee); setValue('finalAmount',Math.max(fee-Number(values.discount||0),0)); };
  const chooseDiscount=(event)=>{ const discount=Number(event.target.value); setValue('discount',discount); setValue('finalAmount',Math.max(Number(values.consultationFee||0)-discount,0)); };
  const submit=async(data)=>{ try { const saved=await onSubmit({...data,duration}); if(saved.patientConflict) toast.warning('Saved with a patient time overlap warning. Booking SMS sent to patient.'); else toast.success(appointment?'Appointment updated':'Appointment booked & confirmation SMS sent to patient'); navigate(`/appointments/${saved.appointment?.id || saved.id}`); } catch(error){toast.error(error.message||'Appointment could not be saved.');} };

  return <form onSubmit={handleSubmit(submit)} className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]" noValidate><div className="space-y-6">
    <Section number="01" title="Patient & doctor" description="Select existing records from your clinic."><div className="grid gap-5 lg:grid-cols-2"><div><FormField label="Patient" htmlFor="patientId" error={errors.patientId} required><PatientSelector patients={patients} value={values.patientId} query={patientQuery} onQueryChange={setPatientQuery} onChange={(id)=>setValue('patientId',id,{shouldValidate:true})} /></FormField></div><div><FormField label="Doctor" htmlFor="doctorId" error={errors.doctorId} required><DoctorSelector doctors={doctors} value={values.doctorId} onChange={chooseDoctor} /></FormField></div></div></Section>
    <Section number="02" title="Date & time" description="Slots follow doctor hours, breaks and existing bookings."><div className="grid gap-5"><FormField label="Appointment date" htmlFor="date" error={errors.date} required hint={!available?'Doctor is unavailable on this date.':undefined}><Input type="date" min={appointment ? undefined : new Date().toISOString().slice(0,10)} {...register('date')} onChange={(event)=>{setValue('date',event.target.value);setValue('startTime','');}} /></FormField><FormField label="Available time slots" htmlFor="startTime" error={errors.startTime} required><AvailableTimeSlots slots={slots} value={values.startTime} onChange={(time)=>setValue('startTime',time,{shouldValidate:true})} /></FormField>{patientConflict&&<p className="rounded-lg bg-amber-50 p-3 text-xs font-medium text-amber-700">Patient already has an overlapping appointment ({patientConflict.appointmentId}). Review before saving.</p>}</div></Section>
    <Section number="03" title="Appointment details" description="Visit type, mode and clinical context."><div className="grid gap-5 md:grid-cols-2"><FormField label="Appointment type" htmlFor="type" error={errors.type}><Select {...register('type')} onChange={chooseType}>{appointmentTypes.map((item)=><option key={item}>{item}</option>)}</Select></FormField><FormField label="Consultation mode" htmlFor="mode" error={errors.mode}><Select {...register('mode')}>{consultationModes.map((item)=><option key={item}>{item}</option>)}</Select></FormField><FormField label="Reason for visit" htmlFor="reason" error={errors.reason} required className="md:col-span-2"><Input placeholder="Reason for consultation" {...register('reason')} /></FormField><FormField label="Symptoms / notes" htmlFor="symptoms" error={errors.symptoms}><Textarea {...register('symptoms')} /></FormField><FormField label="Additional instructions" htmlFor="instructions" error={errors.instructions}><Textarea {...register('instructions')} /></FormField></div></Section>
    <Section number="04" title="Consultation fee" description="Fees are stored for reference only; payment collection is out of scope."><div className="grid gap-5 sm:grid-cols-3"><FormField label="Consultation fee (₹)" htmlFor="consultationFee" error={errors.consultationFee}><Input type="number" min="0" {...register('consultationFee')} onChange={(event)=>{setValue('consultationFee',Number(event.target.value));setValue('finalAmount',Math.max(Number(event.target.value)-Number(values.discount||0),0));}} /></FormField><FormField label="Discount (₹)" htmlFor="discount" error={errors.discount}><Input type="number" min="0" {...register('discount')} onChange={chooseDiscount} /></FormField><FormField label="Final amount (₹)" htmlFor="finalAmount" error={errors.finalAmount}><Input type="number" min="0" readOnly {...register('finalAmount')} /></FormField></div></Section>
  </div><aside className="space-y-4 xl:sticky xl:top-24 xl:self-start"><AppointmentSummary patient={patient} doctor={doctor} values={values} /><label className="flex items-start gap-2 rounded-xl border border-border bg-card p-4 text-xs text-muted-foreground"><input type="checkbox" checked={confirmed} onChange={(event)=>setConfirmed(event.target.checked)} className="mt-0.5 accent-primary" />I have reviewed the patient, doctor, date, time and fee summary.</label><Button type="submit" className="w-full" size="lg" disabled={isSubmitting||!confirmed}>{isSubmitting?<LoaderCircle className="h-4 w-4 animate-spin"/>:<Save className="h-4 w-4"/>}{isSubmitting?'Saving...':appointment?'Save appointment':'Confirm booking'}</Button><Button type="button" variant="outline" className="w-full" onClick={()=>navigate(appointment?`/appointments/${appointment.id}`:'/appointments')}>Cancel</Button></aside></form>;
}
