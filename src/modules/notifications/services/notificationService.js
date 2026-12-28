import { format } from 'date-fns';
import { APP_NAME, DEMO_CREDENTIALS, STORAGE_KEYS } from '@/constants/app';
import { formatAppointmentTime } from '@/modules/appointments/utils/appointmentHelpers';
import { rupee } from '@/modules/billing/utils/billingHelpers';
import { storageService } from '@/services/storageService';

const storageKey = STORAGE_KEYS.notifications || 'careindia.notifications';
const clone = (value) => structuredClone(value);

function defaultSnapshot() {
  const now = new Date().toISOString();
  return {
    notifications: [
      {
        id: '1001',
        notificationId: 'CI-NTF-1001',
        category: 'system',
        recipientType: 'admin',
        recipientName: 'Clinic Administrator',
        recipientContact: DEMO_CREDENTIALS.email,
        channel: 'In-App',
        title: `${APP_NAME} Message Center Ready`,
        message:
          'Payment confirmations for Admin & Patients and common patient broadcast messages are enabled.',
        deliveryStatus: 'Delivered',
        read: false,
        createdAt: now,
      },
    ],
    broadcasts: [],
    nextSequence: 1002,
  };
}

function loadSnapshot() {
  const stored = storageService.getItem(storageKey);
  if (!stored || !Array.isArray(stored.notifications)) {
    const initial = defaultSnapshot();
    storageService.setItem(storageKey, initial);
    return initial;
  }
  return {
    notifications: stored.notifications,
    broadcasts: Array.isArray(stored.broadcasts) ? stored.broadcasts : [],
    nextSequence: Math.max(
      Number(stored.nextSequence) || 1002,
      ...stored.notifications.map((item) => Number(item.id) + 1 || 1002),
    ),
  };
}

function saveSnapshot(snapshot) {
  if (!storageService.setItem(storageKey, snapshot)) {
    throw new Error('Notification data could not be saved.');
  }
  return clone(snapshot);
}

function recordPaymentNotifications({ payment, invoice, receipt, patient }) {
  const snapshot = loadSnapshot();
  const timestamp = new Date().toISOString();
  const adminSeq = snapshot.nextSequence;
  const patientSeq = adminSeq + 1;
  const receiptLabel = receipt?.receiptId || payment.receiptId || payment.paymentId;
  const formattedAmount = rupee.format(payment.amount);
  const formattedOutstanding = rupee.format(invoice?.outstanding ?? payment.remainingBalance ?? 0);
  const patientContact = patient?.mobile || invoice?.patientPhone || 'Registered mobile';
  const patientEmail = patient?.email || '';

  const adminNotification = {
    id: String(adminSeq),
    notificationId: `CI-NTF-${adminSeq}`,
    category: 'payment',
    recipientType: 'admin',
    recipientName: 'Clinic Administrator',
    recipientContact: DEMO_CREDENTIALS.email,
    channel: 'Admin Alert',
    title: `Payment received · ${invoice.invoiceId}`,
    message: `${invoice.patientName} (${invoice.patientCode}) paid ${formattedAmount} via ${payment.method}. Receipt ${receiptLabel} generated. Remaining balance: ${formattedOutstanding}.`,
    invoiceId: invoice.id,
    invoiceCode: invoice.invoiceId,
    paymentId: payment.id,
    paymentCode: payment.paymentId,
    receiptCode: receiptLabel,
    patientId: invoice.patientId,
    patientCode: invoice.patientCode,
    deliveryStatus: 'Delivered',
    read: false,
    createdAt: timestamp,
  };

  const patientNotification = {
    id: String(patientSeq),
    notificationId: `CI-NTF-${patientSeq}`,
    category: 'payment',
    recipientType: 'patient',
    recipientName: invoice.patientName,
    recipientContact: patientContact,
    recipientEmail: patientEmail,
    channel: 'SMS / WhatsApp',
    title: `Payment confirmed · ${invoice.invoiceId}`,
    message: `Dear ${invoice.patientName}, your payment of ${formattedAmount} via ${payment.method} for invoice ${invoice.invoiceId} at ${APP_NAME} is confirmed (Receipt: ${receiptLabel}). Remaining due: ${formattedOutstanding}. Thank you!`,
    invoiceId: invoice.id,
    invoiceCode: invoice.invoiceId,
    paymentId: payment.id,
    paymentCode: payment.paymentId,
    receiptCode: receiptLabel,
    patientId: invoice.patientId,
    patientCode: invoice.patientCode,
    deliveryStatus: 'Sent',
    read: false,
    createdAt: timestamp,
  };

  snapshot.notifications.unshift(patientNotification, adminNotification);
  snapshot.nextSequence = patientSeq + 1;
  saveSnapshot(snapshot);
  return { adminNotification, patientNotification };
}

function recordAppointmentSms({ appointment, patient, eventType = 'booked' }) {
  const snapshot = loadSnapshot();
  const timestamp = new Date().toISOString();
  const smsSeq = snapshot.nextSequence;
  const formattedDate = appointment.date
    ? format(new Date(`${appointment.date}T00:00:00`), 'd MMM yyyy')
    : appointment.date;
  const formattedTime = appointment.startTime
    ? formatAppointmentTime(appointment.startTime)
    : appointment.startTime;
  const patientName = patient?.fullName || appointment.patientName;
  const patientMobile = patient?.mobile || appointment.patientPhone || 'Registered mobile';
  const isConfirmed = eventType === 'confirmed';

  const patientSms = {
    id: String(smsSeq),
    notificationId: `CI-NTF-${smsSeq}`,
    category: 'appointment',
    recipientType: 'patient',
    recipientName: patientName,
    recipientContact: patientMobile,
    recipientEmail: patient?.email || '',
    channel: 'Appointment SMS',
    title: isConfirmed
      ? `Appointment confirmed · ${appointment.appointmentId}`
      : `Appointment booking SMS · ${appointment.appointmentId}`,
    message: `Dear ${patientName}, your ${appointment.type || 'clinic'} appointment (${appointment.appointmentId}) with ${appointment.doctorName} on ${formattedDate} at ${formattedTime} is ${isConfirmed ? 'confirmed' : 'booked'} at ${APP_NAME}.`,
    appointmentId: appointment.id,
    appointmentCode: appointment.appointmentId,
    patientId: appointment.patientId,
    patientCode: appointment.patientCode,
    deliveryStatus: 'Sent',
    read: false,
    createdAt: timestamp,
  };

  snapshot.notifications.unshift(patientSms);
  snapshot.nextSequence = smsSeq + 1;
  saveSnapshot(snapshot);
  return patientSms;
}

function formatBroadcastText(template, { patient, doctorName, awayDaysLabel }) {
  return template
    .replaceAll('{patientName}', patient.fullName)
    .replaceAll('{doctorName}', doctorName || 'Our Doctor')
    .replaceAll('{dates}', awayDaysLabel || 'the upcoming 2 days (weekend)')
    .replaceAll('{clinicName}', APP_NAME);
}

function sendPatientBroadcast({
  title,
  messageTemplate,
  doctorId = '',
  doctorName = 'All Clinic Doctors',
  awayDaysLabel = 'Upcoming 2 days (Weekend)',
  channel = 'WhatsApp & SMS',
  audience = 'All Existing Patients',
  recipients = [],
  senderName = 'Clinic Admin',
  senderRole = 'admin',
}) {
  const cleanTitle = String(title || '').trim();
  const cleanTemplate = String(messageTemplate || '').trim();
  if (!cleanTitle) throw new Error('Broadcast subject/title is required.');
  if (!cleanTemplate) throw new Error('Broadcast message text is required.');
  if (!Array.isArray(recipients) || recipients.length === 0) {
    throw new Error('Select at least one existing patient to send this message.');
  }

  const snapshot = loadSnapshot();
  const timestamp = new Date().toISOString();
  let sequence = snapshot.nextSequence;
  const broadcastId = `CI-MSG-${sequence}`;
  sequence += 1;

  const deliveries = [];
  const patientMessages = [];

  recipients.forEach((patient) => {
    const rendered = formatBroadcastText(cleanTemplate, { patient, doctorName, awayDaysLabel });
    const itemId = String(sequence);
    sequence += 1;

    deliveries.push({
      id: itemId,
      patientId: patient.id,
      patientCode: patient.patientId,
      patientName: patient.fullName,
      mobile: patient.mobile,
      email: patient.email || '',
      channel,
      renderedMessage: rendered,
      status: 'Sent',
      sentAt: timestamp,
    });

    patientMessages.push({
      id: itemId,
      notificationId: `CI-NTF-${itemId}`,
      category: 'broadcast',
      broadcastId,
      recipientType: 'patient',
      recipientName: patient.fullName,
      recipientContact: patient.mobile,
      recipientEmail: patient.email || '',
      patientId: patient.id,
      patientCode: patient.patientId,
      channel,
      title: cleanTitle,
      message: rendered,
      deliveryStatus: 'Sent',
      read: true,
      createdAt: timestamp,
    });
  });

  const adminLogId = String(sequence);
  sequence += 1;
  const adminSummaryNotification = {
    id: adminLogId,
    notificationId: `CI-NTF-${adminLogId}`,
    category: 'broadcast',
    broadcastId,
    recipientType: 'admin',
    recipientName: 'Clinic Administrator',
    recipientContact: DEMO_CREDENTIALS.email,
    channel,
    title: `Common notice sent · ${cleanTitle}`,
    message: `Broadcast delivered to ${recipients.length} existing patients (${audience}) via ${channel} regarding ${doctorName} (${awayDaysLabel}).`,
    deliveryStatus: 'Delivered',
    read: false,
    createdAt: timestamp,
  };

  const broadcastRecord = {
    id: broadcastId,
    broadcastId,
    title: cleanTitle,
    messageTemplate: cleanTemplate,
    doctorId,
    doctorName,
    awayDaysLabel,
    channel,
    audience,
    recipientCount: recipients.length,
    senderName,
    senderRole,
    createdAt: timestamp,
    deliveries,
  };

  snapshot.broadcasts.unshift(broadcastRecord);
  snapshot.notifications.unshift(adminSummaryNotification, ...patientMessages);
  snapshot.nextSequence = sequence;
  saveSnapshot(snapshot);
  return broadcastRecord;
}

function markAsRead(id) {
  const snapshot = loadSnapshot();
  const target = snapshot.notifications.find((item) => item.id === String(id));
  if (!target) return null;
  target.read = true;
  saveSnapshot(snapshot);
  return target;
}

function markAllAsRead() {
  const snapshot = loadSnapshot();
  snapshot.notifications = snapshot.notifications.map((item) => ({ ...item, read: true }));
  saveSnapshot(snapshot);
  return snapshot.notifications;
}

function deleteNotification(id) {
  const snapshot = loadSnapshot();
  snapshot.notifications = snapshot.notifications.filter((item) => item.id !== String(id));
  saveSnapshot(snapshot);
  return snapshot.notifications;
}

export const notificationService = {
  getSnapshot: loadSnapshot,
  getNotifications: () => loadSnapshot().notifications,
  getBroadcasts: () => loadSnapshot().broadcasts,
  recordPaymentNotifications,
  recordAppointmentSms,
  sendPatientBroadcast,
  formatBroadcastText,
  markAsRead,
  markAllAsRead,
  deleteNotification,
};
