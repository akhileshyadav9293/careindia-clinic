import { create } from 'zustand';
import { patientService } from '@/modules/patients/services/patientService';

const initialSnapshot = patientService.getSnapshot();

export const usePatientStore = create((set, get) => ({
  patients: initialSnapshot.patients,
  nextSequence: initialSnapshot.nextSequence,
  isSaving: false,
  addPatient: async (patient) => {
    set({ isSaving: true });
    try {
      const result = patientService.addPatient(patient);
      set({ patients: result.snapshot.patients, nextSequence: result.snapshot.nextSequence });
      return result.patient;
    } finally {
      set({ isSaving: false });
    }
  },
  updatePatient: async (id, updates) => {
    set({ isSaving: true });
    try {
      const updated = patientService.updatePatient(id, updates);
      set({ patients: get().patients.map((patient) => patient.id === updated.id ? updated : patient) });
      return updated;
    } finally {
      set({ isSaving: false });
    }
  },
  deletePatient: async (id) => {
    set({ isSaving: true });
    try {
      const deleted = patientService.deletePatient(id);
      set({ patients: get().patients.filter((patient) => patient.id !== deleted.id) });
      return deleted;
    } finally {
      set({ isSaving: false });
    }
  },
  getPatientById: (id) => get().patients.find(
    (patient) => patient.id === String(id) || patient.patientId === String(id),
  ) || null,
}));

export const selectPatientStats = (state) => {
  const now = new Date();
  return {
    total: state.patients.length,
    active: state.patients.filter((patient) => patient.status === 'Active').length,
    newThisMonth: state.patients.filter((patient) => {
      const registered = new Date(patient.registrationDate);
      return registered.getMonth() === now.getMonth() && registered.getFullYear() === now.getFullYear();
    }).length,
    inactive: state.patients.filter((patient) => patient.status === 'Inactive').length,
  };
};
