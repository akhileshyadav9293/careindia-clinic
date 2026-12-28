import { ArrowDown, ArrowUp, Eye, MoreHorizontal, Pencil, Trash2, UserRoundSearch } from 'lucide-react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { Button } from '@/components/ui/Button';
import { PatientAvatar } from './PatientAvatar';
import { PatientStatusBadge } from './PatientStatusBadge';
import { calculateAge } from '@/modules/patients/utils/patientUtils';
import { usePermission } from '@/hooks/usePermission';

const columns = [
  { key: 'fullName', label: 'Patient' },
  { key: 'patientId', label: 'Patient ID' },
  { key: 'dateOfBirth', label: 'Age / Gender' },
  { key: 'bloodGroup', label: 'Blood Group' },
  { key: 'mobile', label: 'Phone Number' },
  { key: 'registrationDate', label: 'Registration Date' },
  { key: 'status', label: 'Status' },
];

function SortHeader({ column, sort, onSort }) {
  const active = sort.key === column.key;
  return (
    <button
      type="button"
      onClick={() => onSort(column.key)}
      className="inline-flex items-center gap-1 whitespace-nowrap font-semibold uppercase tracking-wider hover:text-primary"
    >
      {column.label}
      {active && (sort.direction === 'asc' ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />)}
    </button>
  );
}

export function PatientTable({ patients, sort, onSort, onDelete }) {
  const canEdit = usePermission('patients.edit');
  const canDelete = usePermission('patients.delete');
  if (patients.length === 0) {
    return (
      <div className="flex min-h-72 flex-col items-center justify-center px-6 py-12 text-center">
        <UserRoundSearch className="h-10 w-10 text-primary/40" />
        <h3 className="mt-4 font-semibold text-foreground">No patients found</h3>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          Adjust your search or filters to find the patient record you need.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[940px] text-left">
          <thead className="border-y border-slate-100 bg-slate-50/70 text-[10px] text-slate-400">
            <tr>
              {columns.map((column) => (
                <th key={column.key} className="px-4 py-3.5">
                  <SortHeader column={column} sort={sort} onSort={onSort} />
                </th>
              ))}
              <th className="px-4 py-3.5 text-right text-[10px] font-semibold uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {patients.map((patient) => (
              <tr key={patient.id} className="transition-colors hover:bg-slate-50/70">
                <td className="px-4 py-4">
                  <Link to={`/patients/${patient.id}`} className="flex items-center gap-3">
                    <PatientAvatar patient={patient} />
                    <span className="min-w-0">
                      <span className="block font-semibold text-foreground hover:text-primary">{patient.fullName}</span>
                      <span className="mt-0.5 block max-w-40 truncate text-[11px] text-slate-400">{patient.email || 'No email added'}</span>
                    </span>
                  </Link>
                </td>
                <td className="whitespace-nowrap px-4 py-4 text-xs font-medium text-slate-600">{patient.patientId}</td>
                <td className="whitespace-nowrap px-4 py-4 text-xs text-slate-600">
                  {calculateAge(patient.dateOfBirth)} yrs · {patient.gender}
                </td>
                <td className="px-4 py-4">
                  <span className="inline-flex h-7 min-w-9 items-center justify-center rounded-md bg-red-50 px-2 text-xs font-bold text-red-600">
                    {patient.bloodGroup}
                  </span>
                </td>
                <td className="whitespace-nowrap px-4 py-4 text-xs text-slate-600">{patient.mobile}</td>
                <td className="whitespace-nowrap px-4 py-4 text-xs text-slate-500">
                  {format(new Date(patient.registrationDate), 'd MMM yyyy')}
                </td>
                <td className="px-4 py-4"><PatientStatusBadge status={patient.status} /></td>
                <td className="px-4 py-4">
                  <div className="flex justify-end gap-1">
                    <Button asChild variant="ghost" size="icon" className="h-8 w-8" title={`View ${patient.fullName}`}>
                      <Link to={`/patients/${patient.id}`} aria-label={`View ${patient.fullName}`}><Eye className="h-4 w-4" /></Link>
                    </Button>
                    {canEdit && <Button asChild variant="ghost" size="icon" className="h-8 w-8" title={`Edit ${patient.fullName}`}>
                      <Link to={`/patients/${patient.id}/edit`} aria-label={`Edit ${patient.fullName}`}><Pencil className="h-4 w-4" /></Link>
                    </Button>}
                    {canDelete && <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      onClick={() => onDelete(patient)}
                      title={`Delete ${patient.fullName}`}
                      aria-label={`Delete ${patient.fullName}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="divide-y divide-slate-100 md:hidden">
        {patients.map((patient) => (
          <article key={patient.id} className="p-4">
            <div className="flex items-start gap-3">
              <PatientAvatar patient={patient} size="md" />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link to={`/patients/${patient.id}`} className="truncate text-sm font-semibold text-foreground">{patient.fullName}</Link>
                    <p className="text-[11px] font-medium text-primary">{patient.patientId}</p>
                  </div>
                  <PatientStatusBadge status={patient.status} />
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-slate-500">
                  <p>{calculateAge(patient.dateOfBirth)} yrs · {patient.gender}</p>
                  <p className="text-right font-semibold text-red-600">{patient.bloodGroup}</p>
                  <p className="col-span-2">{patient.mobile}</p>
                  <p className="col-span-2">Registered {format(new Date(patient.registrationDate), 'd MMM yyyy')}</p>
                </div>
                <div className="mt-3 flex gap-2 border-t border-slate-100 pt-3">
                  <Button asChild variant="outline" size="sm" className="flex-1">
                    <Link to={`/patients/${patient.id}`}><Eye className="h-3.5 w-3.5" />View</Link>
                  </Button>
                  {canEdit && <Button asChild variant="outline" size="sm" className="flex-1">
                    <Link to={`/patients/${patient.id}/edit`}><Pencil className="h-3.5 w-3.5" />Edit</Link>
                  </Button>}
                  {canDelete && <Button variant="ghost" size="icon" className="h-9 w-9 text-red-600 hover:bg-red-50" onClick={() => onDelete(patient)} aria-label={`Delete ${patient.fullName}`}>
                    <Trash2 className="h-4 w-4" />
                  </Button>}
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
      <span className="sr-only"><MoreHorizontal /> Responsive patient actions</span>
    </>
  );
}
