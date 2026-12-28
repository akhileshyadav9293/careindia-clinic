import { create } from 'zustand';
import { format } from 'date-fns';
import { doctorService } from '@/modules/doctors/services/doctorService';

const initial = doctorService.getSnapshot();

export const useDoctorStore = create((set, get) => ({
  doctors: initial.doctors,
  specializations: initial.specializations,
  nextSequence: initial.nextSequence,
  selectedDoctorId: null,
  isSaving: false,
  getDoctorById: (id) => get().doctors.find(
    (doctor) => doctor.id === String(id) || doctor.doctorId === String(id),
  ) || null,
  setSelectedDoctor: (id) => set({ selectedDoctorId: id }),
  addDoctor: (doctor) => {
    const result = doctorService.addDoctor(doctor);
    set({ doctors: result.snapshot.doctors, specializations: result.snapshot.specializations, nextSequence: result.snapshot.nextSequence });
    return result.doctor;
  },
  updateDoctor: (id, updates) => {
    const updated = doctorService.updateDoctor(id, updates);
    const snapshot = doctorService.getSnapshot();
    set({ doctors: snapshot.doctors, specializations: snapshot.specializations });
    return updated;
  },
  deleteDoctor: (id) => {
    const deleted = doctorService.deleteDoctor(id);
    set({ doctors: get().doctors.filter((doctor) => doctor.id !== deleted.id), selectedDoctorId: null });
    return deleted;
  },
  updateDoctorStatus: (id, status) => get().updateDoctor(id, { status }),
  updateAvailability: (id, availability) => get().updateDoctor(id, { availability }),
  addSpecialization: (name) => {
    const specialization = doctorService.addSpecialization(name);
    set({ specializations: doctorService.getSnapshot().specializations });
    return specialization;
  },
}));

export const selectDoctorStats = (state) => {
  const today = format(new Date(), 'EEEE');
  return {
    total: state.doctors.length,
    active: state.doctors.filter((doctor) => doctor.status === 'Active').length,
    inactive: state.doctors.filter((doctor) => doctor.status === 'Inactive').length,
    availableToday: state.doctors.filter(
      (doctor) => doctor.status === 'Active' && doctor.availability[today]?.available,
    ).length,
  };
};
