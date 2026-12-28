import { Link } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { PatientAvatar } from '@/modules/patients/components/PatientAvatar';
import { calculateAge } from '@/modules/patients/utils/patientUtils';

export function PatientSelector({ patients, value, query, onQueryChange, onChange }) {
  const matching = patients.filter((patient) => !query || [patient.fullName,patient.patientId,patient.mobile].some((item) => item.toLowerCase().includes(query.toLowerCase())));
  const selected = patients.find((patient) => patient.id === value);
  return <div className="space-y-3"><div className="flex gap-2"><Input value={query} onChange={(event) => onQueryChange(event.target.value)} placeholder="Search patient name, ID or mobile" /><Link to="/patients/new" className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-border px-3 text-xs font-semibold text-primary hover:bg-mint"><UserPlus className="h-4 w-4" />Register</Link></div><Select value={value} onChange={(event) => onChange(event.target.value)} aria-label="Select patient"><option value="">Select a patient</option>{matching.map((patient) => <option key={patient.id} value={patient.id}>{patient.fullName} · {patient.patientId}</option>)}</Select>{selected && <Card className="flex items-center gap-3 p-3 shadow-none"><PatientAvatar patient={selected} /><div><p className="text-sm font-semibold">{selected.fullName}</p><p className="text-xs text-muted-foreground">{selected.patientId} · {calculateAge(selected.dateOfBirth)} yrs · {selected.gender} · {selected.mobile}</p></div></Card>}</div>;
}
