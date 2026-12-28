import { DEMO_CREDENTIALS, DEMO_OPERATOR_CREDENTIALS } from '@/constants/app';

const demoUser = Object.freeze({
  name: 'CareIndia Admin',
  email: DEMO_CREDENTIALS.email,
  roleLabel: 'Clinic Administrator',
  roleCode: 'admin',
  initials: 'CA',
});

const demoOperator = Object.freeze({
  name: 'CareIndia Operator',
  email: DEMO_OPERATOR_CREDENTIALS.email,
  roleLabel: 'Clinic Operator',
  roleCode: 'operator',
  initials: 'CO',
});

function withRole(user) {
  return { ...user, role: user.roleCode, roleLabel: user.roleLabel };
}

export async function authenticateDemoUser({ email, password }) {
  await new Promise((resolve) => window.setTimeout(resolve, 450));

  const normalizedEmail = email.trim().toLowerCase();
  const isAdmin =
    normalizedEmail === DEMO_CREDENTIALS.email &&
    password === DEMO_CREDENTIALS.password;
  const isOperator =
    normalizedEmail === DEMO_OPERATOR_CREDENTIALS.email &&
    password === DEMO_OPERATOR_CREDENTIALS.password;
  const user = isAdmin ? demoUser : isOperator ? demoOperator : null;

  return user
    ? { success: true, user: withRole(user) }
    : {
        success: false,
        message: 'Invalid email or password. Please use the demo credentials.',
      };
}
