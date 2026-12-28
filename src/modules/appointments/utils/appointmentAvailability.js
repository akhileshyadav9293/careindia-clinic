import { format, isBefore, startOfDay } from 'date-fns';
import { getEndTime, isActiveAppointment, overlaps, timeToMinutes } from './appointmentHelpers';

export function doctorAvailableOnDate(doctor, date) {
  if (!doctor || doctor.status !== 'Active') return false;
  const day = format(new Date(`${date}T00:00:00`), 'EEEE');
  return Boolean(doctor.availability?.[day]?.available);
}

export function isPastAppointmentDate(date) {
  const parsed = new Date(`${date}T00:00:00`);
  return isBefore(parsed, startOfDay(new Date()));
}

export function findSlotConflict(appointments, candidate, excludeId = null) {
  const endTime = getEndTime(candidate.startTime, candidate.duration);
  return appointments.find((appointment) =>
    appointment.id !== excludeId &&
    isActiveAppointment(appointment) &&
    appointment.doctorId === candidate.doctorId &&
    appointment.date === candidate.date &&
    overlaps(candidate.startTime, endTime, appointment.startTime, appointment.endTime),
  ) || null;
}

export function findPatientConflict(appointments, candidate, excludeId = null) {
  const endTime = getEndTime(candidate.startTime, candidate.duration);
  return appointments.find((appointment) =>
    appointment.id !== excludeId &&
    isActiveAppointment(appointment) &&
    appointment.patientId === candidate.patientId &&
    appointment.date === candidate.date &&
    overlaps(candidate.startTime, endTime, appointment.startTime, appointment.endTime),
  ) || null;
}

export function generateAvailableSlots(doctor, date, appointments, options = {}) {
  if (!doctorAvailableOnDate(doctor, date)) return [];
  const day = doctor.availability[format(new Date(`${date}T00:00:00`), 'EEEE')];
  const duration = Number(options.duration || doctor.consultationDuration);
  const slots = [];
  const start = timeToMinutes(day.startTime);
  const end = timeToMinutes(day.endTime);
  const breakStart = day.breakStart ? timeToMinutes(day.breakStart) : null;
  for (let cursor = start; cursor + duration <= end; cursor += duration) {
    const slotStart = `${String(Math.floor(cursor / 60)).padStart(2, '0')}:${String(cursor % 60).padStart(2, '0')}`;
    const slotEnd = getEndTime(slotStart, duration);
    const overlapsBreak = breakStart !== null && overlaps(slotStart, slotEnd, day.breakStart, day.breakEnd);
    const conflict = findSlotConflict(appointments, {
      doctorId: doctor.id,
      date,
      startTime: slotStart,
      duration,
    }, options.excludeId);
    if (!overlapsBreak && !conflict && cursor >= start && cursor + duration <= end) {
      slots.push({ startTime: slotStart, endTime: slotEnd, duration });
    }
  }
  return slots;
}
