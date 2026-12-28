import { STORAGE_KEYS } from '@/constants/app';
import { appointmentService } from '@/modules/appointments/services/appointmentService';
import { createConsultationSeedData } from '@/modules/consultations/data/consultationData';
import { appendTimeline, isConsultationCompleteEnough } from '@/modules/consultations/utils/consultationHelpers';
import { doctorService } from '@/modules/doctors/services/doctorService';
import { patientService } from '@/modules/patients/services/patientService';
import { storageService } from '@/services/storageService';

const storageKey = STORAGE_KEYS.consultations || 'careindia.consultations';
const clone = (value) => structuredClone(value);

function defaultSnapshot() {
  return {
    consultations: createConsultationSeedData(
      appointmentService.getSnapshot().appointments,
      patientService.getPatients(),
      doctorService.getSnapshot().doctors,
    ),
    nextSequence: 1019,
  };
}

function loadSnapshot() {
  const stored = storageService.getItem(storageKey);
  if (!stored || !Array.isArray(stored.consultations)) return defaultSnapshot();
  return {
    consultations: stored.consultations,
    nextSequence: Math.max(
      Number(stored.nextSequence) || 1001,
      ...stored.consultations.map((item) => Number(item.consultationId?.split('-').at(-1)) + 1 || 1001),
      1019,
    ),
  };
}

function save(snapshot) {
  if (!storageService.setItem(storageKey, snapshot)) throw new Error('Consultation data could not be saved.');
  return clone(snapshot);
}

function getEligibleAppointments() {
  const consultations = loadSnapshot().consultations;
  return appointmentService.getSnapshot().appointments.filter(
    (appointment) =>
      ['Confirmed', 'Checked-in'].includes(appointment.status) &&
      !consultations.some((consultation) => consultation.appointmentId === appointment.id),
  );
}

function startConsultation(appointmentId, data = {}) {
  const snapshot = loadSnapshot();
  const appointment = appointmentService.getSnapshot().appointments.find(
    (item) => item.id === String(appointmentId) || item.appointmentId === String(appointmentId),
  );
  if (!appointment || !['Confirmed', 'Checked-in'].includes(appointment.status)) throw new Error('Select a confirmed or checked-in appointment.');
  if (snapshot.consultations.some((item) => item.appointmentId === appointment.id)) throw new Error('A consultation already exists for this appointment.');
  let sequence = snapshot.nextSequence;
  while (snapshot.consultations.some((item) => item.consultationId === `CI-CON-${sequence}`)) sequence += 1;
  const now = new Date().toISOString();
  const record = {
    ...data,
    id: String(sequence),
    consultationId: `CI-CON-${sequence}`,
    appointmentId: appointment.id,
    appointmentCode: appointment.appointmentId,
    patientId: appointment.patientId,
    patientCode: appointment.patientCode,
    patientName: appointment.patientName,
    doctorId: appointment.doctorId,
    doctorCode: appointment.doctorCode,
    doctorName: appointment.doctorName,
    specialization: appointment.specialization,
    date: new Date().toISOString().slice(0, 10),
    startTime: appointment.startTime,
    endTime: '',
    status: 'In Progress',
    createdAt: now,
    updatedAt: now,
    timeline: [{ id: `${Date.now()}-created`, type: 'created', description: 'Consultation started from appointment', timestamp: now }],
  };
  appointmentService.syncConsultationStatus(appointment.id, 'In Progress');
  return { consultation: record, snapshot: save({ consultations: [record, ...snapshot.consultations], nextSequence: sequence + 1 }) };
}

function updateConsultation(id, updates, options = {}) {
  const snapshot = loadSnapshot();
  const record = snapshot.consultations.find((item) => item.id === String(id) || item.consultationId === String(id));
  if (!record) throw new Error('Consultation could not be found.');
  if (record.status === 'Completed' && !options.adminOverride) throw new Error('Completed consultations are read-only.');
  Object.assign(record, updates, { updatedAt: new Date().toISOString() });
  record.timeline = appendTimeline(record, options.status || 'updated', options.description || 'Consultation updated');
  save(snapshot);
  return record;
}

function saveDraft(id, data) {
  return updateConsultation(id, { ...data, status: 'Draft' }, { status: 'draft', description: 'Consultation draft saved' });
}

function continueConsultation(id) {
  const updated = updateConsultation(id, { status: 'In Progress' }, { status: 'status', description: 'Consultation resumed' });
  appointmentService.syncConsultationStatus(updated.appointmentId, 'In Progress');
  return updated;
}

function completeConsultation(id, data, adminOverride = false) {
  if (!isConsultationCompleteEnough(data)) throw new Error('Add chief complaint, blood pressure, pulse, primary diagnosis, assessment and plan before completing.');
  const completed = updateConsultation(id, {
    ...data,
    status: 'Completed',
    endTime: new Date().toTimeString().slice(0, 5),
  }, {
    status: 'completed',
    description: adminOverride ? 'Completed consultation updated by authorized demo administrator' : 'Consultation completed and finalized',
    adminOverride,
  });
  appointmentService.syncConsultationStatus(completed.appointmentId, 'Completed');
  return completed;
}

export const consultationService = {
  getSnapshot: loadSnapshot,
  getEligibleAppointments,
  startConsultation,
  updateConsultation,
  saveDraft,
  continueConsultation,
  completeConsultation,
};
