import { Clock3 } from 'lucide-react';
import { formatAppointmentTime } from '@/modules/appointments/utils/appointmentHelpers';
import { cn } from '@/utils/cn';

export function AvailableTimeSlots({ slots, value, onChange }) {
  if (!slots.length) return <div className="flex min-h-32 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/30 text-center"><Clock3 className="h-7 w-7 text-primary/40" /><p className="mt-2 text-sm font-semibold">No available time slots</p><p className="mt-1 text-xs text-muted-foreground">Choose another doctor or date.</p></div>;
  return <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 xl:grid-cols-6">{slots.map((slot) => <button key={slot.startTime} type="button" onClick={() => onChange(slot.startTime)} className={cn('rounded-lg border px-2 py-2.5 text-xs font-semibold transition', value === slot.startTime ? 'border-primary bg-primary text-primary-foreground shadow-sm' : 'border-border bg-card text-foreground hover:border-primary/40 hover:bg-mint')}>{formatAppointmentTime(slot.startTime)}</button>)}</div>;
}
