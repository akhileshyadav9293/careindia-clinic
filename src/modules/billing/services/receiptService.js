import { STORAGE_KEYS } from '@/constants/app';
import { storageService } from '@/services/storageService';

const storageKey = STORAGE_KEYS.receipts || 'careindia.receipts';
const clone = (value) => structuredClone(value);

function loadSnapshot() {
  const stored = storageService.getItem(storageKey);
  if (stored && Array.isArray(stored.receipts)) {
    return {
      receipts: stored.receipts,
      nextSequence: Math.max(
        Number(stored.nextSequence) || 1001,
        ...stored.receipts.map((item) => Number(item.receiptId?.split('-').at(-1)) + 1 || 1001),
      ),
    };
  }
  const successful = (storageService.getItem(STORAGE_KEYS.payments, { payments: [] }).payments || [])
    .filter((payment) => payment.status === 'Successful');
  const initial = {
    receipts: successful.map((payment, index) => createReceiptRecord(payment, 1001 + index)),
    nextSequence: 1001 + successful.length,
  };
  storageService.setItem(storageKey, initial);
  return initial;
}

function save(snapshot) {
  if (!storageService.setItem(storageKey, snapshot)) throw new Error('Receipt data could not be saved.');
  return clone(snapshot);
}

function createReceiptRecord(payment, sequence) {
  return {
    id: String(sequence),
    receiptId: `CI-REC-${sequence}`,
    paymentId: payment.id,
    paymentCode: payment.paymentId,
    invoiceId: payment.invoiceId,
    invoiceCode: payment.invoiceCode,
    patientId: payment.patientId,
    patientCode: payment.patientCode,
    patientName: payment.patientName,
    amount: payment.amount,
    method: payment.method,
    transactionReference: payment.reference,
    paymentDate: payment.paymentDate,
    status: payment.status,
    remainingBalance: payment.remainingBalance || 0,
    createdAt: new Date().toISOString(),
  };
}

function createReceipt(payment) {
  const snapshot = loadSnapshot();
  const existing = snapshot.receipts.find((item) => item.paymentId === payment.id);
  if (existing) return existing;
  const receipt = createReceiptRecord(payment, snapshot.nextSequence);
  snapshot.receipts.unshift(receipt);
  snapshot.nextSequence += 1;
  save(snapshot);
  return receipt;
}

function getReceiptById(id) {
  return loadSnapshot().receipts.find(
    (item) => item.id === String(id) || item.receiptId === String(id) || item.paymentId === String(id),
  ) || null;
}

export const receiptService = {
  getSnapshot: loadSnapshot,
  getReceipts: () => loadSnapshot().receipts,
  getReceiptById,
  createReceipt,
};
