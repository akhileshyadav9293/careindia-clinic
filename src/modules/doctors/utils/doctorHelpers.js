import { format } from 'date-fns';

export const weekDays = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

export function createDefaultAvailability(overrides = {}) {
  return Object.fromEntries(weekDays.map((day, index) => [
    day,
    {
      available: index < 5 || index === 5,
      startTime: '09:00',
      endTime: '17:00',
      breakStart: '13:00',
      breakEnd: '14:00',
      ...overrides[day],
    },
  ]));
}

export function doctorInitials(fullName = '') {
  return fullName
    .replace(/^Dr\.?\s+/i, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

export function isDoctorAvailableOn(doctor, date = new Date()) {
  if (doctor.status !== 'Active') return false;
  const day = format(date, 'EEEE');
  return Boolean(doctor.availability?.[day]?.available);
}

export function formatDoctorTime(time) {
  if (!time) return '—';
  const [hours, minutes] = time.split(':').map(Number);
  return format(new Date(2026, 0, 1, hours, minutes), 'h:mm a');
}

export function formatDoctorAvailability(day) {
  if (!day?.available) return 'Unavailable';
  return `${formatDoctorTime(day.startTime)} – ${formatDoctorTime(day.endTime)}`;
}

export function getTodayLabel() {
  return format(new Date(), 'EEEE');
}
