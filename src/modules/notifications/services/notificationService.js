import { STORAGE_KEYS } from '@/constants/app';
import { storageService } from '@/services/storageService';

const storageKey = STORAGE_KEYS.notifications || 'careindia.notifications';
const clone = (value) => structuredClone(value);

function load() {
  return storageService.getItem(storageKey, { notifications: [] });
}

function save(snapshot) {
  if (!storageService.setItem(storageKey, snapshot)) throw new Error('Notification data could not be saved.');
  return clone(snapshot);
}

function createNotification(notification) {
  const snapshot = load();
  const record = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type: notification.type || 'info',
    title: notification.title,
    message: notification.message,
    audience: notification.audience || 'admin',
    patientId: notification.patientId || '',
    patientName: notification.patientName || '',
    referenceType: notification.referenceType || '',
    referenceId: notification.referenceId || '',
    read: false,
    createdAt: new Date().toISOString(),
  };
  snapshot.notifications.unshift(record);
  save(snapshot);
  return record;
}

function broadcastToPatients(message, patients, createdBy = 'CareIndia Admin') {
  const snapshot = load();
  const createdAt = new Date().toISOString();
  const notifications = patients.map((patient) => ({
    id: `broadcast-${patient.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type: 'broadcast',
    title: 'CareIndia Clinic update',
    message,
    audience: 'patient',
    patientId: patient.id,
    patientName: patient.fullName,
    referenceType: 'clinic-broadcast',
    referenceId: '',
    read: false,
    createdBy,
    createdAt,
  }));
  snapshot.notifications.unshift(...notifications);
  save(snapshot);
  return notifications;
}

function markRead(id) {
  const snapshot = load();
  const item = snapshot.notifications.find((notification) => notification.id === id);
  if (item) item.read = true;
  save(snapshot);
  return item;
}

function recordPaymentSuccess(payment, invoice) {
  createNotification({
    type: 'payment',
    title: 'Payment received',
    message: `${payment.patientName} paid ${payment.amount.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })} for ${invoice.invoiceId}.`,
    audience: 'admin',
    referenceType: 'payment',
    referenceId: payment.id,
  });
  createNotification({
    type: 'payment',
    title: 'Payment successful',
    message: `Your payment for ${invoice.invoiceId} was recorded successfully. Receipt ${payment.receiptId} is now available.`,
    audience: 'patient',
    patientId: payment.patientId,
    patientName: payment.patientName,
    referenceType: 'receipt',
    referenceId: payment.receiptId,
  });
}

export const notificationService = {
  getNotifications: () => load().notifications,
  createNotification,
  broadcastToPatients,
  markRead,
  recordPaymentSuccess,
};
