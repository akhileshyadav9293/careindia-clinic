import { Card } from '@/components/ui/Card';
import { Select } from '@/components/ui/Select';
import { DoctorAvatar } from '@/modules/doctors/components/DoctorAvatar';
import { getTodayLabel } from '@/modules/doctors/utils/doctorHelpers';

export function DoctorSelector({ doctors, value, onChange }) {
  const active = doctors.filter((doctor) => doctor.status === 'Active');
  const selected = active.find((doctor) => doctor.id === value);
  return <div className="space-y-3"><Select value={value} onChange={(event) => onChange(event.target.value)} aria-label="Select doctor"><option value="">Select an active doctor</option>{active.map((doctor) => <option key={doctor.id} value={doctor.id}>{doctor.fullName} · {doctor.specialization}</option>)}</Select>{selected && <Card className="flex items-center gap-3 p-3 shadow-none"><DoctorAvatar doctor={selected} /><div className="min-w-0"><p className="text-sm font-semibold">{selected.fullName} · {selected.doctorId}</p><p className="mt-0.5 truncate text-xs text-muted-foreground">{selected.specialization} · {selected.qualification}</p><p className="mt-1 text-[11px] text-primary">{selected.experience} yrs · ₹{selected.consultationFee} · {selected.availability[getTodayLabel()]?.available ? 'Available today' : 'Not available today'}</p></div></Card>}</div>;
}
