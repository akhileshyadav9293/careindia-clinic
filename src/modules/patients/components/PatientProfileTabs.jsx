import { useMemo, useState } from 'react';
import { CalendarCheck2, CalendarClock, CalendarDays, CircleDollarSign, ClipboardList, Droplets, HeartPulse, History, Mail, MapPin, Pill, ShieldPlus, Stethoscope, UserRound } from 'lucide-react';
import { format } from 'date-fns';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Select } from '@/components/ui/Select';
import { cn } from '@/utils/cn';
import { calculateAge } from '@/modules/patients/utils/patientUtils';
import { AppointmentStatusBadge } from '@/modules/dashboard/components/AppointmentStatusBadge';
import { useConsultationStore } from '@/store/consultationStore';
import { Link } from 'react-router-dom';
import { ConsultationStatusBadge } from '@/modules/consultations/components/ConsultationStatusBadge';

const tabs = ['Overview', 'Medical History', 'Appointment History', 'Consultation History', 'Payment History'];
const rupee = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

function Detail({ label, value, className }) {
  return (
    <div className={className}>
      <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{label}</dt>
      <dd className={cn('mt-1 text-sm leading-6 text-foreground', !value && 'text-slate-400')}>
        {value || 'Not recorded'}
      </dd>
    </div>
  );
}

function InfoCard({ title, icon: Icon, children, className }) {
  return (
    <Card className={className}>
      <CardHeader className="pb-4">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-mint text-primary">
            <Icon className="h-4 w-4" />
          </span>
          <CardTitle className="text-base">{title}</CardTitle>
        </div>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function MedicalItem({ label, value, icon: Icon }) {
  return (
    <div className="border-b border-slate-100 pb-4 last:border-0 last:pb-0">
      <div className="flex items-center gap-2">
        <Icon className="h-4 w-4 text-primary" />
        <h4 className="text-sm font-semibold text-foreground">{label}</h4>
      </div>
      <p className="mt-1.5 pl-6 text-sm leading-6 text-muted-foreground">{value || 'No information recorded.'}</p>
    </div>
  );
}

function OverviewTab({ patient }) {
  return (
    <div className="grid gap-5 xl:grid-cols-3">
      <InfoCard title="Personal information" icon={UserRound}>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-5">
          <Detail label="Full name" value={patient.fullName} className="col-span-2" />
          <Detail label="Age" value={`${calculateAge(patient.dateOfBirth)} years`} />
          <Detail label="Gender" value={patient.gender} />
          <Detail label="Date of birth" value={format(new Date(`${patient.dateOfBirth}T00:00:00`), 'd MMM yyyy')} />
          <Detail label="Blood group" value={patient.bloodGroup} />
        </dl>
      </InfoCard>

      <InfoCard title="Contact information" icon={Mail}>
        <dl className="space-y-5">
          <Detail label="Primary mobile" value={patient.mobile} />
          <Detail label="Alternate mobile" value={patient.alternateMobile} />
          <Detail label="Email address" value={patient.email} />
        </dl>
      </InfoCard>

      <InfoCard title="Emergency contact" icon={ShieldPlus}>
        <dl className="space-y-5">
          <Detail label="Contact person" value={patient.emergencyContact.name} />
          <Detail label="Relationship" value={patient.emergencyContact.relationship} />
          <Detail label="Contact number" value={patient.emergencyContact.mobile} />
        </dl>
      </InfoCard>

      <InfoCard title="Residential address" icon={MapPin} className="xl:col-span-2">
        <dl className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
          <Detail label="Street address" value={patient.address} className="sm:col-span-2" />
          <Detail label="City / State" value={`${patient.city}, ${patient.state}`} />
          <Detail label="Pincode / Country" value={`${patient.pincode}, ${patient.country}`} />
        </dl>
      </InfoCard>

      <InfoCard title="Medical summary" icon={HeartPulse}>
        <dl className="space-y-4">
          <Detail label="Conditions" value={patient.medicalConditions} />
          <Detail label="Allergies" value={patient.allergies} />
          <Detail label="Current medication" value={patient.medications} />
        </dl>
      </InfoCard>

      <InfoCard title="Recent activity" icon={History} className="xl:col-span-3">
        <div className="relative grid gap-4 md:grid-cols-3 before:absolute before:left-4 before:top-6 before:hidden before:h-px before:w-[calc(100%-2rem)] before:bg-slate-200 md:before:block">
          {[
            { title: 'Patient registered', detail: patient.patientId, date: patient.registrationDate, icon: UserRound },
            { title: 'Profile reviewed', detail: 'Routine clinical record review', date: '2026-12-27T11:15:00', icon: ClipboardList },
            { title: 'Upcoming visit', detail: 'Demonstration appointment', date: '2026-12-30T09:45:00', icon: CalendarDays },
          ].map((item) => (
            <div key={item.title} className="relative flex gap-3 rounded-xl bg-slate-50 p-3 md:block md:bg-transparent md:p-2 md:text-center">
              <span className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-mint text-primary ring-4 ring-white md:mx-auto">
                <item.icon className="h-4 w-4" />
              </span>
              <div className="md:mt-3">
                <p className="text-sm font-semibold text-foreground">{item.title}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{item.detail}</p>
                <p className="mt-1 text-[11px] text-slate-400">{format(new Date(item.date), 'd MMM yyyy, h:mm a')}</p>
              </div>
            </div>
          ))}
        </div>
      </InfoCard>
    </div>
  );
}

function MedicalHistoryTab({ patient }) {
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.6fr)]">
      <Card>
        <CardHeader>
          <CardTitle>Clinical history</CardTitle>
          <CardDescription>Demonstration medical information recorded in this patient profile.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <MedicalItem label="Existing medical conditions" value={patient.medicalConditions} icon={HeartPulse} />
          <MedicalItem label="Known allergies" value={patient.allergies} icon={ShieldPlus} />
          <MedicalItem label="Current medications" value={patient.medications} icon={Pill} />
          <MedicalItem label="Past surgeries" value={patient.pastSurgeries} icon={History} />
          <MedicalItem label="Family medical history" value={patient.familyMedicalHistory} icon={UserRound} />
          <MedicalItem label="Medical notes" value={patient.medicalNotes} icon={ClipboardList} />
        </CardContent>
      </Card>

      <div className="space-y-5">
        <Card className="overflow-hidden">
          <div className="bg-primary p-6 text-white">
            <Droplets className="h-7 w-7" />
            <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-cyan-100">Blood group</p>
            <p className="mt-1 text-4xl font-bold">{patient.bloodGroup}</p>
          </div>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Record note</p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              This is fictional clinical information for frontend demonstration. Real medical records require secure clinical systems and appropriate consent.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function AppointmentHistoryTab({ appointments }) {
  const [status, setStatus] = useState('');
  const filtered = useMemo(
    () => status ? appointments.filter((item) => item.status === status) : appointments,
    [appointments, status],
  );

  return (
    <Card>
      <CardHeader className="gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle>Appointment history</CardTitle>
          <CardDescription>Fictional visit records shown for demonstration.</CardDescription>
        </div>
        <Select className="w-full sm:w-44" value={status} onChange={(event) => setStatus(event.target.value)} aria-label="Filter appointment history">
          <option value="">All statuses</option>
          <option>Confirmed</option>
          <option>Completed</option>
          <option>Cancelled</option>
        </Select>
      </CardHeader>
      <CardContent className="p-0">
        {filtered.length ? (
          <div className="divide-y divide-slate-100">
            {filtered.map((appointment) => (
              <div key={appointment.id} className="grid gap-3 px-5 py-4 sm:grid-cols-[1fr_1.2fr_1fr_auto] sm:items-center">
                <div>
                  <p className="text-sm font-semibold text-foreground">{format(new Date(`${appointment.date}T00:00:00`), 'd MMM yyyy')}</p>
                  <p className="mt-0.5 text-xs text-slate-400">{appointment.time} · {appointment.id}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{appointment.doctor}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{appointment.type}</p>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500 sm:justify-center">
                  <Stethoscope className="h-3.5 w-3.5 text-primary" /> Consultation
                </div>
                <div className="sm:text-right"><AppointmentStatusBadge status={appointment.status} /></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex min-h-56 flex-col items-center justify-center text-center">
            <CalendarClock className="h-9 w-9 text-primary/40" />
            <p className="mt-3 text-sm font-semibold text-foreground">No matching appointments</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function PaymentHistoryTab({ payments }) {
  const totals = payments.reduce((result, payment) => ({
    total: result.total + payment.total,
    paid: result.paid + payment.paid,
    pending: result.pending + payment.pending,
  }), { total: 0, paid: 0, pending: 0 });

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          ['Total billed', totals.total, 'text-foreground'],
          ['Total paid', totals.paid, 'text-primary'],
          ['Pending amount', totals.pending, 'text-warning'],
        ].map(([label, value, tone]) => (
          <Card key={label}><CardContent className="p-5"><p className="text-xs font-medium text-muted-foreground">{label}</p><p className={`mt-1 text-xl font-bold ${tone}`}>{rupee.format(value)}</p></CardContent></Card>
        ))}
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Payment history</CardTitle>
          <CardDescription>Fictional billing records, not real financial transactions.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {payments.length ? (
            <div className="divide-y divide-slate-100">
              {payments.map((payment) => (
                <div key={payment.id} className="grid gap-3 px-5 py-4 lg:grid-cols-[1.2fr_0.8fr_0.7fr_0.7fr_0.7fr_auto] lg:items-center">
                  <div><p className="text-sm font-semibold text-foreground">{payment.description}</p><p className="mt-0.5 text-xs text-slate-400">{payment.id} · {format(new Date(`${payment.date}T00:00:00`), 'd MMM yyyy')}</p></div>
                  {[payment.total, payment.paid, payment.pending].map((value, index) => (
                    <div key={`${payment.id}-${index}`}><p className="text-[10px] font-semibold uppercase text-slate-400">{['Total', 'Paid', 'Pending'][index]}</p><p className="mt-0.5 text-sm font-semibold text-foreground">{rupee.format(value)}</p></div>
                  ))}
                  <div className="lg:text-right">
                    <span className={cn(
                      'whitespace-nowrap inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold',
                      payment.status === 'Paid' ? 'bg-mint text-primary' : payment.status === 'Pending' || payment.status === 'Partially Paid' || payment.status === 'Overdue' ? 'bg-amber-50 text-amber-700' : 'bg-teal-50 text-primary',
                    )}>{payment.status}</span>
                    {payment.rawId && (
                      <Link to={`/billing/invoices/${payment.rawId}`} className="mt-1 block text-[11px] font-semibold text-primary hover:underline">
                        Open invoice
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex min-h-56 flex-col items-center justify-center text-center"><CircleDollarSign className="h-9 w-9 text-primary/40" /><p className="mt-3 font-semibold">No payment history</p></div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function ConsultationHistoryTab({ patient }) {
  const allConsultations = useConsultationStore((state) => state.consultations);
  const consultations = useMemo(() => allConsultations.filter((item) => item.patientId === patient.id), [allConsultations, patient.id]);
  return (
    <Card>
      <CardHeader className="gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div><CardTitle>Consultation history</CardTitle><CardDescription>Fictional clinical records linked to this patient.</CardDescription></div>
        <Link to={`/consultations/patient/${patient.id}`} className="text-xs font-semibold text-primary">View full history</Link>
      </CardHeader>
      <CardContent className="p-0">
        {consultations.length ? <div className="divide-y divide-border">{consultations.map((item) => (
          <Link key={item.id} to={`/consultations/${item.id}`} className="grid gap-3 px-5 py-4 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-center">
            <div><p className="text-sm font-semibold text-primary">{item.consultationId}</p><p className="text-xs text-muted-foreground">{format(new Date(`${item.date}T00:00:00`), 'd MMM yyyy')}</p></div>
            <p className="text-sm">{item.doctorName}</p>
            <p className="text-sm text-muted-foreground">{item.primaryDiagnosis || 'Draft record'}</p>
            <ConsultationStatusBadge status={item.status} />
          </Link>
        ))}</div> : <div className="flex min-h-48 items-center justify-center text-sm text-muted-foreground">No consultations recorded.</div>}
      </CardContent>
    </Card>
  );
}

export function PatientProfileTabs({ patient, appointments, payments }) {
  const [activeTab, setActiveTab] = useState(tabs[0]);

  return (
    <div className="min-w-0">
      <div className="mb-5 flex overflow-x-auto border-b border-slate-200" role="tablist" aria-label="Patient profile sections">
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={activeTab === tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              'relative shrink-0 px-4 py-3 text-sm font-semibold transition-colors sm:px-6',
              activeTab === tab ? 'text-primary' : 'text-slate-500 hover:text-primary',
            )}
          >
            {tab}
            {activeTab === tab && <span className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-primary" />}
          </button>
        ))}
      </div>

      {activeTab === 'Overview' && <OverviewTab patient={patient} />}
      {activeTab === 'Medical History' && <MedicalHistoryTab patient={patient} />}
      {activeTab === 'Appointment History' && <AppointmentHistoryTab appointments={appointments} />}
      {activeTab === 'Consultation History' && <ConsultationHistoryTab patient={patient} />}
      {activeTab === 'Payment History' && <PaymentHistoryTab payments={payments} />}
    </div>
  );
}
