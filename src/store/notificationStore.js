import { create } from 'zustand';
import { notificationService } from '@/modules/notifications/services/notificationService';

const initialSnapshot = notificationService.getSnapshot();

export const useNotificationStore = create((set) => ({
  notifications: initialSnapshot.notifications,
  broadcasts: initialSnapshot.broadcasts,
  refreshNotifications: () => {
    const snapshot = notificationService.getSnapshot();
    set({
      notifications: snapshot.notifications,
      broadcasts: snapshot.broadcasts,
    });
  },
  sendBroadcast: (payload) => {
    const record = notificationService.sendPatientBroadcast(payload);
    const snapshot = notificationService.getSnapshot();
    set({
      notifications: snapshot.notifications,
      broadcasts: snapshot.broadcasts,
    });
    return record;
  },
  markAsRead: (id) => {
    notificationService.markAsRead(id);
    set({ notifications: notificationService.getNotifications() });
  },
  markAllAsRead: () => {
    notificationService.markAllAsRead();
    set({ notifications: notificationService.getNotifications() });
  },
  deleteNotification: (id) => {
    notificationService.deleteNotification(id);
    set({ notifications: notificationService.getNotifications() });
  },
}));

export const selectUnreadNotificationCount = (state) =>
  state.notifications.filter((item) => !item.read).length;
