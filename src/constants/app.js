export const APP_NAME = import.meta.env.VITE_APP_NAME || 'CareIndia Clinic';
export const APP_TAGLINE = 'Your Health, Our Priority';

export const DEMO_CREDENTIALS = Object.freeze({
  email: 'admin@careindia.com',
  password: 'admin123',
});

export const STORAGE_KEYS = Object.freeze({
  auth: 'careindia.auth.session',
  sidebar: 'careindia.sidebar.collapsed',
  theme: 'careindia.theme',
  patients: 'careindia.patients',
  doctors: 'careindia.doctors',
  appointments: 'careindia.appointments',
  consultations: 'careindia.consultations',
});
