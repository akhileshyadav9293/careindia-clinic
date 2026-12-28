import { Link } from 'react-router-dom';
import { Mail, Phone, UserPlus } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { PatientAvatar } from '@/modules/patients/components/PatientAvatar';
import { PatientStatusBadge } from '@/modules/patients/components/PatientStatusBadge';
import { calculateAge } from '@/modules/patients/utils/patientUtils';

export function PatientSelector({ patients, value, query, onQueryChange, onChange }) {
  const matching = patients.filter(
    (patient) =>
      !query ||
      [patient.fullName, patient.patientId, patient.mobile].some((item) =>
        item.toLowerCase().includes(query.toLowerCase()),
      ),
  );
  const selected = patients.find((patient) => patient.id === value);

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <Input
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search patient name, ID or mobile"
        />
        <Link
          to="/patients/new"
          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-border px-3 text-xs font-semibold text-primary hover:bg-mint"
        >
          <UserPlus className="h-4 w-4" />
          Register
        </Link>
      </div>

      <Select
        id="patientId"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label="Select patient"
      >
        <option value="">Select a patient</option>
        {matching.map((patient) => (
          <option key={patient.id} value={patient.id}>
            {patient.fullName} · {patient.patientId}
          </option>
        ))}
      </Select>

      {selected && (
        <Card className="border-primary/20 bg-mint/40 p-3.5 shadow-none">
          <div className="flex items-start gap-3">
            <PatientAvatar patient={selected} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-semibold text-foreground">{selected.fullName}</p>
                <PatientStatusBadge status={selected.status} />
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {selected.patientId} · {calculateAge(selected.dateOfBirth)} yrs · {selected.gender} · {selected.bloodGroup}
              </p>
              <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <Phone className="h-3 w-3 text-primary" />
                  {selected.mobile}
                </span>
                {selected.email && (
                  <span className="inline-flex items-center gap-1 truncate">
                    <Mail className="h-3 w-3 text-primary" />
                    {selected.email}
                  </span>
                )}
              </div>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
