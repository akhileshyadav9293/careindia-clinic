import {
  Bell,
  CalendarDays,
  ChartNoAxesCombined,
  ClipboardPlus,
  CreditCard,
  LayoutDashboard,
  Settings,
  Stethoscope,
  Users,
} from 'lucide-react';

export const navigationItems = [
  { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { label: 'Patients', path: '/patients', icon: Users },
  { label: 'Doctors', path: '/doctors', icon: Stethoscope },
  { label: 'Appointments', path: '/appointments', icon: CalendarDays },
  { label: 'Consultations', path: '/consultations', icon: ClipboardPlus },
  { label: 'Billing', path: '/billing', icon: CreditCard },
  { label: 'Reports', path: '/reports', icon: ChartNoAxesCombined },
  { label: 'Notifications', path: '/notifications', icon: Bell },
  { label: 'Settings', path: '/settings', icon: Settings },
];
