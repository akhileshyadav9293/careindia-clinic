import { ArrowDown, ArrowUp, CalendarDays, Eye, Pencil, Stethoscope, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { DoctorAvatar } from './DoctorAvatar';
import { DoctorStatusBadge } from './DoctorStatusBadge';
import { formatDoctorAvailability, getTodayLabel } from '@/modules/doctors/utils/doctorHelpers';
import { useIsAdmin } from '@/hooks/usePermission';

const rupee = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const columns = [
  { key: 'fullName', label: 'Doctor' },
  { key: 'doctorId', label: 'Doctor ID' },
  { key: 'specialization', label: 'Specialization' },
  { key: 'qualification', label: 'Qualification' },
  { key: 'experience', label: 'Experience' },
  { key: 'consultationFee', label: 'Consultation Fee' },
];

export function DoctorTable({ doctors, sort, onSort, onDelete }) {
  const isAdmin = useIsAdmin();
  if (!doctors.length) {
    return <div className="flex min-h-72 flex-col items-center justify-center px-6 py-12 text-center"><Stethoscope className="h-10 w-10 text-primary/40" /><h3 className="mt-4 font-semibold text-foreground">No doctors found</h3><p className="mt-1 text-sm text-muted-foreground">Adjust the search or filters to find a doctor.</p></div>;
  }

  const sortable = (column) => (
    <button type="button" onClick={() => onSort(column.key)} className="inline-flex items-center gap-1 whitespace-nowrap font-semibold uppercase tracking-wider hover:text-primary">
      {column.label}
      {sort.key === column.key && (sort.direction === 'asc' ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />)}
    </button>
  );

  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[1050px] text-left">
          <thead className="border-y border-border bg-muted/50 text-[10px] text-slate-400"><tr>
            {columns.map((column) => <th key={column.key} className="px-4 py-3.5">{sortable(column)}</th>)}
            <th className="px-4 py-3.5 text-[10px] font-semibold uppercase tracking-wider">Availability</th>
            <th className="px-4 py-3.5 text-[10px] font-semibold uppercase tracking-wider">Status</th>
            <th className="px-4 py-3.5 text-right text-[10px] font-semibold uppercase tracking-wider">Actions</th>
          </tr></thead>
          <tbody className="divide-y divide-border">
            {doctors.map((doctor) => (
              <tr key={doctor.id} className="transition-colors hover:bg-muted/50">
                <td className="px-4 py-4"><Link to={`/doctors/${doctor.id}`} className="flex items-center gap-3"><DoctorAvatar doctor={doctor} /><span><span className="block font-semibold text-foreground hover:text-primary">{doctor.fullName}</span><span className="mt-0.5 block text-[11px] text-slate-400">{doctor.mobile}</span></span></Link></td>
                <td className="whitespace-nowrap px-4 py-4 text-xs font-medium text-muted-foreground">{doctor.doctorId}</td>
                <td className="px-4 py-4 text-xs font-medium text-foreground">{doctor.specialization}</td>
                <td className="max-w-44 px-4 py-4 text-xs text-muted-foreground">{doctor.qualification}</td>
                <td className="whitespace-nowrap px-4 py-4 text-xs text-muted-foreground">{doctor.experience} years</td>
                <td className="whitespace-nowrap px-4 py-4 text-xs font-semibold text-foreground">{rupee.format(doctor.consultationFee)}</td>
                <td className="whitespace-nowrap px-4 py-4 text-xs text-muted-foreground">{formatDoctorAvailability(doctor.availability[getTodayLabel()])}</td>
                <td className="px-4 py-4"><DoctorStatusBadge status={doctor.status} /></td>
                <td className="px-4 py-4"><div className="flex justify-end gap-1">
                  <Button asChild variant="ghost" size="icon" className="h-8 w-8" title={`View ${doctor.fullName}`}><Link to={`/doctors/${doctor.id}`} aria-label={`View ${doctor.fullName}`}><Eye className="h-4 w-4" /></Link></Button>
                  {isAdmin && <Button asChild variant="ghost" size="icon" className="h-8 w-8" title={`Edit ${doctor.fullName}`}><Link to={`/doctors/${doctor.id}/edit`} aria-label={`Edit ${doctor.fullName}`}><Pencil className="h-4 w-4" /></Link></Button>}
                  <Button asChild variant="ghost" size="icon" className="h-8 w-8" title={`View ${doctor.fullName} schedule`}><Link to={`/doctors/${doctor.id}/schedule`} aria-label={`View ${doctor.fullName} schedule`}><CalendarDays className="h-4 w-4" /></Link></Button>
                  {isAdmin && <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:bg-red-50 hover:text-red-600" onClick={() => onDelete(doctor)} aria-label={`Delete ${doctor.fullName}`}><Trash2 className="h-4 w-4" /></Button>}
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="divide-y divide-border md:hidden">
        {doctors.map((doctor) => (
          <article key={doctor.id} className="p-4">
            <div className="flex items-start gap-3">
              <DoctorAvatar doctor={doctor} />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2"><div><Link to={`/doctors/${doctor.id}`} className="text-sm font-semibold text-foreground">{doctor.fullName}</Link><p className="text-[11px] text-primary">{doctor.doctorId} · {doctor.specialization}</p></div><DoctorStatusBadge status={doctor.status} /></div>
                <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-muted-foreground"><p>{doctor.experience} years</p><p className="text-right font-semibold text-foreground">{rupee.format(doctor.consultationFee)}</p><p className="col-span-2">{formatDoctorAvailability(doctor.availability[getTodayLabel()])}</p></div>
                <div className="mt-3 flex gap-2 border-t border-border pt-3">
                  <Button asChild variant="outline" size="sm" className="flex-1"><Link to={`/doctors/${doctor.id}`}><Eye className="h-3.5 w-3.5" />Profile</Link></Button>
                  <Button asChild variant="outline" size="sm" className="flex-1"><Link to={`/doctors/${doctor.id}/schedule`}><CalendarDays className="h-3.5 w-3.5" />Schedule</Link></Button>
                  {isAdmin && <Button variant="ghost" size="icon" className="h-9 w-9 text-red-600 hover:bg-red-50" onClick={() => onDelete(doctor)} aria-label={`Delete ${doctor.fullName}`}><Trash2 className="h-4 w-4" /></Button>}
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
