import { useEffect, useMemo, useState } from 'react';
import { Download, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { useShallow } from 'zustand/react/shallow';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PaginatedSlide } from '@/components/ui/PaginatedSlide';
import { DoctorFilters } from '@/modules/doctors/components/DoctorFilters';
import { DoctorStats } from '@/modules/doctors/components/DoctorStats';
import { DoctorTable } from '@/modules/doctors/components/DoctorTable';
import { DeleteDoctorDialog } from '@/modules/doctors/components/DeleteDoctorDialog';
import { PatientPagination } from '@/modules/patients/components/PatientPagination';
import { doctorService } from '@/modules/doctors/services/doctorService';
import { selectDoctorStats, useDoctorStore } from '@/store/doctorStore';
import { useIsAdmin } from '@/hooks/usePermission';

const initialFilters = { query: '', specialization: '', experience: '', status: '', availability: '' };

function exportCsv(doctors) {
  const fields = [['Doctor ID', 'doctorId'], ['Name', 'fullName'], ['Specialization', 'specialization'], ['Qualification', 'qualification'], ['Experience', 'experience'], ['Consultation Fee', 'consultationFee'], ['Mobile', 'mobile'], ['Status', 'status']];
  const escape = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`;
  const csv = [fields.map(([label]) => escape(label)).join(','), ...doctors.map((doctor) => fields.map(([, key]) => escape(doctor[key])).join(','))].join('\n');
  const link = document.createElement('a');
  link.href = `data:text/csv;charset=utf-8,${encodeURIComponent(`\uFEFF${csv}`)}`;
  link.download = 'careindia-doctors.csv';
  document.body.append(link);
  link.click();
  link.remove();
}

export default function DoctorsPage() {
  const doctors = useDoctorStore((state) => state.doctors);
  const specializations = useDoctorStore((state) => state.specializations);
  const deleteDoctor = useDoctorStore((state) => state.deleteDoctor);
  const stats = useDoctorStore(useShallow(selectDoctorStats));
  const isAdmin = useIsAdmin();
  const [filters, setFilters] = useState(initialFilters);
  const [sort, setSort] = useState({ key: 'fullName', direction: 'asc' });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [doctorToDelete, setDoctorToDelete] = useState(null);

  const filtered = useMemo(() => doctorService.filterDoctors(doctors, filters).sort((a, b) => {
    const first = a[sort.key];
    const second = b[sort.key];
    const result = typeof first === 'number' ? first - second : String(first).localeCompare(String(second), undefined, { numeric: true });
    return sort.direction === 'asc' ? result : -result;
  }), [doctors, filters, sort]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  useEffect(() => { if (page > totalPages) setPage(totalPages); }, [page, totalPages]);
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize);

  const updateFilter = (key, value) => { setFilters((current) => ({ ...current, [key]: value })); setPage(1); };
  const confirmDelete = async () => {
    try {
      const deleted = deleteDoctor(doctorToDelete.id);
      toast.success(`${deleted.fullName} was removed`);
      setDoctorToDelete(null);
    } catch (error) { toast.error(error.message); }
  };

  return (
    <section className="page-enter space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div><h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Doctors</h1><p className="mt-1 text-sm text-muted-foreground">Manage your clinical team, qualifications and weekly availability.</p></div>
        <div className="flex gap-2"><Button variant="outline" onClick={() => { exportCsv(filtered); toast.success(`Exported ${filtered.length} doctor records`); }}><Download className="h-4 w-4" /><span className="hidden sm:inline">Export CSV</span><span className="sm:hidden">Export</span></Button>{isAdmin && <Button asChild><Link to="/doctors/new"><Plus className="h-4 w-4" />Add Doctor</Link></Button>}</div>
      </div>
      <DoctorStats stats={stats} />
      <Card className="overflow-hidden">
        <div className="border-b border-border p-4 sm:p-5"><DoctorFilters filters={filters} specializations={specializations} resultCount={filtered.length} onChange={updateFilter} onClear={() => { setFilters(initialFilters); setPage(1); }} /></div>
        <PaginatedSlide page={page}>
          <DoctorTable doctors={visible} sort={sort} onSort={(key) => setSort((current) => ({ key, direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc' }))} onDelete={setDoctorToDelete} />
        </PaginatedSlide>
        <PatientPagination page={page} pageSize={pageSize} total={filtered.length} onPageChange={setPage} onPageSizeChange={(size) => { setPageSize(size); setPage(1); }} />
      </Card>
      <DeleteDoctorDialog doctor={doctorToDelete} open={Boolean(doctorToDelete)} onClose={() => setDoctorToDelete(null)} onConfirm={confirmDelete} />
    </section>
  );
}
