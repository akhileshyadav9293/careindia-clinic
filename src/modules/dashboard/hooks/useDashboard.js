import { useEffect, useMemo, useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import {
  appointmentStatusCounts,
  appointments,
  appointmentTrends,
  dashboardStats,
  recentActivities,
  revenueTrends,
} from '@/modules/dashboard/data/dashboardData';
import { selectPatientStats, usePatientStore } from '@/modules/patients/store/patientStore';
import { selectDoctorStats, useDoctorStore } from '@/store/doctorStore';

export function useDashboard() {
  const [isLoading, setIsLoading] = useState(true);
  const [appointmentPeriod, setAppointmentPeriod] = useState('This Week');
  const [revenuePeriod, setRevenuePeriod] = useState('Daily');
  const patients = usePatientStore((state) => state.patients);
  const patientStats = usePatientStore(useShallow(selectPatientStats));
  const doctorStats = useDoctorStore(useShallow(selectDoctorStats));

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
        return stat;
      }),
      appointmentData: appointmentTrends[appointmentPeriod],
      revenueData: revenueTrends[revenuePeriod],
      statusData: appointmentStatusCounts,
      upcomingAppointments: appointments
        .filter((appointment) => appointment.status !== 'Cancelled')
        .slice(0, 5),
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
    [appointmentPeriod, doctorStats, patientStats, patients, revenuePeriod],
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
