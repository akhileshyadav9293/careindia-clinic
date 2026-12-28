import { differenceInCalendarDays, format } from 'date-fns';

export const rupee = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function money(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

export function calculateInvoiceTotals(items, discount = 0, taxRate = 0) {
  const subtotal = money(items.reduce((sum, item) => sum + Number(item.quantity) * Number(item.unitPrice), 0));
  const safeDiscount = Math.min(Math.max(Number(discount) || 0, 0), subtotal);
  const taxableAmount = money(subtotal - safeDiscount);
  const taxAmount = money(taxableAmount * (Math.max(Number(taxRate) || 0, 0) / 100));
  return {
    subtotal,
    discount: safeDiscount,
    taxableAmount,
    taxRate: Math.max(Number(taxRate) || 0, 0),
    taxAmount,
    total: money(taxableAmount + taxAmount),
  };
}

export function reconcileInvoice(invoice, payments) {
  const paidAmount = money(payments
    .filter((payment) => payment.invoiceId === invoice.id && payment.status === 'Successful')
    .reduce((sum, payment) => sum + Number(payment.amount), 0));
  const outstanding = money(Math.max(Number(invoice.total) - paidAmount, 0));
  let status = 'Unpaid';
  if (invoice.status === 'Cancelled') status = 'Cancelled';
  else if (invoice.status === 'Draft') status = 'Draft';
  else if (paidAmount >= invoice.total) status = 'Paid';
  else if (paidAmount > 0) status = 'Partially Paid';
  else if (invoice.dueDate && differenceInCalendarDays(new Date(), new Date(`${invoice.dueDate}T00:00:00`)) > 0) status = 'Overdue';
  return { ...invoice, paidAmount, outstanding: status === 'Cancelled' ? 0 : outstanding, status };
}

export function isOverdue(invoice) {
  return invoice.status !== 'Paid' && invoice.status !== 'Cancelled' &&
    invoice.dueDate &&
    differenceInCalendarDays(new Date(), new Date(`${invoice.dueDate}T00:00:00`)) > 0;
}

export function formatBillingDate(value) {
  return format(new Date(value), 'd MMM yyyy');
}

export function nextId(prefix, sequence) {
  return `${prefix}-${sequence}`;
}
