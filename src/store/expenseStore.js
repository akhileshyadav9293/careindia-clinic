import { create } from 'zustand';
import { expensePaymentService } from '@/modules/expenses/services/expensePaymentService';
import { expenseService } from '@/modules/expenses/services/expenseService';
import { money } from '@/modules/expenses/utils/expenseHelpers';
import { activityLogService } from '@/modules/staff/services/activityLogService';
import { useAuthStore } from '@/store/authStore';

export const useExpenseStore = create((set, get) => ({
  expenses: expenseService.getExpenses(),
  categories: expenseService.getCategories(),
  expensePayments: expensePaymentService.getPayments(),

  refreshExpenses: () =>
    set({
      expenses: expenseService.getExpenses(),
      categories: expenseService.getCategories(),
      expensePayments: expensePaymentService.getPayments(),
    }),

  getExpenseById: (id) =>
    get().expenses.find((e) => e.id === String(id) || e.expenseId === String(id)) || null,

  addCategory: (data) => {
    const created = expenseService.addCategory(data);
    get().refreshExpenses();
    return created;
  },

  toggleCategory: (id) => {
    const updated = expenseService.toggleCategory(id);
    get().refreshExpenses();
    return updated;
  },

  createExpense: (data) => {
    const user = useAuthStore.getState().user;
    const record = expenseService.createExpense(data, user?.name || 'Clinic Staff');
    get().refreshExpenses();
    activityLogService.logActivity({
      staffId: user?.staffId || user?.id,
      staffCode: user?.staffCode || '',
      staffName: user?.name || 'Clinic Staff',
      action: 'Added expense',
      detail: `Created ${record.expenseId} (${record.title})`,
      category: 'expense',
    });
    return record;
  },

  updateExpense: (id, updates) => {
    const user = useAuthStore.getState().user;
    const updated = expenseService.updateExpense(id, updates, user?.name || 'Clinic Staff');
    get().refreshExpenses();
    return updated;
  },

  deleteExpense: (id) => {
    const deleted = expenseService.deleteExpense(id);
    get().refreshExpenses();
    return deleted;
  },

  approveExpense: (id, note) => {
    const user = useAuthStore.getState().user;
    const updated = expenseService.approveExpense(id, user?.name || 'Admin', note);
    get().refreshExpenses();
    activityLogService.logActivity({
      staffId: user?.staffId || user?.id,
      staffCode: user?.staffCode || '',
      staffName: user?.name || 'Admin',
      action: 'Approved expense',
      detail: `Approved ${updated.expenseId} (${updated.title})`,
      category: 'expense',
    });
    return updated;
  },

  rejectExpense: (id, reason) => {
    const user = useAuthStore.getState().user;
    const updated = expenseService.rejectExpense(id, reason, user?.name || 'Admin');
    get().refreshExpenses();
    return updated;
  },

  recordPayment: (input) => {
    const user = useAuthStore.getState().user;
    const result = expensePaymentService.recordExpensePayment({
      ...input,
      recordedBy: user?.name || 'Clinic Staff',
    });
    get().refreshExpenses();
    activityLogService.logActivity({
      staffId: user?.staffId || user?.id,
      staffCode: user?.staffCode || '',
      staffName: user?.name || 'Clinic Staff',
      action: 'Recorded expense payment',
      detail: `Paid ₹${result.payment.amount} for ${result.expense.expenseId}`,
      category: 'expense',
    });
    return result;
  },
}));

export const selectExpenseStats = (state) => {
  const today = new Date().toISOString().slice(0, 10);
  const currentMonth = today.slice(0, 7);
  const active = state.expenses.filter((e) => e.status !== 'Rejected');

  return {
    totalExpenses: money(active.reduce((sum, e) => sum + Number(e.amount || 0), 0)),
    todayExpenses: money(
      active
        .filter((e) => e.expenseDate === today)
        .reduce((sum, e) => sum + Number(e.amount || 0), 0),
    ),
    monthExpenses: money(
      active
        .filter((e) => e.expenseDate?.startsWith(currentMonth))
        .reduce((sum, e) => sum + Number(e.amount || 0), 0),
    ),
    pendingCount: state.expenses.filter((e) => e.status === 'Pending Approval').length,
    approvedCount: state.expenses.filter((e) =>
      ['Approved', 'Partially Paid', 'Overdue'].includes(e.status),
    ).length,
    rejectedCount: state.expenses.filter((e) => e.status === 'Rejected').length,
    totalPaidExpenses: money(
      state.expensePayments.reduce((sum, p) => sum + Number(p.amount || 0), 0),
    ),
  };
};
