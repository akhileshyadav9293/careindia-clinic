import { create } from 'zustand';
import { consultationService } from '@/modules/consultations/services/consultationService';

const initial = consultationService.getSnapshot();

export const useConsultationStore = create((set, get) => ({
  consultations: initial.consultations,
  nextSequence: initial.nextSequence,
  getConsultationById: (id) => get().consultations.find(
    (item) => item.id === String(id) || item.consultationId === String(id),
  ) || null,
  startConsultation: (appointmentId, data) => {
    const result = consultationService.startConsultation(appointmentId, data);
    set({ consultations: result.snapshot.consultations, nextSequence: result.snapshot.nextSequence });
    return result.consultation;
  },
  updateConsultation: (id, updates, options) => {
    const updated = consultationService.updateConsultation(id, updates, options);
    set({ consultations: consultationService.getSnapshot().consultations });
    return updated;
  },
  saveDraft: (id, data) => {
    const updated = consultationService.saveDraft(id, data);
    set({ consultations: consultationService.getSnapshot().consultations });
    return updated;
  },
  continueConsultation: (id) => {
    const updated = consultationService.continueConsultation(id);
    set({ consultations: consultationService.getSnapshot().consultations });
    return updated;
  },
  completeConsultation: (id, data, adminOverride = false) => {
    const updated = consultationService.completeConsultation(id, data, adminOverride);
    set({ consultations: consultationService.getSnapshot().consultations });
    return updated;
  },
}));

export const selectConsultationStats = (state) => {
  const today = new Date().toISOString().slice(0, 10);
  return {
    total: state.consultations.length,
    today: state.consultations.filter((item) => item.date === today).length,
    inProgress: state.consultations.filter((item) => item.status === 'In Progress').length,
    completed: state.consultations.filter((item) => item.status === 'Completed').length,
    pending: state.consultations.filter((item) => ['Pending', 'Draft'].includes(item.status)).length,
  };
};
