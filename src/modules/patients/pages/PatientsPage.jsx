import { useEffect, useMemo, useState } from 'react';
import { Download, Plus, UserCheck, UserPlus, Users, UserX } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { useShallow } from 'zustand/react/shallow';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { DeletePatientDialog } from '@/modules/patients/components/DeletePatientDialog';
import { PaginatedSlide } from '@/components/ui/PaginatedSlide';
import { PatientFilters } from '@/modules/patients/components/PatientFilters';
import { PatientPagination } from '@/modules/patients/components/PatientPagination';
import { PatientTable } from '@/modules/patients/components/PatientTable';
import { patientService } from '@/modules/patients/services/patientService';
import { selectPatientStats, usePatientStore } from '@/modules/patients/store/patientStore';
import { usePermission } from '@/hooks/usePermission';

const emptyFilters = {
  query: '',
  gender: '',
  bloodGroup: '',
  status: '',
  registrationDate: '',
};

function exportPatientsCsv(patients) {
  const columns = [
    ['Patient ID', 'patientId'],
    ['Full Name', 'fullName'],
    ['Gender', 'gender'],
    ['Blood Group', 'bloodGroup'],
    ['Mobile', 'mobile'],
    ['Email', 'email'],
    ['Registration Date', 'registrationDate'],
    ['Status', 'status'],
  ];
  const escape = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`;
  const rows = [
    columns.map(([label]) => escape(label)).join(','),
    ...patients.map((patient) => columns.map(([, key]) => escape(patient[key])).join(',')),
  ];
  const link = document.createElement('a');
  link.href = `data:text/csv;charset=utf-8,${encodeURIComponent(`\uFEFF${rows.join('\n')}`)}`;
  link.download = 'careindia-patients.csv';
  document.body.append(link);
  link.click();
  link.remove();
}

export default function PatientsPage() {
  const patients = usePatientStore((state) => state.patients);
  const deletePatient = usePatientStore((state) => state.deletePatient);
  const stats = usePatientStore(useShallow(selectPatientStats));
  const canCreate = usePermission('patients.create');
  const [filters, setFilters] = useState(emptyFilters);
  const [sort, setSort] = useState({ key: 'registrationDate', direction: 'desc' });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [patientToDelete, setPatientToDelete] = useState(null);

  const filteredPatients = useMemo(() => {
    const filtered = patientService.filterPatients(patients, filters);
    return [...filtered].sort((a, b) => {
      const first = String(a[sort.key] ?? '');
      const second = String(b[sort.key] ?? '');
      const result = first.localeCompare(second, undefined, { numeric: true });
      return sort.direction === 'asc' ? result : -result;
    });
  }, [filters, patients, sort]);

  const totalPages = Math.max(1, Math.ceil(filteredPatients.length / pageSize));
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const visiblePatients = filteredPatients.slice((page - 1) * pageSize, page * pageSize);
  const updateFilter = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  };
  const clearFilters = () => {
    setFilters(emptyFilters);
    setPage(1);
  };
  const updateSort = (key) => {
    setSort((current) => ({
      key,
      direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc',
    }));
  };
  const confirmDelete = async () => {
    try {
      const deleted = await deletePatient(patientToDelete.id);
      toast.success(`${deleted.fullName} was removed`);
      setPatientToDelete(null);
    } catch (error) {
      toast.error(error.message || 'Patient could not be deleted.');
    }
  };

  const statCards = [
    { label: 'Total Patients', value: stats.total, icon: Users, squircle: 'bg-gradient-to-br from-[#0B5261] to-[#17A2B8] text-white shadow-lg shadow-cyan-900/20', aura: 'from-cyan-500/15 to-transparent' },
    { label: 'Active Patients', value: stats.active, icon: UserCheck, squircle: 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25', aura: 'from-emerald-500/15 to-transparent' },
    { label: 'New This Month', value: stats.newThisMonth, icon: UserPlus, squircle: 'bg-gradient-to-br from-sky-500 to-cyan-500 text-white shadow-lg shadow-sky-500/25', aura: 'from-sky-500/15 to-transparent' },
    { label: 'Inactive Patients', value: stats.inactive, icon: UserX, squircle: 'bg-gradient-to-br from-slate-500 to-slate-600 text-white shadow-lg shadow-slate-500/20', aura: 'from-slate-400/15 to-transparent' },
  ];

  return (
    <section className="page-enter space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Patients</h1>
          <p className="mt-1 text-sm text-muted-foreground">Manage and track your clinic patients.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => {
            exportPatientsCsv(filteredPatients);
            toast.success(`Exported ${filteredPatients.length} patient records`);
          }}>
            <Download className="h-4 w-4" /> <span className="hidden sm:inline">Export CSV</span><span className="sm:hidden">Export</span>
          </Button>
          {canCreate && <Button asChild>
            <Link to="/patients/new"><Plus className="h-4 w-4" />Add Patient</Link>
          </Button>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        {statCards.map(({ label, value, icon: Icon, squircle, aura }) => (
          <Card key={label} variant="interactive" className="group">
            <div className={`pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-gradient-to-br ${aura} opacity-75 blur-2xl transition-transform duration-500 group-hover:scale-125`} aria-hidden="true" />
            <CardContent className="relative flex items-center gap-3.5 p-4 sm:p-5">
              <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3 ${squircle}`}>
                <Icon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/85">{label}</p>
                <p className="mt-1 text-xl font-extrabold tracking-tight text-foreground tabular-nums sm:text-2xl">{value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="overflow-hidden">
        <div className="border-b border-slate-100 p-4 sm:p-5">
          <PatientFilters
            filters={filters}
            onChange={updateFilter}
            onClear={clearFilters}
            resultCount={filteredPatients.length}
          />
        </div>
        <PaginatedSlide page={page}>
          <PatientTable
            patients={visiblePatients}
            sort={sort}
            onSort={updateSort}
            onDelete={setPatientToDelete}
          />
        </PaginatedSlide>
        <PatientPagination
          page={page}
          pageSize={pageSize}
          total={filteredPatients.length}
          onPageChange={setPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setPage(1);
          }}
        />
      </Card>

      <DeletePatientDialog
        patient={patientToDelete}
        open={Boolean(patientToDelete)}
        onClose={() => setPatientToDelete(null)}
        onConfirm={confirmDelete}
      />
    </section>
  );
}
