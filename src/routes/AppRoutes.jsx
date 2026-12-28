import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { ProtectedRoute } from './ProtectedRoute';
import { PermissionRoute } from './PermissionRoute';
import { AdminRoute } from './AdminRoute';
import LoginPage from '@/modules/auth/pages/LoginPage';
import AccessDeniedPage from '@/modules/auth/pages/AccessDeniedPage';
import ProfilePage from '@/modules/auth/pages/ProfilePage';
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
import BillingDashboardPage from '@/modules/billing/pages/BillingDashboardPage';
import InvoicesPage from '@/modules/billing/pages/InvoicesPage';
import CreateInvoicePage from '@/modules/billing/pages/CreateInvoicePage';
import EditInvoicePage from '@/modules/billing/pages/EditInvoicePage';
import InvoiceDetailsPage from '@/modules/billing/pages/InvoiceDetailsPage';
import PaymentsPage from '@/modules/billing/pages/PaymentsPage';
import PaymentDetailsPage from '@/modules/billing/pages/PaymentDetailsPage';
import OutstandingDuesPage from '@/modules/billing/pages/OutstandingDuesPage';
import ReceiptDetailsPage from '@/modules/billing/pages/ReceiptDetailsPage';
import ReportsPage from '@/modules/reports/pages/ReportsPage';
import NotificationsPage from '@/modules/notifications/pages/NotificationsPage';
import PermissionsPage from '@/modules/settings/pages/PermissionsPage';
import SettingsPage from '@/modules/settings/pages/SettingsPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route element={<PermissionRoute permission="dashboard.view" />}><Route path="/dashboard" element={<DashboardPage />} /></Route>
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/access-denied" element={<AccessDeniedPage />} />
          <Route element={<PermissionRoute permission="patients.view" />}><Route path="/patients" element={<PatientsPage />} /></Route>
          <Route element={<PermissionRoute permission="patients.create" />}><Route path="/patients/new" element={<AddPatientPage />} /></Route>
          <Route element={<PermissionRoute permission="patients.view" />}><Route path="/patients/:id" element={<PatientDetailsPage />} /></Route>
          <Route element={<PermissionRoute permission="patients.edit" />}><Route path="/patients/:id/edit" element={<EditPatientPage />} /></Route>
          <Route element={<PermissionRoute permission="doctors.view" />}>
            <Route path="/doctors" element={<DoctorsPage />} />
            <Route path="/doctors/:id" element={<DoctorDetailsPage />} />
            <Route path="/doctors/:id/schedule" element={<DoctorSchedulePage />} />
          </Route>
          <Route element={<AdminRoute />}>
            <Route path="/doctors/new" element={<AddDoctorPage />} />
            <Route path="/doctors/:id/edit" element={<EditDoctorPage />} />
          </Route>
          <Route element={<PermissionRoute permission="appointments.view" />}>
            <Route path="/appointments" element={<AppointmentsPage />} />
            <Route path="/appointments/calendar" element={<AppointmentCalendarPage />} />
            <Route path="/appointments/:id" element={<AppointmentDetailsPage />} />
          </Route>
          <Route element={<PermissionRoute permission="appointments.create" />}><Route path="/appointments/new" element={<AddAppointmentPage />} /></Route>
          <Route element={<PermissionRoute permission="appointments.edit" />}><Route path="/appointments/:id/edit" element={<EditAppointmentPage />} /></Route>
          <Route element={<PermissionRoute permission="consultations.view" />}>
            <Route path="/consultations" element={<ConsultationsPage />} />
            <Route path="/consultations/patient/:patientId" element={<PatientConsultationHistoryPage />} />
            <Route path="/consultations/:id" element={<ConsultationDetailsPage />} />
          </Route>
          <Route element={<AdminRoute />}>
            <Route path="/consultations/new" element={<StartConsultationPage />} />
            <Route path="/consultations/:id/edit" element={<EditConsultationPage />} />
          </Route>
          <Route element={<PermissionRoute permission="billing.view" />}>
            <Route path="/billing" element={<BillingDashboardPage />} />
            <Route path="/billing/invoices" element={<InvoicesPage />} />
            <Route path="/billing/invoices/:id" element={<InvoiceDetailsPage />} />
            <Route path="/billing/payments" element={<PaymentsPage />} />
            <Route path="/billing/payments/:id" element={<PaymentDetailsPage />} />
            <Route path="/billing/outstanding" element={<OutstandingDuesPage />} />
            <Route path="/billing/receipts/:id" element={<ReceiptDetailsPage />} />
          </Route>
          <Route element={<AdminRoute />}>
            <Route path="/billing/invoices/new" element={<CreateInvoicePage />} />
            <Route path="/billing/invoices/:id/edit" element={<EditInvoicePage />} />
          </Route>
          <Route element={<PermissionRoute permission="reports.view" />}><Route path="/reports" element={<ReportsPage />} /></Route>
          <Route element={<PermissionRoute permission="notifications.view" />}><Route path="/notifications" element={<NotificationsPage />} /></Route>
          <Route element={<AdminRoute />}>
            <Route path="/permissions" element={<PermissionsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
