import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { cancellationReasons } from '@/modules/appointments/utils/appointmentHelpers';

export function CancelAppointmentDialog({ appointment, onClose, onSubmit }) {
  const [reason, setReason] = useState(cancellationReasons[0]);
  const [notes, setNotes] = useState('');
  if (!appointment) return null;
  return <div className="fixed inset-0 z-[80] flex items-center justify-center p-4"><button type="button" className="absolute inset-0 bg-slate-950/45" onClick={onClose} aria-label="Close cancellation dialog" /><section role="alertdialog" aria-modal="true" className="relative w-full max-w-md rounded-2xl bg-card p-6 shadow-2xl"><h2 className="text-lg font-bold">Cancel appointment?</h2><p className="mt-1 text-sm text-muted-foreground">{appointment.appointmentId} for {appointment.patientName}. The slot will be released.</p><Select className="mt-5" value={reason} onChange={(event) => setReason(event.target.value)} aria-label="Cancellation reason">{cancellationReasons.map((item) => <option key={item}>{item}</option>)}</Select><Textarea className="mt-3" placeholder="Additional notes (optional)" value={notes} onChange={(event) => setNotes(event.target.value)} /><div className="mt-6 flex justify-end gap-2"><Button variant="outline" onClick={onClose}>Keep appointment</Button><Button variant="destructive" onClick={() => onSubmit({ reason, notes })}>Cancel appointment</Button></div></section></div>;
}
