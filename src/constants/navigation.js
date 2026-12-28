import {
  Bell,
  CalendarDays,
  ChartNoAxesCombined,
  ClipboardPlus,
  CreditCard,
  LayoutDashboard,
  Settings,
  ShieldCheck,
  Stethoscope,
  Users,
} from 'lucide-react';

export const navigationItems = [
  { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, permission: 'dashboard.view' },
  { label: 'Patients', path: '/patients', icon: Users, permission: 'patients.view' },
  { label: 'Doctors', path: '/doctors', icon: Stethoscope, permission: 'doctors.view' },
  { label: 'Appointments', path: '/appointments', icon: CalendarDays, permission: 'appointments.view' },
  { label: 'Consultations', path: '/consultations', icon: ClipboardPlus, permission: 'consultations.view' },
  { label: 'Billing', path: '/billing', icon: CreditCard, permission: 'billing.view' },
  { label: 'Reports', path: '/reports', icon: ChartNoAxesCombined, permission: 'reports.view' },
  { label: 'Message Center', path: '/notifications', icon: Bell, permission: 'notifications.view' },
  { label: 'Permissions', path: '/permissions', icon: ShieldCheck, adminOnly: true },
  { label: 'Settings', path: '/settings', icon: Settings, adminOnly: true },
];
