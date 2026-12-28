import { STORAGE_KEYS } from '@/constants/app';
import { defaultExpenseCategories } from '@/modules/expenses/data/expenseCategoryData';
import { createExpenseSeedData } from '@/modules/expenses/data/expenseData';
import { money, reconcileExpense } from '@/modules/expenses/utils/expenseHelpers';
import { storageService } from '@/services/storageService';

const expenseKey = STORAGE_KEYS.expenses || 'careindia.expenses';
const categoryKey = STORAGE_KEYS.expenseCategories || 'careindia.expense.categories';
const paymentKey = STORAGE_KEYS.expensePayments || 'careindia.expense.payments';
const clone = (v) => structuredClone(v);

function ensureInitialized() {
  let expSnap = storageService.getItem(expenseKey);
  let paySnap = storageService.getItem(paymentKey);
  if (!expSnap || !Array.isArray(expSnap.expenses)) {
    const seed = createExpenseSeedData();
    expSnap = { expenses: seed.expenses, nextSequence: seed.nextExpenseSeq };
    paySnap = { payments: seed.expensePayments, nextSequence: seed.nextPaymentSeq };
    storageService.setItem(expenseKey, expSnap);
    storageService.setItem(paymentKey, paySnap);
  }
  if (!paySnap || !Array.isArray(paySnap.payments)) {
    paySnap = { payments: [], nextSequence: 1001 };
    storageService.setItem(paymentKey, paySnap);
  }
  return { expSnap, paySnap };
}

function getCategories() {
  const stored = storageService.getItem(categoryKey);
  if (!Array.isArray(stored) || stored.length === 0) {
    const initial = clone(defaultExpenseCategories);
    storageService.setItem(categoryKey, initial);
    return initial;
  }
  return stored;
}

function addCategory({ name, description = '' }) {
  const categories = getCategories();
  const cleanName = String(name || '').trim();
  if (!cleanName) throw new Error('Category name is required.');
  if (categories.some((c) => c.name.toLowerCase() === cleanName.toLowerCase())) {
    throw new Error('This expense category already exists.');
  }
  const record = {
    id: `cat-${Date.now()}`,
    name: cleanName,
    description: String(description || '').trim(),
    isDefault: false,
    active: true,
  };
  const next = [...categories, record];
  storageService.setItem(categoryKey, next);
  return record;
}

function toggleCategory(id) {
  const categories = getCategories();
  const index = categories.findIndex((c) => c.id === id);
  if (index === -1) throw new Error('Category not found.');
  categories[index] = { ...categories[index], active: !categories[index].active };
  storageService.setItem(categoryKey, categories);
  return categories[index];
}

function getExpenses() {
  const { expSnap, paySnap } = ensureInitialized();
  return expSnap.expenses.map((exp) => reconcileExpense(exp, paySnap.payments));
}

function getExpenseById(id) {
  return getExpenses().find((e) => e.id === String(id) || e.expenseId === String(id)) || null;
}

function createExpense(input, createdBy = 'Clinic Staff') {
  const { expSnap } = ensureInitialized();
  let seq = expSnap.nextSequence || 1001;
  while (expSnap.expenses.some((e) => e.expenseId === `CI-EXP-${seq}`)) seq += 1;

  const amount = money(input.amount);
  const status = input.status === 'Draft' ? 'Draft' : 'Pending Approval';
  const record = {
    ...input,
    id: String(seq),
    expenseId: `CI-EXP-${seq}`,
    amount,
    paidAmount: 0,
    remainingAmount: amount,
    status,
    createdBy,
    rejectionReason: '',
    approvalHistory: [
      {
        id: `app-${seq}-1`,
        action: status === 'Draft' ? 'Saved as Draft' : 'Submitted for Approval',
        by: createdBy,
        note: input.description || input.title,
        timestamp: new Date().toISOString(),
      },
    ],
    createdAt: new Date().toISOString(),
  };

  const next = {
    expenses: [record, ...expSnap.expenses],
    nextSequence: seq + 1,
  };
  storageService.setItem(expenseKey, next);
  return record;
}

function updateExpense(id, updates, updatedBy = 'Clinic Staff') {
  const { expSnap, paySnap } = ensureInitialized();
  const index = expSnap.expenses.findIndex((e) => e.id === String(id) || e.expenseId === String(id));
  if (index === -1) throw new Error('Expense record not found.');
  const current = reconcileExpense(expSnap.expenses[index], paySnap.payments);
  if (current.status === 'Paid') throw new Error('Paid expenses cannot be modified.');

  const amount = money(updates.amount ?? current.amount);
  if (amount < current.paidAmount) {
    throw new Error(`Amount cannot be less than already paid amount (₹${current.paidAmount}).`);
  }

  const nextStatus = updates.status || current.status;
  expSnap.expenses[index] = reconcileExpense(
    {
      ...current,
      ...updates,
      amount,
      status: nextStatus,
      approvalHistory: [
        ...(current.approvalHistory || []),
        {
          id: `app-${Date.now()}`,
          action: 'Updated',
          by: updatedBy,
          note: 'Expense details updated',
          timestamp: new Date().toISOString(),
        },
      ],
    },
    paySnap.payments,
  );
  storageService.setItem(expenseKey, expSnap);
  return expSnap.expenses[index];
}

function deleteExpense(id) {
  const { expSnap, paySnap } = ensureInitialized();
  const target = expSnap.expenses.find((e) => e.id === String(id) || e.expenseId === String(id));
  if (!target) throw new Error('Expense record not found.');
  const reconciled = reconcileExpense(target, paySnap.payments);
  if (reconciled.status === 'Paid' || reconciled.paidAmount > 0) {
    throw new Error('Paid or partially paid expense records cannot be permanently deleted.');
  }
  expSnap.expenses = expSnap.expenses.filter((e) => e.id !== target.id);
  storageService.setItem(expenseKey, expSnap);
  return target;
}

function approveExpense(id, approverName = 'Admin', note = 'Approved by Administrator') {
  const { expSnap, paySnap } = ensureInitialized();
  const index = expSnap.expenses.findIndex((e) => e.id === String(id));
  if (index === -1) throw new Error('Expense record not found.');
  const current = expSnap.expenses[index];
  if (!['Pending Approval', 'Draft', 'Rejected'].includes(current.status)) {
    throw new Error('Only pending, draft, or rejected expenses can be approved.');
  }
  expSnap.expenses[index] = reconcileExpense(
    {
      ...current,
      status: 'Approved',
      rejectionReason: '',
      approvalHistory: [
        ...(current.approvalHistory || []),
        {
          id: `app-${Date.now()}`,
          action: 'Approved',
          by: approverName,
          note,
          timestamp: new Date().toISOString(),
        },
      ],
    },
    paySnap.payments,
  );
  storageService.setItem(expenseKey, expSnap);
  return expSnap.expenses[index];
}

function rejectExpense(id, reason, approverName = 'Admin') {
  const cleanReason = String(reason || '').trim();
  if (!cleanReason) throw new Error('A rejection reason is required.');
  const { expSnap } = ensureInitialized();
  const index = expSnap.expenses.findIndex((e) => e.id === String(id));
  if (index === -1) throw new Error('Expense record not found.');
  const current = expSnap.expenses[index];
  if (current.paidAmount > 0 || current.status === 'Paid') {
    throw new Error('Paid expenses cannot be rejected.');
  }
  expSnap.expenses[index] = {
    ...current,
    status: 'Rejected',
    rejectionReason: cleanReason,
    approvalHistory: [
      ...(current.approvalHistory || []),
      {
        id: `app-${Date.now()}`,
        action: 'Rejected',
        by: approverName,
        note: cleanReason,
        timestamp: new Date().toISOString(),
      },
    ],
  };
  storageService.setItem(expenseKey, expSnap);
  return expSnap.expenses[index];
}

export const expenseService = {
  getCategories,
  addCategory,
  toggleCategory,
  getExpenses,
  getExpenseById,
  createExpense,
  updateExpense,
  deleteExpense,
  approveExpense,
  rejectExpense,
};
