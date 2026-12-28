import { useEffect,useMemo,useState } from 'react';
import { format } from 'date-fns';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { AvailableTimeSlots } from './AvailableTimeSlots';
import { generateAvailableSlots } from '@/modules/appointments/utils/appointmentAvailability';
import { useAppointmentStore } from '@/store/appointmentStore';
import { useDoctorStore } from '@/store/doctorStore';

export function RescheduleDialog({appointment,onClose,onSubmit}) {
  const [doctorId,setDoctorId]=useState(appointment?.doctorId||''); const [date,setDate]=useState(appointment?.date||format(new Date(),'yyyy-MM-dd')); const [startTime,setStartTime]=useState(''); const [reason,setReason]=useState('');
  const doctors=useDoctorStore((state)=>state.doctors); const appointments=useAppointmentStore((state)=>state.appointments);
  const doctor=doctors.find((item)=>item.id===doctorId); const slots=useMemo(()=>doctor&&date?generateAvailableSlots(doctor,date,appointments,{excludeId:appointment?.id}):[],[appointment?.id,appointments,date,doctor]);
  useEffect(() => {
    if (!appointment) return;
    setDoctorId(appointment.doctorId);
    setDate(appointment.date);
    setStartTime('');
    setReason('');
  }, [appointment]);
  if(!appointment)return null;
  return <div className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto p-4"><button type="button" className="absolute inset-0 bg-slate-950/45" onClick={onClose} aria-label="Close reschedule dialog"/><section role="dialog" aria-modal="true" className="relative w-full max-w-xl rounded-2xl bg-card p-6 shadow-2xl"><h2 className="text-lg font-bold">Reschedule appointment</h2><p className="mt-1 text-sm text-muted-foreground">{appointment.appointmentId} · {appointment.patientName}</p><div className="mt-5 grid gap-4 sm:grid-cols-2"><Select value={doctorId} onChange={(event)=>{setDoctorId(event.target.value);setStartTime('');}} aria-label="Reschedule doctor">{doctors.filter((item)=>item.status==='Active').map((item)=><option key={item.id} value={item.id}>{item.fullName} · {item.specialization}</option>)}</Select><Input type="date" min={new Date().toISOString().slice(0,10)} value={date} onChange={(event)=>{setDate(event.target.value);setStartTime('');}} aria-label="Reschedule date"/></div><div className="mt-4"><p className="mb-2 text-xs font-semibold text-muted-foreground">Available time slots</p><AvailableTimeSlots slots={slots} value={startTime} onChange={setStartTime}/></div><Textarea className="mt-4" value={reason} onChange={(event)=>setReason(event.target.value)} placeholder="Rescheduling reason"/><div className="mt-6 flex justify-end gap-2"><Button variant="outline" onClick={onClose}>Cancel</Button><Button disabled={!startTime} onClick={()=>onSubmit({doctorId,date,startTime,duration:doctor.consultationDuration,rescheduleReason:reason})}>Save new schedule</Button></div></section></div>;
}
