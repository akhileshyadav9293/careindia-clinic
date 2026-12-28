import { create } from 'zustand';
import { appointmentService } from '@/modules/appointments/services/appointmentService';
import { isActiveAppointment } from '@/modules/appointments/utils/appointmentHelpers';
import { useNotificationStore } from '@/store/notificationStore';

const initial = appointmentService.getSnapshot();

export const useAppointmentStore = create((set, get) => ({
  appointments: initial.appointments,
  nextSequence: initial.nextSequence,
  calendarFilters: { doctorId: '', specialization: '', status: '' },
  refreshAppointments: () => set({
    appointments: appointmentService.getSnapshot().appointments,
    nextSequence: appointmentService.getSnapshot().nextSequence,
  }),
  getAppointmentById: (id) => get().appointments.find(
    (item) => item.id === String(id) || item.appointmentId === String(id),
  ) || null,
  addAppointment: (data) => {
    const result = appointmentService.createAppointment(data);
    set({ appointments: result.snapshot.appointments, nextSequence: result.snapshot.nextSequence });
    useNotificationStore.getState().refreshNotifications();
    return result;
  },
  updateAppointment: (id, updates) => {
    const updated = appointmentService.updateAppointment(id, updates);
    set({ appointments: appointmentService.getSnapshot().appointments });
    return updated;
  },
  rescheduleAppointment: (id, updates) => {
    const updated = appointmentService.rescheduleAppointment(id, updates);
    set({ appointments: appointmentService.getSnapshot().appointments });
    return updated;
  },
  cancelAppointment: (id, cancellation) => {
    const updated = appointmentService.cancelAppointment(id, cancellation);
    set({ appointments: appointmentService.getSnapshot().appointments });
    return updated;
  },
  changeStatus: (id, status) => {
    const updated = appointmentService.changeStatus(id, status);
    set({ appointments: appointmentService.getSnapshot().appointments });
    if (status === 'Confirmed') {
      useNotificationStore.getState().refreshNotifications();
    }
    return updated;
  },
  setCalendarFilter: (key, value) => set((state) => ({
    calendarFilters: { ...state.calendarFilters, [key]: value },
  })),
}));

export const selectAppointmentStats = (state) => {
  const today = new Date().toISOString().slice(0, 10);
  return {
    total: state.appointments.length,
    today: state.appointments.filter((item) => item.date === today && item.status !== 'Cancelled').length,
    upcoming: state.appointments.filter((item) => item.date > today && isActiveAppointment(item)).length,
    completed: state.appointments.filter((item) => item.status === 'Completed').length,
    cancelled: state.appointments.filter((item) => item.status === 'Cancelled').length,
  };
};
