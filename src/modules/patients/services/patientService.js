import { STORAGE_KEYS } from '@/constants/app';
import { patientSeedData } from '@/modules/patients/data/patientData';
import { storageService } from '@/services/storageService';

const patientStorageKey = STORAGE_KEYS.patients || 'careindia.patients';
const defaultSnapshot = {
  patients: patientSeedData,
  nextSequence: 1001 + patientSeedData.length,
};

function clone(value) {
  return structuredClone(value);
}

function loadSnapshot() {
  const stored = storageService.getItem(patientStorageKey);
  if (!stored || !Array.isArray(stored.patients)) return clone(defaultSnapshot);
  return {
    patients: stored.patients,
    nextSequence: Math.max(
      Number(stored.nextSequence) || 1001,
      ...stored.patients.map((patient) => Number(patient.patientId?.split('-').at(-1)) + 1 || 1001),
      defaultSnapshot.nextSequence,
    ),
  };
}

function saveSnapshot(snapshot) {
  const saved = storageService.setItem(patientStorageKey, snapshot);
  if (!saved) throw new Error('Patient data could not be saved. Please check browser storage access.');
  return clone(snapshot);
}

function getPatients() {
  return clone(loadSnapshot().patients);
}

function getPatientById(id) {
  return getPatients().find(
    (patient) => patient.id === String(id) || patient.patientId === String(id),
  ) || null;
}

function addPatient(patient) {
  const snapshot = loadSnapshot();
  let sequence = snapshot.nextSequence;

  if (snapshot.patients.some((item) => item.mobile.replace(/\s/g, '') === patient.mobile.replace(/\s/g, ''))) {
    throw new Error('A patient with this mobile number already exists.');
  }
  while (snapshot.patients.some((item) => item.patientId === `CI-PT-${sequence}`)) sequence += 1;

  const record = {
    ...patient,
    id: String(sequence),
    patientId: `CI-PT-${sequence}`,
    registrationDate: patient.registrationDate || new Date().toISOString(),
    status: patient.status || 'Active',
  };
  return {
    patient: record,
    snapshot: saveSnapshot({
      patients: [record, ...snapshot.patients],
      nextSequence: sequence + 1,
    }),
  };
}

function updatePatient(id, updates) {
  const snapshot = loadSnapshot();
  const index = snapshot.patients.findIndex(
    (patient) => patient.id === String(id) || patient.patientId === String(id),
  );
  if (index === -1) throw new Error('Patient record could not be found.');

  const duplicateMobile = snapshot.patients.some(
    (patient, patientIndex) =>
      patientIndex !== index &&
      patient.mobile.replace(/\s/g, '') === updates.mobile.replace(/\s/g, ''),
  );
  if (duplicateMobile) throw new Error('A patient with this mobile number already exists.');

  const record = { ...snapshot.patients[index], ...updates };
  snapshot.patients[index] = record;
  saveSnapshot(snapshot);
  return record;
}

function deletePatient(id) {
  const snapshot = loadSnapshot();
  const patient = snapshot.patients.find(
    (item) => item.id === String(id) || item.patientId === String(id),
  );
  if (!patient) throw new Error('Patient record could not be found.');

  snapshot.patients = snapshot.patients.filter((item) => item.id !== patient.id);
  saveSnapshot(snapshot);
  return patient;
}

function searchPatients(patients, query) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return patients;
  return patients.filter((patient) =>
    [patient.fullName, patient.patientId, patient.mobile]
      .some((value) => value.toLowerCase().includes(normalized)),
  );
}

function filterPatients(patients, filters = {}) {
  return searchPatients(patients, filters.query || '').filter((patient) => {
    const matchesGender = !filters.gender || patient.gender === filters.gender;
    const matchesBlood = !filters.bloodGroup || patient.bloodGroup === filters.bloodGroup;
    const matchesStatus = !filters.status || patient.status === filters.status;
    const matchesDate =
      !filters.registrationDate ||
      patient.registrationDate.slice(0, 10) >= filters.registrationDate;
    return matchesGender && matchesBlood && matchesStatus && matchesDate;
  });
}

export const patientService = {
  getSnapshot: loadSnapshot,
  getPatients,
  getPatientById,
  addPatient,
  updatePatient,
  deletePatient,
  searchPatients,
  filterPatients,
};
