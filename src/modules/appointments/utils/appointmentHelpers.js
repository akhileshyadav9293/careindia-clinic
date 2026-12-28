import { addMinutes, format, isToday, parseISO } from 'date-fns';

export const appointmentStatuses = ['Scheduled', 'Confirmed', 'Checked-in', 'In Consultation', 'Completed', 'Cancelled', 'No-show'];
export const appointmentTypes = ['New Consultation', 'Follow-up', 'Emergency'];
export const consultationModes = ['In-person', 'Video Consultation', 'Phone Consultation'];
export const paymentStatuses = ['Pending', 'Partially Paid', 'Paid'];
export const statusTransitions = {
  Scheduled: ['Confirmed', 'Cancelled', 'No-show'],
  Confirmed: ['Checked-in', 'Cancelled', 'No-show'],
  'Checked-in': ['In Consultation', 'Cancelled'],
  'In Consultation': ['Completed'],
  Completed: [],
  Cancelled: [],
  'No-show': [],
};
export const cancellationReasons = ['Patient Request', 'Doctor Unavailable', 'Scheduling Conflict', 'Emergency', 'Other'];

export function timeToMinutes(time) {
  if (!time) return 0;
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

export function minutesToTime(minutes) {
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

export function getEndTime(startTime, duration) {
  return minutesToTime(timeToMinutes(startTime) + Number(duration));
}

export function formatAppointmentTime(time) {
  if (!time) return '—';
  const [hours, minutes] = time.split(':').map(Number);
  return format(new Date(2026, 0, 1, hours, minutes), 'h:mm a');
}

export function overlaps(startA, endA, startB, endB) {
  return timeToMinutes(startA) < timeToMinutes(endB) && timeToMinutes(endA) > timeToMinutes(startB);
}

export function isActiveAppointment(appointment) {
  return !['Cancelled', 'Completed', 'No-show'].includes(appointment.status);
}

export function appointmentDateTime(appointment) {
  return parseISO(`${appointment.date}T${appointment.startTime}:00`);
}

export function appointmentStatusColor(status) {
  return {
    Scheduled: 'primary',
    Confirmed: 'primary',
    'Checked-in': 'warning',
    'In Consultation': 'primary',
    Completed: 'success',
    Cancelled: 'danger',
    'No-show': 'muted',
  }[status] || 'muted';
}

export function getAppointmentLabels(appointment, patients, doctors) {
  return {
    patient: patients.find((item) => item.id === appointment.patientId || item.patientId === appointment.patientId),
    doctor: doctors.find((item) => item.id === appointment.doctorId || item.doctorId === appointment.doctorId),
  };
}

export function summarizeDay(date) {
  const parsed = typeof date === 'string' ? parseISO(`${date}T00:00:00`) : date;
  return isToday(parsed) ? 'Today' : format(parsed, 'EEE, d MMM');
}

export function addActivity(appointment, type, description) {
  return [
    ...(appointment.activities || []),
    {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      type,
      description,
      timestamp: new Date().toISOString(),
    },
  ];
}

export function addDurationToDate(date, startTime, duration) {
  return addMinutes(parseISO(`${date}T${startTime}:00`), duration);
}
