export const PERMISSION_ACTIONS = [
  { key: 'view', label: 'View' },
  { key: 'create', label: 'Create' },
  { key: 'edit', label: 'Edit' },
  { key: 'delete', label: 'Delete' },
  { key: 'export', label: 'Export' },
  { key: 'print', label: 'Print' },
  { key: 'approve', label: 'Approve' },
  { key: 'manage', label: 'Manage' },
];

export const PERMISSION_MODULES = [
  { key: 'dashboard', label: 'Dashboard', actions: ['view', 'export', 'manage'] },
  { key: 'patients', label: 'Patients', actions: ['view', 'create', 'edit', 'delete', 'export', 'print'] },
  { key: 'doctors', label: 'Doctors', actions: ['view', 'create', 'edit', 'delete', 'export', 'manage'] },
  { key: 'appointments', label: 'Appointments', actions: ['view', 'create', 'edit', 'delete', 'export', 'print', 'manage'] },
  { key: 'consultations', label: 'Consultations', actions: ['view', 'create', 'edit', 'delete', 'print', 'manage'] },
  { key: 'prescriptions', label: 'Prescriptions', actions: ['view', 'create', 'edit', 'delete', 'print'] },
  { key: 'billing', label: 'Billing', actions: ['view', 'create', 'edit', 'delete', 'export', 'print', 'manage'] },
  { key: 'invoices', label: 'Invoices', actions: ['view', 'create', 'edit', 'delete', 'export', 'print'] },
  { key: 'payments', label: 'Payments', actions: ['view', 'create', 'edit', 'delete', 'export', 'print'] },
  { key: 'outstanding', label: 'Outstanding Dues', actions: ['view', 'create', 'export', 'manage'] },
  { key: 'staff', label: 'Staff Management', actions: ['view', 'create', 'edit', 'delete', 'export', 'manage'] },
  { key: 'roles', label: 'Role Management', actions: ['view', 'create', 'edit', 'delete', 'manage'] },
  { key: 'expenses', label: 'Expense Management', actions: ['view', 'create', 'edit', 'delete', 'export', 'print', 'approve', 'manage'] },
  { key: 'salaries', label: 'Staff Salaries', actions: ['view', 'create', 'edit', 'delete', 'export', 'print', 'approve', 'manage'] },
  { key: 'reports', label: 'Reports & Analytics', actions: ['view', 'export', 'print', 'manage'] },
  { key: 'notifications', label: 'Notifications & Message Center', actions: ['view', 'create', 'delete', 'manage'] },
  { key: 'settings', label: 'Settings', actions: ['view', 'edit', 'manage'] },
];

export function buildAllPermissionKeys() {
  const keys = [];
  PERMISSION_MODULES.forEach((mod) => {
    mod.actions.forEach((action) => {
      keys.push(`${mod.key}.${action}`);
    });
  });
  return keys;
}

export const ALL_PERMISSION_KEYS = buildAllPermissionKeys();

export const DEFAULT_ROLE_PERMISSIONS = {
  super_admin: [...ALL_PERMISSION_KEYS],
  admin: [...ALL_PERMISSION_KEYS],
  operator: [
    'dashboard.view',
    'patients.view',
    'patients.create',
    'patients.edit',
    'appointments.view',
    'appointments.create',
    'appointments.edit',
    'billing.view',
    'invoices.view',
    'payments.view',
    'payments.create',
    'outstanding.view',
    'notifications.view',
    'notifications.create',
  ],
  receptionist: [
    'dashboard.view',
    'patients.view',
    'patients.create',
    'patients.edit',
    'patients.print',
    'appointments.view',
    'appointments.create',
    'appointments.edit',
    'appointments.print',
    'doctors.view',
    'notifications.view',
  ],
  accountant: [
    'dashboard.view',
    'billing.view',
    'billing.create',
    'billing.edit',
    'billing.export',
    'billing.print',
    'invoices.view',
    'invoices.create',
    'invoices.edit',
    'invoices.export',
    'invoices.print',
    'payments.view',
    'payments.create',
    'payments.export',
    'payments.print',
    'outstanding.view',
    'outstanding.export',
    'expenses.view',
    'expenses.create',
    'expenses.edit',
    'expenses.export',
    'expenses.print',
    'salaries.view',
    'salaries.create',
    'salaries.print',
    'reports.view',
    'reports.export',
    'reports.print',
  ],
  doctor: [
    'dashboard.view',
    'patients.view',
    'appointments.view',
    'consultations.view',
    'consultations.create',
    'consultations.edit',
    'consultations.print',
    'prescriptions.view',
    'prescriptions.create',
    'prescriptions.edit',
    'prescriptions.print',
    'notifications.view',
  ],
};
