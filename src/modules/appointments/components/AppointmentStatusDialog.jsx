import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { appointmentService } from '@/modules/appointments/services/appointmentService';

export function AppointmentStatusDialog({ appointment, onClose, onSubmit }) {
  const options = appointment ? appointmentService.getAvailableStatuses(appointment.status) : [];
  const [status, setStatus] = useState(options[0] || '');
  useEffect(() => {
    setStatus(appointmentService.getAvailableStatuses(appointment?.status)[0] || '');
  }, [appointment]);
  if (!appointment) return null;
  return <div className="fixed inset-0 z-[80] flex items-center justify-center p-4"><button type="button" className="absolute inset-0 bg-slate-950/45" onClick={onClose} aria-label="Close status dialog" /><section role="dialog" aria-modal="true" className="relative w-full max-w-sm rounded-2xl bg-card p-6 shadow-2xl"><h2 className="text-lg font-bold">Change appointment status</h2><p className="mt-1 text-sm text-muted-foreground">{appointment.appointmentId} · Current: {appointment.status}</p><Select className="mt-5" value={status} onChange={(event) => setStatus(event.target.value)} aria-label="New appointment status">{options.map((item) => <option key={item}>{item}</option>)}</Select><div className="mt-6 flex justify-end gap-2"><Button variant="outline" onClick={onClose}>Cancel</Button><Button disabled={!status} onClick={() => onSubmit(status)}>Update status</Button></div></section></div>;
}
