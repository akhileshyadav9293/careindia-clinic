import { differenceInCalendarDays, format } from 'date-fns';

export const rupee = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
});

export const rupeeWhole = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export function money(val) {
  return Math.round((Number(val || 0) + Number.EPSILON) * 100) / 100;
}

export function reconcileExpense(expense, payments = []) {
  const paidAmount = money(
    payments
      .filter((p) => p.expenseId === expense.id)
      .reduce((sum, p) => sum + Number(p.amount || 0), 0),
  );
  const remainingAmount = money(Math.max(Number(expense.amount) - paidAmount, 0));

  let status = expense.status;
  if (['Draft', 'Pending Approval', 'Rejected'].includes(expense.status)) {
    // Keep pre-approval status
  } else if (paidAmount >= Number(expense.amount) && Number(expense.amount) > 0) {
    status = 'Paid';
  } else if (paidAmount > 0) {
    status = 'Partially Paid';
  } else if (
    expense.dueDate &&
    differenceInCalendarDays(new Date(), new Date(`${expense.dueDate}T00:00:00`)) > 0
  ) {
    status = 'Overdue';
  } else {
    status = 'Approved';
  }

  return {
    ...expense,
    paidAmount,
    remainingAmount,
    status,
  };
}

export function formatExpenseDate(value) {
  if (!value) return '—';
  const normalized = value.includes('T') ? value : `${value}T00:00:00`;
  return format(new Date(normalized), 'd MMM yyyy');
}
