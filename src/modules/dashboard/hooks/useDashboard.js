import { useEffect, useMemo, useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import {
  appointmentTrends,
  dashboardStats,
  recentActivities,
} from '@/modules/dashboard/data/dashboardData';
import { selectPatientStats, usePatientStore } from '@/modules/patients/store/patientStore';
import { selectDoctorStats, useDoctorStore } from '@/store/doctorStore';
import { selectAppointmentStats, useAppointmentStore } from '@/store/appointmentStore';
import { appointmentStatuses } from '@/modules/appointments/utils/appointmentHelpers';
import { selectBillingStats, useBillingStore } from '@/store/billingStore';
import { format, startOfWeek, subDays, subMonths, subWeeks } from 'date-fns';

export function useDashboard() {
  const [isLoading, setIsLoading] = useState(true);
  const [appointmentPeriod, setAppointmentPeriod] = useState('This Week');
  const [revenuePeriod, setRevenuePeriod] = useState('Daily');
  const patients = usePatientStore((state) => state.patients);
  const patientStats = usePatientStore(useShallow(selectPatientStats));
  const doctorStats = useDoctorStore(useShallow(selectDoctorStats));
  const appointments = useAppointmentStore((state) => state.appointments);
  const appointmentStats = useAppointmentStore(useShallow(selectAppointmentStats));
  const payments = useBillingStore((state) => state.payments);
  const invoices = useBillingStore((state) => state.invoices);
  const billingStats = useMemo(
    () => selectBillingStats({ invoices, payments }),
    [invoices, payments],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => setIsLoading(false), 420);
    return () => window.clearTimeout(timer);
  }, []);

  const dashboard = useMemo(
    () => ({
      stats: dashboardStats.map((stat) => {
        if (stat.id === 'patients') return (
          {
            ...stat,
            value: patientStats.total,
            comparison: patientStats.newThisMonth,
            comparisonSuffix: 'new',
            comparisonLabel: `${patientStats.active} active patients this month`,
          }
        );
        if (stat.id === 'doctors') return (
          {
            ...stat,
            value: doctorStats.total,
            comparison: doctorStats.active,
            comparisonSuffix: 'active',
            comparisonLabel: `${doctorStats.availableToday} available today`,
          }
        );
        if (stat.id === 'appointments') return (
          {
            ...stat,
            value: appointmentStats.today,
            comparison: appointmentStats.upcoming,
            comparisonSuffix: 'upcoming',
            comparisonLabel: `${appointmentStats.completed} completed appointments`,
          }
        );
        if (stat.id === 'collection') return (
          {
            ...stat,
            value: billingStats.todayCollection,
            comparison: billingStats.outstanding,
            comparisonSuffix: 'due',
            comparisonLabel: `${billingStats.totalInvoices} invoice records`,
          }
        );
        return stat;
      }),
      appointmentData: appointmentTrends[appointmentPeriod],
      revenueData: buildRevenueData(revenuePeriod, payments),
      statusData: appointmentStatuses.map((status, index) => ({
        name: status === 'Checked-in' ? 'Checked-in' : status,
        value: appointments.filter((item) => item.status === status).length,
        color: [
          'hsl(var(--primary))',
          'hsl(var(--primary) / 0.72)',
          'hsl(var(--warning))',
          'hsl(188 65% 52%)',
          'hsl(var(--success))',
          'hsl(var(--danger))',
          'hsl(var(--muted-foreground))',
        ][index],
      })),
      upcomingAppointments: [...appointments]
        .filter((appointment) => appointment.date >= new Date().toISOString().slice(0, 10) && !['Cancelled', 'Completed', 'No-show'].includes(appointment.status))
        .sort((a, b) => `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`))
        .slice(0, 5)
        .map((appointment) => ({
          ...appointment,
          time: appointment.startTime,
          patientId: appointment.patientCode,
          specialty: appointment.specialization,
          doctor: appointment.doctorName,
        })),
      recentPatients: [...patients]
        .sort((a, b) => new Date(b.registrationDate) - new Date(a.registrationDate))
        .slice(0, 5)
        .map((patient) => ({
          id: patient.id,
          patientId: patient.patientId,
          name: patient.fullName,
          age: calculatePatientAge(patient.dateOfBirth),
          gender: patient.gender,
          phone: patient.mobile,
          registeredAt: patient.registrationDate,
        })),
      activities: recentActivities,
    }),
    [appointmentPeriod, appointmentStats, appointments, billingStats, doctorStats, patientStats, patients, payments, revenuePeriod],
  );

  return {
    ...dashboard,
    isLoading,
    appointmentPeriod,
    revenuePeriod,
    setAppointmentPeriod,
    setRevenuePeriod,
  };
}

function buildRevenueData(period, payments) {
  const successful = payments.filter((payment) => payment.status === 'Successful');
  const sumFrom = (from, to) => successful
    .filter((payment) => {
      const date = new Date(payment.paymentDate);
      return date >= from && date < to;
    })
    .reduce((sum, payment) => sum + payment.amount, 0);

  if (period === 'Weekly') return Array.from({ length: 4 }, (_, index) => {
    const start = startOfWeek(subWeeks(new Date(), 3 - index), { weekStartsOn: 1 });
    const end = subWeeks(start, -1);
    return { label: `W${index + 1}`, revenue: sumFrom(start, end), collection: sumFrom(start, end) };
  });
  if (period === 'Monthly') return Array.from({ length: 6 }, (_, index) => {
    const start = new Date();
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
    start.setMonth(start.getMonth() - (5 - index));
    const end = subMonths(start, -1);
    return { label: format(start, 'MMM'), revenue: sumFrom(start, end), collection: sumFrom(start, end) };
  });
  return Array.from({ length: 7 }, (_, index) => {
    const start = subDays(new Date(), 6 - index);
    start.setHours(0, 0, 0, 0);
    const end = subDays(start, -1);
    return { label: format(start, 'EEE'), revenue: sumFrom(start, end), collection: sumFrom(start, end) };
  });
}

function calculatePatientAge(dateOfBirth) {
  if (!dateOfBirth) return 0;
  const date = new Date(`${dateOfBirth}T00:00:00`);
  const today = new Date();
  let age = today.getFullYear() - date.getFullYear();
  if (
    today.getMonth() < date.getMonth() ||
    (today.getMonth() === date.getMonth() && today.getDate() < date.getDate())
  ) age -= 1;
  return age;
}
