import { create } from 'zustand';
import { notificationService } from '@/modules/notifications/services/notificationService';

export const useNotificationStore = create((set) => ({
  notifications: notificationService.getNotifications(),
  refreshNotifications: () => set({ notifications: notificationService.getNotifications() }),
  markRead: (id) => {
    notificationService.markRead(id);
    set({ notifications: notificationService.getNotifications() });
  },
  broadcastToPatients: (message, patients) => {
    notificationService.broadcastToPatients(message, patients);
    set({ notifications: notificationService.getNotifications() });
  },
}));
