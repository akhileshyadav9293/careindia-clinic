import { useMemo, useState } from 'react';
import { jsPDF } from 'jspdf';
import {
  Activity,
  CalendarCheck2,
  Download,
  FileDown,
  IndianRupee,
  Printer,
  Stethoscope,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { rupeeWhole } from '@/modules/expenses/utils/expenseHelpers';
import { usePatientStore } from '@/modules/patients/store/patientStore';
import { usePermissions } from '@/modules/staff/hooks/usePermissions';
import { useAppointmentStore } from '@/store/appointmentStore';
import { useBillingStore } from '@/store/billingStore';
import { useConsultationStore } from '@/store/consultationStore';
import { useDoctorStore } from '@/store/doctorStore';
import { useExpenseStore } from '@/store/expenseStore';
import { useStaffStore } from '@/store/staffStore';
import { cn } from '@/utils/cn';

const PIE_COLORS = ['#0B5261', '#17A2B8', '#10B981', '#F59E0B', '#EF4444', '#6366F1'];

export default function ReportsPage() {
  const patients = usePatientStore((state) => state.patients);
  const doctors = useDoctorStore((state) => state.doctors);
  const appointments = useAppointmentStore((state) => state.appointments);
  const consultations = useConsultationStore((state) => state.consultations);
  const payments = useBillingStore((state) => state.payments);
  const expenses = useExpenseStore((state) => state.expenses);
  const expensePayments = useExpenseStore((state) => state.expensePayments);
  const staff = useStaffStore((state) => state.staff);

  const { canExport, canPrint, canView } = usePermissions();

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const filteredAppointments = useMemo(
    () =>
      appointments.filter(
        (item) => (!startDate || item.date >= startDate) && (!endDate || item.date <= endDate),
      ),
    [appointments, endDate, startDate],
  );

  const filteredRevenuePayments = useMemo(
    () =>
      payments.filter((p) => {
        if (p.status !== 'Successful') return false;
        const d = (p.paymentDate || '').slice(0, 10);
        return (!startDate || d >= startDate) && (!endDate || d <= endDate);
      }),
    [endDate, payments, startDate],
  );

  const filteredExpensePayments = useMemo(
    () =>
      expensePayments.filter((p) => {
        const d = (p.paymentDate || '').slice(0, 10);
        return (!startDate || d >= startDate) && (!endDate || d <= endDate);
      }),
    [endDate, expensePayments, startDate],
  );

  const metrics = useMemo(() => {
    const revenueReceived = filteredRevenuePayments.reduce((s, p) => s + Number(p.amount || 0), 0);
    const expensesPaid = filteredExpensePayments.reduce((s, p) => s + Number(p.amount || 0), 0);
    const completedApts = filteredAppointments.filter((a) => a.status === 'Completed').length;
    const completionRate = filteredAppointments.length
      ? Math.round((completedApts / filteredAppointments.length) * 100)
      : 0;

    return {
      totalPatients: patients.length,
      activeDoctors: doctors.filter((d) => d.status === 'Active').length,
      totalAppointments: filteredAppointments.length,
      completedApts,
      completionRate,
      totalConsultations: consultations.length,
      revenueReceived,
      expensesPaid,
      netCashFlow: revenueReceived - expensesPaid,
      activeStaff: staff.filter((s) => s.status === 'Active').length,
    };
  }, [
    consultations.length,
    doctors,
    filteredAppointments,
    filteredExpensePayments,
    filteredRevenuePayments,
    patients.length,
    staff,
  ]);

  const cashFlowByMonth = useMemo(() => {
    const map = {};
    filteredRevenuePayments.forEach((p) => {
      const m = (p.paymentDate || '').slice(0, 7);
      if (!m) return;
      map[m] = map[m] || { month: m, revenue: 0, expense: 0 };
      map[m].revenue += Number(p.amount || 0);
    });
    filteredExpensePayments.forEach((p) => {
      const m = (p.paymentDate || '').slice(0, 7);
      if (!m) return;
      map[m] = map[m] || { month: m, revenue: 0, expense: 0 };
      map[m].expense += Number(p.amount || 0);
    });
    return Object.values(map)
      .sort((a, b) => a.month.localeCompare(b.month))
      .slice(-6);
  }, [filteredExpensePayments, filteredRevenuePayments]);

  const departmentBreakdown = useMemo(() => {
    const map = {};
    filteredAppointments.forEach((a) => {
      const key = a.specialization || 'General';
      map[key] = (map[key] || 0) + 1;
    });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  }, [filteredAppointments]);

  const doctorSummary = useMemo(
    () =>
      doctors.slice(0, 8).map((doc) => {
        const docApts = filteredAppointments.filter((a) => a.doctorId === doc.id);
        const completed = docApts.filter((a) => a.status === 'Completed').length;
        const docConsults = consultations.filter((c) => c.doctorId === doc.id).length;
        return {
          id: doc.id,
          name: doc.fullName,
          specialization: doc.specialization,
          appointments: docApts.length,
          completed,
          consultations: docConsults,
          fee: doc.consultationFee,
        };
      }),
    [consultations, doctors, filteredAppointments],
  );

  const exportCsv = () => {
    const rows = [
      ['Metric', 'Value'],
      ['Total Patients', metrics.totalPatients],
      ['Active Doctors', metrics.activeDoctors],
      ['Appointments (Filtered)', metrics.totalAppointments],
      ['Completed Appointments', metrics.completedApts],
      ['Completion Rate (%)', metrics.completionRate],
      ['Total Consultations', metrics.totalConsultations],
      ['Revenue Received (INR)', metrics.revenueReceived],
      ['Expenses Paid (INR)', metrics.expensesPaid],
      ['Net Demo Cash Flow (INR)', metrics.netCashFlow],
      ['Active Staff', metrics.activeStaff],
    ];
    const csv = rows.map((r) => r.map((v) => `"${v}"`).join(',')).join('\n');
    const link = document.createElement('a');
    link.href = `data:text/csv;charset=utf-8,${encodeURIComponent(`\uFEFF${csv}`)}`;
    link.download = 'careindia-clinic-report.csv';
    document.body.append(link);
    link.click();
    link.remove();
    toast.success('Clinic summary exported to CSV');
  };

  const downloadPdf = () => {
    const doc = new jsPDF();
    doc.setTextColor(11, 82, 97);
    doc.setFontSize(18);
    doc.text('CareIndia Clinic — Operational & Financial Report', 16, 20);
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text(`Generated ${new Date().toLocaleDateString('en-IN')} · Frontend Demo Report`, 16, 26);

    const lines = [
      ['Total Patients', String(metrics.totalPatients)],
      ['Active Doctors', String(metrics.activeDoctors)],
      ['Active Staff', String(metrics.activeStaff)],
      ['Appointments', `${metrics.totalAppointments} (${metrics.completionRate}% completed)`],
      ['Consultations', String(metrics.totalConsultations)],
      ['Revenue Received', rupeeWhole.format(metrics.revenueReceived)],
      ['Paid Expenses', rupeeWhole.format(metrics.expensesPaid)],
      ['Net Demo Cash Flow', rupeeWhole.format(metrics.netCashFlow)],
    ];
    let y = 40;
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    lines.forEach(([label, val]) => {
      doc.text(label, 16, y);
      doc.text(val, 120, y);
      y += 8;
    });
    doc.save('careindia-clinic-report.pdf');
    toast.success('Clinic PDF report downloaded');
  };

  const kpiCards = [
    ['Total Patients', metrics.totalPatients, Users, 'bg-gradient-to-br from-[#0B5261] to-[#17A2B8] text-white shadow-lg shadow-cyan-900/20', 'from-cyan-500/15 to-transparent'],
    ['Completion Rate', `${metrics.completionRate}%`, CalendarCheck2, 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25', 'from-emerald-500/15 to-transparent'],
    ['Revenue Received', rupeeWhole.format(metrics.revenueReceived), IndianRupee, 'bg-gradient-to-br from-sky-500 to-cyan-500 text-white shadow-lg shadow-sky-500/25', 'from-sky-500/15 to-transparent'],
    ['Paid Expenses', rupeeWhole.format(metrics.expensesPaid), Wallet, 'bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/25', 'from-amber-500/15 to-transparent'],
    ['Net Demo Cash Flow', rupeeWhole.format(metrics.netCashFlow), TrendingUp, 'bg-gradient-to-br from-indigo-500 to-sky-500 text-white shadow-lg shadow-indigo-500/25', 'from-indigo-500/15 to-transparent'],
    ['Active Staff & Doctors', `${metrics.activeStaff} / ${metrics.activeDoctors}`, Stethoscope, 'bg-gradient-to-br from-teal-500 to-emerald-500 text-white shadow-lg shadow-teal-500/25', 'from-teal-500/15 to-transparent'],
  ];

  return (
    <section className="page-enter space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Reports & Analytics</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Consolidated clinic operations, doctor workload, revenue, and expense analytics.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 print:hidden">
          {canView('expenses') && (
            <Button asChild variant="outline">
              <Link to="/expenses/reports">Expense Reports</Link>
            </Button>
          )}
          {canPrint('reports') && (
            <Button variant="outline" onClick={() => window.print()}>
              <Printer className="h-4 w-4" />
              Print
            </Button>
          )}
          {canExport('reports') && (
            <>
              <Button variant="outline" onClick={exportCsv}>
                <Download className="h-4 w-4" />
                Export CSV
              </Button>
              <Button onClick={downloadPdf}>
                <FileDown className="h-4 w-4" />
                Download PDF
              </Button>
            </>
          )}
        </div>
      </div>

      <Card className="print:hidden">
        <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <Activity className="h-4 w-4 text-primary" />
            Filter Date Range
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full sm:w-44"
              aria-label="Report start date"
            />
            <Input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full sm:w-44"
              aria-label="Report end date"
            />
            {(startDate || endDate) && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setStartDate('');
                  setEndDate('');
                }}
              >
                Reset
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3 xl:grid-cols-6">
        {kpiCards.map(([label, val, Icon, squircle, aura]) => (
          <Card key={label} variant="interactive" className="group">
            <div
              className={cn(
                'pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-gradient-to-br opacity-75 blur-2xl transition-transform duration-500 group-hover:scale-125',
                aura,
              )}
              aria-hidden="true"
            />
            <CardContent className="relative p-4">
              <span
                className={cn(
                  'flex h-10 w-10 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3',
                  squircle,
                )}
              >
                <Icon className="h-5 w-5" />
              </span>
              <p className="mt-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/85">
                {label}
              </p>
              <p className="mt-1 truncate text-lg font-extrabold tracking-tight text-foreground tabular-nums">
                {val}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Revenue vs. Paid Expenses</CardTitle>
            <CardDescription>
              Actual recorded patient collections compared with actual recorded expense payouts
            </CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cashFlowByMonth}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis
                  tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                  tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                />
                <Tooltip formatter={(val) => rupeeWhole.format(val)} />
                <Legend />
                <Bar dataKey="revenue" name="Revenue Received" fill="#17A2B8" radius={[6, 6, 0, 0]} />
                <Bar dataKey="expense" name="Expenses Paid" fill="#F59E0B" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Appointments by Specialization</CardTitle>
            <CardDescription>Distribution of clinic visits across medical specialties</CardDescription>
          </CardHeader>
          <CardContent className="grid items-center gap-4 sm:grid-cols-[200px_1fr]">
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={departmentBreakdown}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={48}
                    outerRadius={78}
                    paddingAngle={3}
                  >
                    {departmentBreakdown.map((entry, idx) => (
                      <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2">
              {departmentBreakdown.map((item, idx) => (
                <div key={item.name} className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 truncate">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                    />
                    <span className="truncate font-medium">{item.name}</span>
                  </span>
                  <span className="font-bold text-primary">{item.value} visits</span>
                </div>
              ))}
              {!departmentBreakdown.length && (
                <p className="text-xs text-muted-foreground">No appointments in selected range.</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle className="text-base">Doctor Workload & Consultation Summary</CardTitle>
          <CardDescription>
            Appointments, completions, and consultation records by doctor (active date filter: {filteredAppointments.length} visits; {expenses.length} total expense records in clinic)
          </CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead className="border-y border-border bg-muted/50 text-[10px] uppercase text-slate-400">
              <tr>
                <th className="px-4 py-3">Doctor</th>
                <th className="px-4 py-3">Specialization</th>
                <th className="px-4 py-3">Appointments</th>
                <th className="px-4 py-3">Completed</th>
                <th className="px-4 py-3">Consultations</th>
                <th className="px-4 py-3 text-right">Consultation Fee</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {doctorSummary.map((doc) => (
                <tr key={doc.id} className="hover:bg-muted/40">
                  <td className="px-4 py-3.5 font-semibold text-foreground">{doc.name}</td>
                  <td className="px-4 py-3.5 text-muted-foreground">{doc.specialization}</td>
                  <td className="px-4 py-3.5 font-medium">{doc.appointments}</td>
                  <td className="px-4 py-3.5 text-emerald-700 font-semibold">{doc.completed}</td>
                  <td className="px-4 py-3.5">{doc.consultations}</td>
                  <td className="px-4 py-3.5 text-right font-semibold">{rupeeWhole.format(doc.fee)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </section>
  );
}
