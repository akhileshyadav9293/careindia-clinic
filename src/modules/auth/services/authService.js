import { DEMO_CREDENTIALS, DEMO_OPERATOR_CREDENTIALS, STORAGE_KEYS } from '@/constants/app';
import { storageService } from '@/services/storageService';

const DEFAULT_PROFILES = Object.freeze({
  admin: {
    name: 'CareIndia Admin',
    email: DEMO_CREDENTIALS.email,
    phone: '+91 98220 00001',
    roleLabel: 'Clinic Administrator',
    roleCode: 'admin',
    department: 'Administration & Operations',
    shift: 'Full Day · 9:00 AM – 7:00 PM',
    bio: 'Oversees clinic operations, doctor schedules, billing, and patient care quality.',
    initials: 'CA',
  },
  operator: {
    name: 'CareIndia Operator',
    email: DEMO_OPERATOR_CREDENTIALS.email,
    phone: '+91 98220 00002',
    roleLabel: 'Clinic Operator',
    roleCode: 'operator',
    department: 'Front Desk & Billing',
    shift: 'Morning Shift · 8:30 AM – 5:30 PM',
    bio: 'Manages patient registration, appointment desk, QR payment collection, and patient notices.',
    initials: 'CO',
  },
});

export function computeInitials(name, fallback = 'CI') {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return fallback;
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function withRole(user) {
  return {
    ...user,
    role: user.roleCode,
    roleLabel: user.roleLabel,
    initials: computeInitials(user.name, user.initials),
  };
}

export function getProfiles() {
  const stored = storageService.getItem(STORAGE_KEYS.profiles, {});
  return {
    admin: withRole({ ...DEFAULT_PROFILES.admin, ...(stored?.admin || {}), roleCode: 'admin' }),
    operator: withRole({ ...DEFAULT_PROFILES.operator, ...(stored?.operator || {}), roleCode: 'operator' }),
  };
}

export function updateProfile(roleCode, updates) {
  if (!['admin', 'operator'].includes(roleCode)) {
    throw new Error('Invalid profile role.');
  }
  const cleanName = String(updates.name || '').trim();
  const cleanEmail = String(updates.email || '').trim().toLowerCase();
  if (!cleanName) throw new Error('Full name is required.');
  if (!cleanEmail || !cleanEmail.includes('@')) throw new Error('Valid email address is required.');

  const current = getProfiles();
  const updatedProfile = withRole({
    ...current[roleCode],
    name: cleanName,
    email: cleanEmail,
    phone: String(updates.phone || '').trim(),
    roleLabel: String(updates.roleLabel || '').trim() || DEFAULT_PROFILES[roleCode].roleLabel,
    department: String(updates.department || '').trim(),
    shift: String(updates.shift || '').trim(),
    bio: String(updates.bio || '').trim(),
    roleCode,
  });

  const nextProfiles = {
    ...current,
    [roleCode]: updatedProfile,
  };
  if (!storageService.setItem(STORAGE_KEYS.profiles, nextProfiles)) {
    throw new Error('Profile could not be saved. Please check browser storage.');
  }
  return updatedProfile;
}

export function resetProfile(roleCode) {
  if (!['admin', 'operator'].includes(roleCode)) {
    throw new Error('Invalid profile role.');
  }
  const current = getProfiles();
  const restored = withRole({ ...DEFAULT_PROFILES[roleCode] });
  const nextProfiles = { ...current, [roleCode]: restored };
  storageService.setItem(STORAGE_KEYS.profiles, nextProfiles);
  return restored;
}

export async function authenticateDemoUser({ email, password }) {
  await new Promise((resolve) => window.setTimeout(resolve, 450));

  const normalizedEmail = email.trim().toLowerCase();
  const profiles = getProfiles();

  const isAdmin =
    (normalizedEmail === DEMO_CREDENTIALS.email || normalizedEmail === profiles.admin.email) &&
    password === DEMO_CREDENTIALS.password;
  const isOperator =
    (normalizedEmail === DEMO_OPERATOR_CREDENTIALS.email || normalizedEmail === profiles.operator.email) &&
    password === DEMO_OPERATOR_CREDENTIALS.password;

  const user = isAdmin ? profiles.admin : isOperator ? profiles.operator : null;

  return user
    ? { success: true, user: withRole(user) }
    : {
        success: false,
        message: 'Invalid email or password. Please use the demo credentials.',
      };
}
