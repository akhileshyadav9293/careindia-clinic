import { STORAGE_KEYS } from '@/constants/app';
import { expenseService } from '@/modules/expenses/services/expenseService';
import { money } from '@/modules/expenses/utils/expenseHelpers';
import { storageService } from '@/services/storageService';

const paymentKey = STORAGE_KEYS.expensePayments || 'careindia.expense.payments';

function loadPaymentsSnapshot() {
  // Ensure expenses seed first if needed
  expenseService.getExpenses();
  const stored = storageService.getItem(paymentKey);
  if (!stored || !Array.isArray(stored.payments)) {
    return { payments: [], nextSequence: 1001 };
  }
  return {
    payments: stored.payments,
    nextSequence: Math.max(
      Number(stored.nextSequence) || 1001,
      ...stored.payments.map((p) => Number(p.paymentId?.split('-').at(-1)) + 1 || 1001),
    ),
  };
}

function recordExpensePayment({ expenseId, amount, paymentMethod, paymentDate, reference, recordedBy }) {
  const expense = expenseService.getExpenseById(expenseId);
  if (!expense) throw new Error('Expense record not found.');
  if (!['Approved', 'Partially Paid', 'Overdue'].includes(expense.status)) {
    throw new Error('Only approved expenses are eligible for payment recording.');
  }

  const numericAmount = money(amount);
  if (numericAmount <= 0) throw new Error('Payment amount must be greater than zero.');
  if (numericAmount > expense.remainingAmount) {
    throw new Error(`Payment cannot exceed remaining balance of ₹${expense.remainingAmount}.`);
  }

  const snap = loadPaymentsSnapshot();
  let seq = snap.nextSequence;
  while (snap.payments.some((p) => p.paymentId === `CI-EPAY-${seq}`)) seq += 1;

  const payment = {
    id: String(seq),
    paymentId: `CI-EPAY-${seq}`,
    expenseId: expense.id,
    expenseCode: expense.expenseId,
    expenseTitle: expense.title,
    amount: numericAmount,
    paymentDate: paymentDate || new Date().toISOString(),
    paymentMethod: paymentMethod || 'Bank Transfer',
    reference: String(reference || '').trim() || `EXP-PAY-${seq}`,
    recordedBy: recordedBy || 'Clinic Staff',
  };

  storageService.setItem(paymentKey, {
    payments: [payment, ...snap.payments],
    nextSequence: seq + 1,
  });

  return {
    payment,
    expense: expenseService.getExpenseById(expense.id),
  };
}

export const expensePaymentService = {
  getPayments: () => loadPaymentsSnapshot().payments,
  getPaymentsByExpenseId: (expenseId) =>
    loadPaymentsSnapshot().payments.filter((p) => p.expenseId === String(expenseId)),
  recordExpensePayment,
};
