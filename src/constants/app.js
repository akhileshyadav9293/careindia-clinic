export const APP_NAME = import.meta.env.VITE_APP_NAME || 'CareIndia Clinic';
export const APP_TAGLINE = 'Your Health, Our Priority';

export const DEMO_CREDENTIALS = Object.freeze({
  email: 'admin@careindia.com',
  password: 'admin123',
});

export const DEMO_OPERATOR_CREDENTIALS = Object.freeze({
  email: 'operator@careindia.com',
  password: 'operator123',
});

export const STORAGE_KEYS = Object.freeze({
  auth: 'careindia.auth.session',
  sidebar: 'careindia.sidebar.collapsed',
  theme: 'careindia.theme',
  patients: 'careindia.patients',
  doctors: 'careindia.doctors',
  appointments: 'careindia.appointments',
  consultations: 'careindia.consultations',
  operatorPermissions: 'careindia.operator.permissions',
  invoices: 'careindia.invoices',
  payments: 'careindia.payments',
  receipts: 'careindia.receipts',
  notifications: 'careindia.notifications',
  profiles: 'careindia.profiles',
  staff: 'careindia.staff',
  roles: 'careindia.roles',
  rolePermissions: 'careindia.role.permissions',
  staffOverrides: 'careindia.staff.overrides',
  expenses: 'careindia.expenses',
  expenseCategories: 'careindia.expense.categories',
  expensePayments: 'careindia.expense.payments',
  salaries: 'careindia.salaries',
  activityLogs: 'careindia.activity.logs',
});
