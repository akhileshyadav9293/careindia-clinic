import { STORAGE_KEYS } from '@/constants/app';
import { doctorSeedData } from '@/modules/doctors/data/doctorData';
import { defaultSpecializations } from '@/modules/doctors/data/specializationData';
import { storageService } from '@/services/storageService';

const storageKey = STORAGE_KEYS.doctors || 'careindia.doctors';
const defaultSnapshot = {
  doctors: doctorSeedData,
  specializations: [...new Set([
    ...defaultSpecializations,
    ...doctorSeedData.map((doctor) => doctor.specialization),
  ])],
  nextSequence: 1013,
};

function clone(value) {
  return structuredClone(value);
}

function loadSnapshot() {
  const stored = storageService.getItem(storageKey);
  if (!stored || !Array.isArray(stored.doctors)) return clone(defaultSnapshot);
  return {
    doctors: stored.doctors,
    specializations: [...new Set([
      ...defaultSnapshot.specializations,
      ...(Array.isArray(stored.specializations) ? stored.specializations : []),
      ...stored.doctors.map((doctor) => doctor.specialization),
    ])],
    nextSequence: Math.max(
      Number(stored.nextSequence) || 1001,
      ...stored.doctors.map((doctor) => Number(doctor.doctorId?.split('-').at(-1)) + 1 || 1001),
      1013,
    ),
  };
}

function saveSnapshot(snapshot) {
  if (!storageService.setItem(storageKey, snapshot)) {
    throw new Error('Doctor data could not be saved. Please check browser storage access.');
  }
  return clone(snapshot);
}

function addDoctor(doctor) {
  const snapshot = loadSnapshot();
  const normalizedMobile = doctor.mobile.replace(/\s/g, '');
  if (snapshot.doctors.some((item) => item.mobile.replace(/\s/g, '') === normalizedMobile)) {
    throw new Error('A doctor with this mobile number already exists.');
  }
  let sequence = snapshot.nextSequence;
  while (snapshot.doctors.some((item) => item.doctorId === `CI-DR-${sequence}`)) sequence += 1;

  const record = {
    ...doctor,
    id: String(sequence),
    doctorId: `CI-DR-${sequence}`,
    joinedAt: doctor.joinedAt || new Date().toISOString(),
  };
  const specializationExists = snapshot.specializations.some(
    (item) => item.toLowerCase() === doctor.specialization.toLowerCase(),
  );
  return {
    doctor: record,
    snapshot: saveSnapshot({
      doctors: [record, ...snapshot.doctors],
      specializations: specializationExists
        ? snapshot.specializations
        : [...snapshot.specializations, doctor.specialization],
      nextSequence: sequence + 1,
    }),
  };
}

function updateDoctor(id, updates) {
  const snapshot = loadSnapshot();
  const index = snapshot.doctors.findIndex(
    (doctor) => doctor.id === String(id) || doctor.doctorId === String(id),
  );
  if (index === -1) throw new Error('Doctor record could not be found.');
  const duplicateMobile = snapshot.doctors.some(
    (doctor, doctorIndex) =>
      doctorIndex !== index &&
      doctor.mobile.replace(/\s/g, '') === updates.mobile.replace(/\s/g, ''),
  );
  if (duplicateMobile) throw new Error('A doctor with this mobile number already exists.');
  const updated = { ...snapshot.doctors[index], ...updates };
  snapshot.doctors[index] = updated;
  if (!snapshot.specializations.some((item) => item.toLowerCase() === updated.specialization.toLowerCase())) {
    snapshot.specializations.push(updated.specialization);
  }
  saveSnapshot(snapshot);
  return updated;
}

function deleteDoctor(id) {
  const snapshot = loadSnapshot();
  const doctor = snapshot.doctors.find(
    (item) => item.id === String(id) || item.doctorId === String(id),
  );
  if (!doctor) throw new Error('Doctor record could not be found.');
  snapshot.doctors = snapshot.doctors.filter((item) => item.id !== doctor.id);
  saveSnapshot(snapshot);
  return doctor;
}

function addSpecialization(name) {
  const snapshot = loadSnapshot();
  const normalized = name.trim();
  if (!normalized) throw new Error('Specialization name is required.');
  if (snapshot.specializations.some((item) => item.toLowerCase() === normalized.toLowerCase())) {
    return snapshot.specializations.find((item) => item.toLowerCase() === normalized.toLowerCase());
  }
  snapshot.specializations.push(normalized);
  saveSnapshot(snapshot);
  return normalized;
}

function searchDoctors(doctors, query) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return doctors;
  return doctors.filter((doctor) =>
    [doctor.fullName, doctor.doctorId, doctor.mobile]
      .some((value) => value.toLowerCase().includes(normalized)),
  );
}

function filterDoctors(doctors, filters = {}) {
  const availabilityDay = filters.availabilityDay || new Date().getDay();
  const weekDayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return searchDoctors(doctors, filters.query || '').filter((doctor) => {
    const matchesSpecialization = !filters.specialization || doctor.specialization === filters.specialization;
    const matchesStatus = !filters.status || doctor.status === filters.status;
    const matchesExperience =
      !filters.experience ||
      (filters.experience === '0-5' && doctor.experience <= 5) ||
      (filters.experience === '6-10' && doctor.experience >= 6 && doctor.experience <= 10) ||
      (filters.experience === '11-15' && doctor.experience >= 11 && doctor.experience <= 15) ||
      (filters.experience === '16+' && doctor.experience >= 16);
    const matchesAvailability =
      !filters.availability ||
      (filters.availability === 'Available Today' &&
        doctor.status === 'Active' &&
        doctor.availability[weekDayNames[availabilityDay]]?.available) ||
      (filters.availability === 'Unavailable Today' &&
        (!doctor.availability[weekDayNames[availabilityDay]]?.available || doctor.status !== 'Active'));
    return matchesSpecialization && matchesStatus && matchesExperience && matchesAvailability;
  });
}

export const doctorService = {
  getSnapshot: loadSnapshot,
  addDoctor,
  updateDoctor,
  deleteDoctor,
  addSpecialization,
  searchDoctors,
  filterDoctors,
};
