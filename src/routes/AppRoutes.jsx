import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { ProtectedRoute } from './ProtectedRoute';
import LoginPage from '@/modules/auth/pages/LoginPage';
import DashboardPage from '@/modules/dashboard/pages/DashboardPage';
import PatientsPage from '@/modules/patients/pages/PatientsPage';
import AddPatientPage from '@/modules/patients/pages/AddPatientPage';
import EditPatientPage from '@/modules/patients/pages/EditPatientPage';
import PatientDetailsPage from '@/modules/patients/pages/PatientDetailsPage';
import DoctorsPage from '@/modules/doctors/pages/DoctorsPage';
import AddDoctorPage from '@/modules/doctors/pages/AddDoctorPage';
import EditDoctorPage from '@/modules/doctors/pages/EditDoctorPage';
import DoctorDetailsPage from '@/modules/doctors/pages/DoctorDetailsPage';
import DoctorSchedulePage from '@/modules/doctors/pages/DoctorSchedulePage';
import AppointmentsPage from '@/modules/appointments/pages/AppointmentsPage';
import AddAppointmentPage from '@/modules/appointments/pages/AddAppointmentPage';
import EditAppointmentPage from '@/modules/appointments/pages/EditAppointmentPage';
import AppointmentDetailsPage from '@/modules/appointments/pages/AppointmentDetailsPage';
import AppointmentCalendarPage from '@/modules/appointments/pages/AppointmentCalendarPage';
import ConsultationsPage from '@/modules/consultations/pages/ConsultationsPage';
import StartConsultationPage from '@/modules/consultations/pages/StartConsultationPage';
import EditConsultationPage from '@/modules/consultations/pages/EditConsultationPage';
import ConsultationDetailsPage from '@/modules/consultations/pages/ConsultationDetailsPage';
import PatientConsultationHistoryPage from '@/modules/consultations/pages/PatientConsultationHistoryPage';
import BillingPage from '@/modules/billing/pages/BillingPage';
import ReportsPage from '@/modules/reports/pages/ReportsPage';
import NotificationsPage from '@/modules/notifications/pages/NotificationsPage';
import SettingsPage from '@/modules/settings/pages/SettingsPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/patients" element={<PatientsPage />} />
          <Route path="/patients/new" element={<AddPatientPage />} />
          <Route path="/patients/:id" element={<PatientDetailsPage />} />
          <Route path="/patients/:id/edit" element={<EditPatientPage />} />
          <Route path="/doctors" element={<DoctorsPage />} />
          <Route path="/doctors/new" element={<AddDoctorPage />} />
          <Route path="/doctors/:id" element={<DoctorDetailsPage />} />
          <Route path="/doctors/:id/edit" element={<EditDoctorPage />} />
          <Route path="/doctors/:id/schedule" element={<DoctorSchedulePage />} />
          <Route path="/appointments" element={<AppointmentsPage />} />
          <Route path="/appointments/new" element={<AddAppointmentPage />} />
          <Route path="/appointments/calendar" element={<AppointmentCalendarPage />} />
          <Route path="/appointments/:id" element={<AppointmentDetailsPage />} />
          <Route path="/appointments/:id/edit" element={<EditAppointmentPage />} />
          <Route path="/consultations" element={<ConsultationsPage />} />
          <Route path="/consultations/new" element={<StartConsultationPage />} />
          <Route path="/consultations/patient/:patientId" element={<PatientConsultationHistoryPage />} />
          <Route path="/consultations/:id" element={<ConsultationDetailsPage />} />
          <Route path="/consultations/:id/edit" element={<EditConsultationPage />} />
          <Route path="/billing" element={<BillingPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
