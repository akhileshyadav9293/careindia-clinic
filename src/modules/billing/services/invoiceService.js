import { STORAGE_KEYS } from '@/constants/app';
import { createInvoiceSeedData } from '@/modules/billing/data/invoiceData';
import { calculateInvoiceTotals, money, reconcileInvoice } from '@/modules/billing/utils/billingHelpers';
import { appointmentService } from '@/modules/appointments/services/appointmentService';
import { consultationService } from '@/modules/consultations/services/consultationService';
import { doctorService } from '@/modules/doctors/services/doctorService';
import { patientService } from '@/modules/patients/services/patientService';
import { storageService } from '@/services/storageService';

const invoiceStorageKey = STORAGE_KEYS.invoices || 'careindia.invoices';
const paymentStorageKey = STORAGE_KEYS.payments || 'careindia.payments';
const clone = (value) => structuredClone(value);

function rawPayments() {
  return storageService.getItem(paymentStorageKey, { payments: [] }).payments || [];
}

function defaultSnapshot() {
  const appointments = appointmentService.getSnapshot().appointments;
  const consultations = consultationService.getSnapshot().consultations;
  return {
    invoices: createInvoiceSeedData(patientService.getPatients(), doctorService.getSnapshot().doctors, appointments, consultations),
    nextSequence: 1029,
  };
}

function loadSnapshot() {
  const stored = storageService.getItem(invoiceStorageKey);
  if (!stored || !Array.isArray(stored.invoices)) {
    const initial = defaultSnapshot();
    storageService.setItem(invoiceStorageKey, initial);
    return initial;
  }
  return {
    invoices: stored.invoices,
    nextSequence: Math.max(
      Number(stored.nextSequence) || 1001,
      ...stored.invoices.map((item) => Number(item.invoiceId?.split('-').at(-1)) + 1 || 1001),
      1029,
    ),
  };
}

function saveSnapshot(snapshot) {
  if (!storageService.setItem(invoiceStorageKey, snapshot)) throw new Error('Invoice data could not be saved.');
  return clone(snapshot);
}

function getInvoices() {
  const payments = rawPayments();
  const snapshot = loadSnapshot();
  const reconciled = snapshot.invoices.map((invoice) => reconcileInvoice(invoice, payments));
  const changed = reconciled.some((invoice, index) => (
    invoice.paidAmount !== snapshot.invoices[index].paidAmount ||
    invoice.outstanding !== snapshot.invoices[index].outstanding ||
    invoice.status !== snapshot.invoices[index].status
  ));
  if (changed) saveSnapshot({ ...snapshot, invoices: reconciled });
  return reconciled;
}

function getInvoiceById(id) {
  return getInvoices().find((item) => item.id === String(id) || item.invoiceId === String(id)) || null;
}

function normalizeInput(input) {
  const totals = calculateInvoiceTotals(input.items, input.discount, input.taxRate);
  return {
    ...input,
    items: input.items.map((item, index) => ({
      ...item,
      id: item.id || `item-${Date.now()}-${index}`,
      quantity: Number(item.quantity),
      unitPrice: money(item.unitPrice),
    })),
    ...totals,
    outstanding: totals.total,
  };
}

function assertNoDuplicateBilling(consultationId, excludeId = null) {
  if (!consultationId) return;
  const duplicate = loadSnapshot().invoices.find(
    (item) => item.id !== excludeId && item.consultationId === consultationId && item.status !== 'Cancelled',
  );
  if (duplicate) throw new Error(`${consultationId} is already billed by ${duplicate.invoiceId}.`);
}

function createInvoice(input) {
  const snapshot = loadSnapshot();
  assertNoDuplicateBilling(input.consultationId);
  let sequence = snapshot.nextSequence;
  while (snapshot.invoices.some((item) => item.invoiceId === `CI-INV-${sequence}`)) sequence += 1;
  const normalized = normalizeInput(input);
  const record = {
    ...normalized,
    id: String(sequence),
    invoiceId: `CI-INV-${sequence}`,
    status: input.status === 'Draft' ? 'Draft' : 'Unpaid',
    paidAmount: 0,
    createdAt: new Date().toISOString(),
    activities: [{ id: `${Date.now()}-created`, type: 'created', description: 'Invoice created', timestamp: new Date().toISOString() }],
  };
  return {
    invoice: record,
    snapshot: saveSnapshot({ invoices: [record, ...snapshot.invoices], nextSequence: sequence + 1 }),
  };
}

function updateInvoice(id, input) {
  const snapshot = loadSnapshot();
  const index = snapshot.invoices.findIndex((item) => item.id === String(id));
  if (index === -1) throw new Error('Invoice could not be found.');
  const current = snapshot.invoices[index];
  if (current.status !== 'Draft') throw new Error('Only draft invoices can be edited.');
  assertNoDuplicateBilling(input.consultationId, current.id);
  const normalized = normalizeInput(input);
  snapshot.invoices[index] = {
    ...current,
    ...normalized,
    activities: [...current.activities, { id: `${Date.now()}-updated`, type: 'updated', description: 'Draft invoice updated', timestamp: new Date().toISOString() }],
  };
  saveSnapshot(snapshot);
  return snapshot.invoices[index];
}

function issueDraft(id) {
  const snapshot = loadSnapshot();
  const invoice = snapshot.invoices.find((item) => item.id === String(id));
  if (!invoice) throw new Error('Invoice could not be found.');
  if (invoice.status !== 'Draft') return invoice;
  invoice.status = 'Unpaid';
  invoice.activities.push({ id: `${Date.now()}-issued`, type: 'issued', description: 'Invoice issued', timestamp: new Date().toISOString() });
  saveSnapshot(snapshot);
  return invoice;
}

function cancelInvoice(id, reason) {
  const snapshot = loadSnapshot();
  const invoice = snapshot.invoices.find((item) => item.id === String(id));
  if (!invoice) throw new Error('Invoice could not be found.');
  if (invoice.status === 'Cancelled') throw new Error('Invoice is already cancelled.');
  if (invoice.status === 'Paid') throw new Error('Paid invoices cannot be cancelled.');
  invoice.status = 'Cancelled';
  invoice.cancelReason = reason;
  invoice.activities.push({ id: `${Date.now()}-cancelled`, type: 'cancelled', description: `Invoice cancelled: ${reason}`, timestamp: new Date().toISOString() });
  saveSnapshot(snapshot);
  return invoice;
}

function addActivity(id, type, description) {
  const snapshot = loadSnapshot();
  const invoice = snapshot.invoices.find((item) => item.id === String(id) || item.invoiceId === String(id));
  if (!invoice) throw new Error('Invoice could not be found.');
  invoice.activities.push({ id: `${Date.now()}-${type}`, type, description, timestamp: new Date().toISOString() });
  saveSnapshot(snapshot);
  return invoice;
}

function reconcileAndPersist(id) {
  const snapshot = loadSnapshot();
  const index = snapshot.invoices.findIndex((item) => item.id === String(id) || item.invoiceId === String(id));
  if (index === -1) throw new Error('Invoice could not be found.');
  snapshot.invoices[index] = reconcileInvoice(snapshot.invoices[index], rawPayments());
  saveSnapshot(snapshot);
  return snapshot.invoices[index];
}

export const invoiceService = {
  getSnapshot: loadSnapshot,
  getInvoices,
  getInvoiceById,
  createInvoice,
  updateInvoice,
  issueDraft,
  cancelInvoice,
  addActivity,
  reconcileAndPersist,
};
