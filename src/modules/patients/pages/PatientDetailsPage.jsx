import { useMemo } from 'react';
import { ArrowLeft, CalendarCheck2, CalendarDays, CalendarPlus, CircleDollarSign, Clock3, CreditCard, Mail, Pencil, Phone, UserRoundX } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { format } from 'date-fns';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { PatientAvatar } from '@/modules/patients/components/PatientAvatar';
import { PatientProfileTabs } from '@/modules/patients/components/PatientProfileTabs';
import { PatientStatusBadge } from '@/modules/patients/components/PatientStatusBadge';
import { createPatientAppointmentHistory, createPatientPaymentHistory } from '@/modules/patients/data/patientData';
import { usePatientStore } from '@/modules/patients/store/patientStore';
import { calculateAge } from '@/modules/patients/utils/patientUtils';
import { useIsAdmin, usePermission } from '@/hooks/usePermission';
import { useAppointmentStore } from '@/store/appointmentStore';
import { useBillingStore } from '@/store/billingStore';
import { formatAppointmentTime } from '@/modules/appointments/utils/appointmentHelpers';

const rupee = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

export default function PatientDetailsPage() {
  const { id } = useParams();
  const patient = usePatientStore((state) => state.getPatientById(id));
  const patientIndex = usePatientStore((state) => state.patients.findIndex((item) => item.id === patient?.id));
  const allAppointments = useAppointmentStore((state) => state.appointments);
  const allInvoices = useBillingStore((state) => state.invoices);
  const canEdit = usePermission('patients.edit');
  const canBook = usePermission('appointments.create');
  const canBill = usePermission('billing.view');
  const isAdmin = useIsAdmin();
  const appointments = useMemo(() => {
    if (!patient) return [];
    const live = allAppointments
      .filter((item) => item.patientId === patient.id || item.patientCode === patient.patientId)
      .map((item) => ({
        id: item.appointmentId,
        date: item.date,
        time: formatAppointmentTime(item.startTime),
        doctor: item.doctorName,
        type: item.type,
        status: item.status === 'Scheduled' ? 'Confirmed' : item.status,
      }));
    if (live.length > 0) return live;
    return createPatientAppointmentHistory(patient, Math.max(patientIndex, 0));
  }, [allAppointments, patient, patientIndex]);
  const patientInvoices = useMemo(
    () => (patient ? allInvoices.filter((item) => item.patientId === patient.id || item.patientCode === patient.patientId) : []),
    [allInvoices, patient],
  );
  const payments = useMemo(() => {
    if (!patient) return [];
    if (patientInvoices.length > 0) {
      return patientInvoices.map((inv) => ({
        id: inv.invoiceId,
        rawId: inv.id,
        date: inv.invoiceDate,
        description: inv.items?.[0]?.name || 'Clinic invoice',
        total: inv.total,
        paid: inv.paidAmount,
        pending: inv.outstanding,
        status: inv.status,
      }));
    }
    return createPatientPaymentHistory(patient, Math.max(patientIndex, 0));
  }, [patient, patientIndex, patientInvoices]);
  const profileStats = useMemo(() => ({
    total: appointments.length,
    completed: appointments.filter((item) => item.status === 'Completed').length,
    upcoming: appointments.filter((item) => ['Confirmed', 'Pending', 'Scheduled', 'Checked-in'].includes(item.status)).length,
    paid: payments.reduce((sum, item) => sum + item.paid, 0),
    pending: payments.reduce((sum, item) => sum + item.pending, 0),
  }), [appointments, payments]);

  if (!patient) {
    return (
      <Card className="page-enter flex min-h-96 flex-col items-center justify-center p-8 text-center">
        <UserRoundX className="h-10 w-10 text-primary/40" />
        <h1 className="mt-4 text-xl font-bold text-foreground">Patient not found</h1>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">This record may have been removed or the link is no longer valid.</p>
        <Button asChild className="mt-5"><Link to="/patients">Back to patients</Link></Button>
      </Card>
    );
  }

  const statCards = [
    { label: 'Total Appointments', value: profileStats.total, icon: CalendarDays, tone: 'bg-teal-50 text-primary' },
    { label: 'Completed', value: profileStats.completed, icon: CalendarCheck2, tone: 'bg-mint text-primary' },
    { label: 'Upcoming', value: profileStats.upcoming, icon: Clock3, tone: 'bg-amber-50 text-warning' },
    { label: 'Total Paid', value: rupee.format(profileStats.paid), icon: CircleDollarSign, tone: 'bg-mint text-primary' },
    { label: 'Pending Amount', value: rupee.format(profileStats.pending), icon: CreditCard, tone: 'bg-red-50 text-danger' },
  ];

  return (
    <section className="page-enter space-y-6">
      <Button asChild variant="ghost" size="sm" className="-ml-2 text-slate-500">
        <Link to="/patients"><ArrowLeft className="h-4 w-4" />Back to patients</Link>
      </Button>

      <Card className="overflow-hidden">
        <div className="bg-gradient-to-r from-dark-green via-primary to-teal p-5 text-white sm:p-7">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center">
              <PatientAvatar patient={patient} size="lg" className="ring-4 ring-white/20" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="truncate text-2xl font-bold sm:text-3xl">{patient.fullName}</h1>
                  <PatientStatusBadge status={patient.status} />
                </div>
                <p className="mt-1 text-sm font-medium text-cyan-100">{patient.patientId}</p>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-cyan-50/90">
                  <span>{calculateAge(patient.dateOfBirth)} years</span>
                  <span>{patient.gender}</span>
                  <span>{patient.bloodGroup}</span>
                  <span>Registered {format(new Date(patient.registrationDate), 'd MMM yyyy')}</span>
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-2 min-[420px]:flex-row">
              {canEdit && <Button asChild variant="outline" className="border-white/30 bg-white/10 text-white hover:bg-white/20">
                <Link to={`/patients/${patient.id}/edit`}><Pencil className="h-4 w-4" />Edit profile</Link>
              </Button>}
              {canBook && <Button asChild className="bg-white text-primary hover:bg-mint">
                <Link to={`/appointments/new?patientId=${patient.id}`} state={{ patientId: patient.id }}>
                  <CalendarPlus className="h-4 w-4" />Book appointment
                </Link>
              </Button>}
            </div>
          </div>
        </div>
        <CardContent className="p-0">
          <div className="flex flex-col gap-3 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
              <a href={`tel:${patient.mobile.replace(/\s/g, '')}`} className="flex items-center gap-2 hover:text-primary"><Phone className="h-4 w-4 text-slate-400" />{patient.mobile}</a>
              {patient.email && <a href={`mailto:${patient.email}`} className="flex items-center gap-2 hover:text-primary"><Mail className="h-4 w-4 text-slate-400" />{patient.email}</a>}
            </div>
            {canBill && (
              <Button variant="outline" size="sm" asChild>
                <Link to={isAdmin ? `/billing/invoices/new?patientId=${patient.id}` : `/billing/outstanding?patientId=${patient.id}`}>
                  <CircleDollarSign className="h-4 w-4" />
                  {isAdmin ? 'Generate invoice' : 'View billing & QR'}
                </Link>
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {statCards.map(({ label, value, icon: Icon, tone }) => (
          <Card key={label}>
            <CardContent className="flex items-center gap-3 p-4">
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${tone}`}><Icon className="h-4 w-4" /></span>
              <div className="min-w-0"><p className="truncate text-[11px] text-muted-foreground">{label}</p><p className="mt-0.5 truncate text-lg font-bold text-foreground">{value}</p></div>
            </CardContent>
          </Card>
        ))}
      </div>

      <PatientProfileTabs patient={patient} appointments={appointments} payments={payments} />
    </section>
  );
}
