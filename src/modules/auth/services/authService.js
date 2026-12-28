import { DEMO_CREDENTIALS } from '@/constants/app';

const demoUser = Object.freeze({
  name: 'CareIndia Admin',
  email: DEMO_CREDENTIALS.email,
  role: 'Clinic Administrator',
  initials: 'CA',
});

export async function authenticateDemoUser({ email, password }) {
  await new Promise((resolve) => window.setTimeout(resolve, 450));

  const isValid =
    email.trim().toLowerCase() === DEMO_CREDENTIALS.email &&
    password === DEMO_CREDENTIALS.password;

  return isValid
    ? { success: true, user: demoUser }
    : {
        success: false,
        message: 'Invalid email or password. Please use the demo credentials.',
      };
}
