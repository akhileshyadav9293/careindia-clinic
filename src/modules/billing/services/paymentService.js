import { STORAGE_KEYS } from '@/constants/app';
import { appointmentService } from '@/modules/appointments/services/appointmentService';
import { createPaymentSeedData } from '@/modules/billing/data/paymentData';
import { invoiceService } from '@/modules/billing/services/invoiceService';
import { paymentVerificationService } from '@/modules/billing/services/paymentVerificationService';
import { receiptService } from '@/modules/billing/services/receiptService';
import { money } from '@/modules/billing/utils/billingHelpers';
import { createPaymentReference } from '@/modules/billing/utils/paymentHelpers';
import { notificationService } from '@/modules/notifications/services/notificationService';
import { patientService } from '@/modules/patients/services/patientService';
import { storageService } from '@/services/storageService';

const storageKey = STORAGE_KEYS.payments || 'careindia.payments';
const clone = (value) => structuredClone(value);

function defaultSnapshot() {
  return {
    payments: createPaymentSeedData(invoiceService.getSnapshot().invoices),
    nextSequence: 1038,
  };
}

function loadSnapshot() {
  const stored = storageService.getItem(storageKey);
  if (!stored || !Array.isArray(stored.payments)) {
    const initial = defaultSnapshot();
    storageService.setItem(storageKey, initial);
    return initial;
  }
  return {
    payments: stored.payments,
    nextSequence: Math.max(
      Number(stored.nextSequence) || 1001,
      ...stored.payments.map((item) => Number(item.paymentId?.split('-').at(-1)) + 1 || 1001),
      1038,
    ),
  };
}

function saveSnapshot(snapshot) {
  if (!storageService.setItem(storageKey, snapshot)) throw new Error('Payment data could not be saved.');
  return clone(snapshot);
}

function recordPayment(input) {
  const snapshot = loadSnapshot();
  const invoice = invoiceService.getInvoiceById(input.invoiceId);
  if (!invoice) throw new Error('Invoice could not be found.');
  if (['Cancelled', 'Draft'].includes(invoice.status)) throw new Error('Payments cannot be recorded for this invoice.');
  const amount = money(input.amount);
  if (amount <= 0) throw new Error('Payment amount must be greater than zero.');
  if (amount > invoice.outstanding) throw new Error(`Payment cannot exceed outstanding amount of ₹${invoice.outstanding}.`);
  const reference = input.reference || createPaymentReference(invoice);
  if (snapshot.payments.some((payment) => payment.reference === reference)) throw new Error('Duplicate payment reference detected.');
  let sequence = snapshot.nextSequence;
  while (snapshot.payments.some((payment) => payment.paymentId === `CI-PAY-${sequence}`)) sequence += 1;
  const payment = {
    ...input,
    id: String(sequence),
    paymentId: `CI-PAY-${sequence}`,
    invoiceId: invoice.id,
    invoiceCode: invoice.invoiceId,
    patientId: invoice.patientId,
    patientCode: invoice.patientCode,
    patientName: invoice.patientName,
    amount,
    status: input.status || 'Successful',
    paymentDate: input.paymentDate || new Date().toISOString(),
    createdAt: new Date().toISOString(),
    remainingBalance: money(invoice.outstanding - amount),
    source: input.source || 'Manual',
    gatewayTransactionId: input.gatewayTransactionId || '',
    reference,
    receiptId: '',
  };
  snapshot.payments.unshift(payment);
  snapshot.nextSequence = sequence + 1;
  saveSnapshot(snapshot);
  invoiceService.reconcileAndPersist(invoice.id);
  invoiceService.addActivity(invoice.id, 'payment', `${payment.paymentId} recorded successfully`);
  let receipt = null;
  let notifications = null;
  if (payment.status === 'Successful') {
    receipt = receiptService.createReceipt(payment);
    payment.receiptId = receipt.receiptId;
    const latest = loadSnapshot();
    const savedPayment = latest.payments.find((item) => item.id === payment.id);
    if (savedPayment) savedPayment.receiptId = receipt.receiptId;
    saveSnapshot(latest);
    const reconciled = invoiceService.getInvoiceById(invoice.id);
    if (reconciled?.status === 'Paid') invoiceService.addActivity(invoice.id, 'paid', 'Invoice fully paid');
    invoiceService.addActivity(invoice.id, 'receipt', `${receipt.receiptId} generated`);
    if (reconciled?.appointmentId) {
      try {
        appointmentService.syncPaymentStatus(reconciled.appointmentId, reconciled.status, reconciled.invoiceId);
      } catch {
        // Appointment may be absent in standalone billing records.
      }
    }
    const patient = patientService.getPatientById(invoice.patientId);
    notifications = notificationService.recordPaymentNotifications({
      payment: { ...payment, receiptId: receipt?.receiptId || payment.receiptId },
      invoice: reconciled || invoice,
      receipt,
      patient,
    });
    invoiceService.addActivity(invoice.id, 'notification', 'Payment confirmation sent to Admin & Patient');
  }
  return {
    payment: { ...payment, receiptId: receipt?.receiptId || payment.receiptId },
    receipt,
    invoice: invoiceService.getInvoiceById(invoice.id),
    notifications,
  };
}

function recordDemoQrPayment(invoiceId, attempt) {
  paymentVerificationService.verifyDemoPayment({
    reference: attempt.reference,
    explicitlySimulated: attempt.explicitlySimulated === true,
  });
  return recordPayment({
    invoiceId,
    amount: attempt.amount,
    method: 'UPI QR',
    reference: attempt.reference,
    status: 'Successful',
    source: 'Demo QR',
    gatewayTransactionId: `DEMO-VERIFIED-${attempt.reference}`,
  });
}

export const paymentService = {
  getSnapshot: loadSnapshot,
  getPayments: () => loadSnapshot().payments,
  getPaymentById: (id) => loadSnapshot().payments.find(
    (item) => item.id === String(id) || item.paymentId === String(id),
  ) || null,
  recordPayment,
  recordDemoQrPayment,
};
