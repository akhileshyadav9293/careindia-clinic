import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, Download, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { useShallow } from 'zustand/react/shallow';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PaginatedSlide } from '@/components/ui/PaginatedSlide';
import { AppointmentFilters } from '@/modules/appointments/components/AppointmentFilters';
import { AppointmentStats } from '@/modules/appointments/components/AppointmentStats';
import { AppointmentStatusDialog } from '@/modules/appointments/components/AppointmentStatusDialog';
import { AppointmentTable } from '@/modules/appointments/components/AppointmentTable';
import { CancelAppointmentDialog } from '@/modules/appointments/components/CancelAppointmentDialog';
import { RescheduleDialog } from '@/modules/appointments/components/RescheduleDialog';
import { PatientPagination } from '@/modules/patients/components/PatientPagination';
import { usePatientStore } from '@/modules/patients/store/patientStore';
import { selectAppointmentStats, useAppointmentStore } from '@/store/appointmentStore';
import { useDoctorStore } from '@/store/doctorStore';
import { usePermission } from '@/hooks/usePermission';

const initialFilters = { query: '', date: '', fromDate: '', toDate: '', doctorId: '', patientId: '', specialization: '', status: '', type: '', paymentStatus: '' };

function exportCsv(items) {
  const headers = ['Appointment ID','Patient','Patient ID','Doctor','Specialization','Date','Time','Duration','Type','Status','Payment Status','Final Amount'];
  const rows = items.map((item) => [item.appointmentId,item.patientName,item.patientCode,item.doctorName,item.specialization,item.date,item.startTime,item.duration,item.type,item.status,item.paymentStatus,item.finalAmount]);
  const escape = (value) => `"${String(value ?? '').replaceAll('"','""')}"`;
  const csv = [headers,...rows].map((row) => row.map(escape).join(',')).join('\n');
  const link = document.createElement('a'); link.href = `data:text/csv;charset=utf-8,${encodeURIComponent(`\uFEFF${csv}`)}`; link.download = 'careindia-appointments.csv'; document.body.append(link); link.click(); link.remove();
}

export default function AppointmentsPage() {
  const appointments = useAppointmentStore((state) => state.appointments);
  const stats = useAppointmentStore(useShallow(selectAppointmentStats));
  const changeStatus = useAppointmentStore((state) => state.changeStatus);
  const cancelAppointment = useAppointmentStore((state) => state.cancelAppointment);
  const reschedule = useAppointmentStore((state) => state.rescheduleAppointment);
  const doctors = useDoctorStore((state) => state.doctors);
  const patients = usePatientStore((state) => state.patients);
  const canCreate = usePermission('appointments.create');
  const [filters, setFilters] = useState(initialFilters);
  const [sort, setSort] = useState({ key: 'date', direction: 'desc' });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [statusTarget, setStatusTarget] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);

  const filtered = useMemo(() => appointments.filter((item) => {
    const query = filters.query.toLowerCase();
    const matchesQuery = !query || [item.appointmentId,item.patientName,item.patientCode,item.patientPhone,item.doctorName].some((value) => value.toLowerCase().includes(query));
    return matchesQuery && (!filters.date || item.date === filters.date) && (!filters.fromDate || item.date >= filters.fromDate) && (!filters.toDate || item.date <= filters.toDate) && (!filters.doctorId || item.doctorId === filters.doctorId) && (!filters.patientId || item.patientId === filters.patientId) && (!filters.specialization || item.specialization === filters.specialization) && (!filters.status || item.status === filters.status) && (!filters.type || item.type === filters.type) && (!filters.paymentStatus || item.paymentStatus === filters.paymentStatus);
  }).sort((a,b) => { const value = String(a[sort.key]).localeCompare(String(b[sort.key]), undefined, { numeric: true }); return sort.direction === 'asc' ? value : -value; }), [appointments, filters, sort]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  useEffect(() => { if (page > totalPages) setPage(totalPages); }, [page,totalPages]);

  const handleStatus = (status) => { try { changeStatus(statusTarget.id,status); toast.success(status === 'Confirmed' ? 'Appointment confirmed & SMS sent to patient' : `Appointment marked ${status}`); setStatusTarget(null); } catch(error) { toast.error(error.message); } };
  const handleCancel = (data) => { try { cancelAppointment(cancelTarget.id,data); toast.success('Appointment cancelled and slot released'); setCancelTarget(null); } catch(error) { toast.error(error.message); } };
  const handleReschedule = (data) => { try { reschedule(rescheduleTarget.id,data); toast.success('Appointment rescheduled'); setRescheduleTarget(null); } catch(error) { toast.error(error.message); } };

  return <section className="page-enter space-y-6">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start"><div><h1 className="text-2xl font-bold sm:text-3xl">Appointments</h1><p className="mt-1 text-sm text-muted-foreground">Book, track and coordinate every clinic visit.</p></div><div className="flex flex-wrap gap-2"><Button variant="outline" onClick={() => { exportCsv(filtered); toast.success(`Exported ${filtered.length} appointments`); }}><Download className="h-4 w-4" /><span className="hidden sm:inline">Export CSV</span><span className="sm:hidden">Export</span></Button><Button asChild variant="outline"><Link to="/appointments/calendar"><CalendarDays className="h-4 w-4" />Calendar</Link></Button>{canCreate && <Button asChild><Link to="/appointments/new"><Plus className="h-4 w-4" />Book Appointment</Link></Button>}</div></div>
    <AppointmentStats stats={stats} appointments={appointments} />
    <Card className="overflow-hidden"><div className="border-b border-border p-4 sm:p-5"><AppointmentFilters filters={filters} doctors={doctors} patients={patients} specializations={[...new Set(doctors.map((item) => item.specialization))]} count={filtered.length} onChange={(key,value) => { setFilters((current) => ({ ...current,[key]:value })); setPage(1); }} onClear={() => { setFilters(initialFilters); setPage(1); }} /></div><PaginatedSlide page={page}><AppointmentTable appointments={filtered.slice((page-1)*pageSize,page*pageSize)} sort={sort} onSort={(key) => setSort((current) => ({ key, direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc' }))} onReschedule={setRescheduleTarget} onStatus={setStatusTarget} onCancel={setCancelTarget} /></PaginatedSlide><PatientPagination page={page} pageSize={pageSize} total={filtered.length} onPageChange={setPage} onPageSizeChange={(size) => { setPageSize(size); setPage(1); }} /></Card>
    <AppointmentStatusDialog appointment={statusTarget} onClose={() => setStatusTarget(null)} onSubmit={handleStatus} />
    <CancelAppointmentDialog appointment={cancelTarget} onClose={() => setCancelTarget(null)} onSubmit={handleCancel} />
    <RescheduleDialog appointment={rescheduleTarget} onClose={() => setRescheduleTarget(null)} onSubmit={handleReschedule} />
  </section>;
}
