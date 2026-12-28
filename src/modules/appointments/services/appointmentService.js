import { STORAGE_KEYS } from '@/constants/app';
import { createAppointmentSeedData } from '@/modules/appointments/data/appointmentData';
import { findPatientConflict, findSlotConflict, isPastAppointmentDate, doctorAvailableOnDate } from '@/modules/appointments/utils/appointmentAvailability';
import { addActivity, getEndTime, statusTransitions } from '@/modules/appointments/utils/appointmentHelpers';
import { patientService } from '@/modules/patients/services/patientService';
import { doctorService } from '@/modules/doctors/services/doctorService';
import { notificationService } from '@/modules/notifications/services/notificationService';
import { storageService } from '@/services/storageService';

const storageKey = STORAGE_KEYS.appointments || 'careindia.appointments';
const activeDoctorStore = () => doctorService.getSnapshot().doctors;
const activePatientStore = () => patientService.getPatients();
const clone = (value) => structuredClone(value);

function defaultSnapshot() {
  return {
    appointments: createAppointmentSeedData(activePatientStore(), activeDoctorStore()),
    nextSequence: 1031,
  };
}

function loadSnapshot() {
  const stored = storageService.getItem(storageKey);
  if (!stored || !Array.isArray(stored.appointments)) return defaultSnapshot();
  return {
    appointments: stored.appointments,
    nextSequence: Math.max(
      Number(stored.nextSequence) || 1001,
      ...stored.appointments.map((item) => Number(item.appointmentId?.split('-').at(-1)) + 1 || 1001),
      1031,
    ),
  };
}

function save(snapshot) {
  if (!storageService.setItem(storageKey, snapshot)) throw new Error('Appointment data could not be saved.');
  return clone(snapshot);
}

function validateBooking(snapshot, candidate, excludeId = null) {
  const doctor = activeDoctorStore().find((item) => item.id === candidate.doctorId || item.doctorId === candidate.doctorId);
  if (!doctor || doctor.status !== 'Active') throw new Error('Select an active doctor.');
  if (isPastAppointmentDate(candidate.date) && !excludeId) throw new Error('Appointment date cannot be in the past.');
  if (!doctorAvailableOnDate(doctor, candidate.date)) throw new Error('The doctor is unavailable on this date.');
  const conflict = findSlotConflict(snapshot.appointments, candidate, excludeId);
  if (conflict) throw new Error(`This slot conflicts with ${conflict.appointmentId}.`);
  return doctor;
}

function createAppointment(input) {
  const snapshot = loadSnapshot();
  const doctor = validateBooking(snapshot, input);
  const patientConflict = findPatientConflict(snapshot.appointments, input);
  let sequence = snapshot.nextSequence;
  while (snapshot.appointments.some((item) => item.appointmentId === `CI-APT-${sequence}`)) sequence += 1;
  const patient = activePatientStore().find((item) => item.id === input.patientId || item.patientId === input.patientId);
  if (!patient) throw new Error('Selected patient could not be found.');
  const record = {
    ...input,
    id: String(sequence),
    appointmentId: `CI-APT-${sequence}`,
    patientId: patient.id,
    patientCode: patient.patientId,
    patientName: patient.fullName,
    patientPhone: patient.mobile,
    doctorId: doctor.id,
    doctorCode: doctor.doctorId,
    doctorName: doctor.fullName,
    specialization: doctor.specialization,
    endTime: getEndTime(input.startTime, input.duration || doctor.consultationDuration),
    duration: Number(input.duration || doctor.consultationDuration),
    status: 'Scheduled',
    paymentStatus: 'Pending',
    createdAt: new Date().toISOString(),
    cancellation: null,
    activities: [
      { id: `${Date.now()}-created`, type: 'created', description: patientConflict ? 'Appointment created; patient has an overlapping appointment with another doctor' : 'Appointment created', timestamp: new Date().toISOString() },
      { id: `${Date.now()}-sms`, type: 'sms', description: `Booking confirmation SMS sent to ${patient.fullName} (${patient.mobile})`, timestamp: new Date().toISOString() },
    ],
  };
  const savedSnapshot = save({ appointments: [record, ...snapshot.appointments], nextSequence: sequence + 1 });
  const smsNotification = notificationService.recordAppointmentSms({
    appointment: record,
    patient,
    eventType: 'booked',
  });
  return { appointment: record, snapshot: savedSnapshot, patientConflict, smsNotification };
}

function updateAppointment(id, updates) {
  const snapshot = loadSnapshot();
  const index = snapshot.appointments.findIndex((item) => item.id === String(id) || item.appointmentId === String(id));
  if (index === -1) throw new Error('Appointment could not be found.');
  validateBooking(snapshot, { ...snapshot.appointments[index], ...updates }, snapshot.appointments[index].id);
  const doctor = validateBooking(snapshot, { ...snapshot.appointments[index], ...updates }, snapshot.appointments[index].id);
  snapshot.appointments[index] = {
    ...snapshot.appointments[index],
    ...updates,
    doctorName: doctor.fullName,
    doctorCode: doctor.doctorId,
    specialization: doctor.specialization,
    endTime: getEndTime(updates.startTime || snapshot.appointments[index].startTime, updates.duration || snapshot.appointments[index].duration),
    activities: addActivity(snapshot.appointments[index], 'updated', 'Appointment details updated'),
  };
  save(snapshot);
  return snapshot.appointments[index];
}

function rescheduleAppointment(id, updates) {
  const appointment = loadSnapshot().appointments.find((item) => item.id === String(id));
  if (!appointment) throw new Error('Appointment could not be found.');
  if (['Completed', 'Cancelled'].includes(appointment.status)) throw new Error('Completed or cancelled appointments cannot be rescheduled.');
  const snapshot = loadSnapshot();
  const doctor = validateBooking(snapshot, { ...appointment, ...updates }, appointment.id);
  const consultationFee = updates.doctorId && updates.doctorId !== appointment.doctorId
    ? appointment.type === 'Follow-up' ? doctor.followUpFee : appointment.type === 'Emergency' ? doctor.emergencyFee : doctor.consultationFee
    : appointment.consultationFee;
  const original = `${appointment.date} ${appointment.startTime}`;
  const updated = snapshot.appointments.find((item) => item.id === appointment.id);
  Object.assign(updated, updates, {
    doctorId: doctor.id,
    doctorCode: doctor.doctorId,
    doctorName: doctor.fullName,
    specialization: doctor.specialization,
    consultationFee,
    finalAmount: Math.max(consultationFee - Number(appointment.discount || 0), 0),
    duration: Number(updates.duration || doctor.consultationDuration),
    endTime: getEndTime(updates.startTime, updates.duration || doctor.consultationDuration),
  });
  updated.activities = addActivity(updated, 'rescheduled', `Rescheduled from ${original}. ${updates.rescheduleReason || ''}`.trim());
  save(snapshot);
  return updated;
}

function changeStatus(id, status) {
  const snapshot = loadSnapshot();
  const appointment = snapshot.appointments.find((item) => item.id === String(id));
  if (!appointment) throw new Error('Appointment could not be found.');
  if (!statusTransitions[appointment.status]?.includes(status)) throw new Error(`Cannot change ${appointment.status} to ${status}.`);
  appointment.status = status;
  appointment.activities = addActivity(appointment, 'status', `Status changed to ${status}`);
  if (status === 'Confirmed') {
    const patient = activePatientStore().find((item) => item.id === appointment.patientId || item.patientId === appointment.patientCode);
    notificationService.recordAppointmentSms({
      appointment,
      patient,
      eventType: 'confirmed',
    });
    appointment.activities = addActivity(
      appointment,
      'sms',
      `Confirmation SMS sent to ${appointment.patientName} (${appointment.patientPhone})`,
    );
  }
  save(snapshot);
  return appointment;
}

function cancelAppointment(id, cancellation) {
  const snapshot = loadSnapshot();
  const appointment = snapshot.appointments.find((item) => item.id === String(id));
  if (!appointment) throw new Error('Appointment could not be found.');
  if (['Completed', 'Cancelled'].includes(appointment.status)) throw new Error('This appointment cannot be cancelled.');
  appointment.status = 'Cancelled';
  appointment.cancellation = { ...cancellation, cancelledAt: new Date().toISOString() };
  appointment.activities = addActivity(appointment, 'cancelled', `Cancelled: ${cancellation.reason}${cancellation.notes ? ` — ${cancellation.notes}` : ''}`);
  save(snapshot);
  return appointment;
}

function syncConsultationStatus(id, consultationStatus) {
  const snapshot = loadSnapshot();
  const appointment = snapshot.appointments.find((item) => item.id === String(id) || item.appointmentId === String(id));
  if (!appointment) throw new Error('Linked appointment could not be found.');
  if (consultationStatus === 'In Progress' && !['In Consultation', 'Completed'].includes(appointment.status)) {
    appointment.status = 'In Consultation';
    appointment.activities = addActivity(appointment, 'consultation', 'Consultation started');
  } else if (consultationStatus === 'Completed' && appointment.status !== 'Completed') {
    appointment.status = 'Completed';
    appointment.activities = addActivity(appointment, 'status', 'Consultation completed');
  }
  save(snapshot);
  return appointment;
}

function syncPaymentStatus(id, invoiceStatus, invoiceCode = '') {
  if (!id) return null;
  const snapshot = loadSnapshot();
  const appointment = snapshot.appointments.find((item) => item.id === String(id) || item.appointmentId === String(id));
  if (!appointment) return null;
  const nextPaymentStatus =
    invoiceStatus === 'Paid' ? 'Paid' : invoiceStatus === 'Partially Paid' ? 'Partial' : 'Pending';
  if (appointment.paymentStatus === nextPaymentStatus) return appointment;
  appointment.paymentStatus = nextPaymentStatus;
  appointment.activities = addActivity(
    appointment,
    'payment',
    `Payment updated to ${nextPaymentStatus}${invoiceCode ? ` (${invoiceCode})` : ''}`,
  );
  save(snapshot);
  return appointment;
}

export const appointmentService = {
  getSnapshot: loadSnapshot,
  createAppointment,
  updateAppointment,
  rescheduleAppointment,
  changeStatus,
  cancelAppointment,
  syncConsultationStatus,
  syncPaymentStatus,
  getAvailableStatuses: (status) => statusTransitions[status] || [],
};
