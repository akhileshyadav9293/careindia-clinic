import { create } from 'zustand';
import { paymentService } from '@/modules/billing/services/paymentService';
import { receiptService } from '@/modules/billing/services/receiptService';
import { invoiceService } from '@/modules/billing/services/invoiceService';
import { money } from '@/modules/billing/utils/billingHelpers';
import { paymentMethods } from '@/modules/billing/constants/paymentMethods';
import { useAppointmentStore } from '@/store/appointmentStore';
import { useNotificationStore } from '@/store/notificationStore';

paymentService.getSnapshot();
const initialInvoices = invoiceService.getInvoices();
const initialPayments = paymentService.getPayments();
const initialReceipts = receiptService.getReceipts();

export const useBillingStore = create((set, get) => ({
  invoices: initialInvoices,
  payments: initialPayments,
  receipts: initialReceipts,
  refreshBilling: () => set({
    invoices: invoiceService.getInvoices(),
    payments: paymentService.getPayments(),
    receipts: receiptService.getReceipts(),
  }),
  getInvoiceById: (id) => get().invoices.find(
    (item) => item.id === String(id) || item.invoiceId === String(id),
  ) || null,
  getPaymentById: (id) => get().payments.find(
    (item) => item.id === String(id) || item.paymentId === String(id),
  ) || null,
  createInvoice: (data) => {
    const result = invoiceService.createInvoice(data);
    get().refreshBilling();
    return result.invoice;
  },
  updateInvoice: (id, data) => {
    const result = invoiceService.updateInvoice(id, data);
    get().refreshBilling();
    return result;
  },
  issueDraft: (id) => {
    const result = invoiceService.issueDraft(id);
    get().refreshBilling();
    return result;
  },
  cancelInvoice: (id, reason) => {
    const result = invoiceService.cancelInvoice(id, reason);
    get().refreshBilling();
    return result;
  },
  recordPayment: (input) => {
    const result = paymentService.recordPayment(input);
    get().refreshBilling();
    useNotificationStore.getState().refreshNotifications();
    useAppointmentStore.getState().refreshAppointments();
    return result;
  },
  recordDemoQrPayment: (invoiceId, attempt) => {
    const result = paymentService.recordDemoQrPayment(invoiceId, attempt);
    get().refreshBilling();
    useNotificationStore.getState().refreshNotifications();
    useAppointmentStore.getState().refreshAppointments();
    return result;
  },
}));

export const selectBillingStats = (state) => {
  const successful = state.payments.filter((payment) => payment.status === 'Successful');
  const today = new Date().toISOString().slice(0, 10);
  return {
    revenue: money(successful.reduce((sum, item) => sum + item.amount, 0)),
    todayCollection: money(successful.filter((item) => item.paymentDate.slice(0, 10) === today).reduce((sum, item) => sum + item.amount, 0)),
    totalInvoices: state.invoices.length,
    paidInvoices: state.invoices.filter((item) => item.status === 'Paid').length,
    partialInvoices: state.invoices.filter((item) => item.status === 'Partially Paid').length,
    unpaidInvoices: state.invoices.filter((item) => ['Unpaid', 'Overdue'].includes(item.status)).length,
    outstanding: money(state.invoices.filter((item) => !['Paid', 'Cancelled', 'Draft'].includes(item.status)).reduce((sum, item) => sum + item.outstanding, 0)),
    qrPayments: money(successful.filter((item) => item.method === 'UPI QR').reduce((sum, item) => sum + item.amount, 0)),
    cashPayments: money(successful.filter((item) => item.method === 'Cash').reduce((sum, item) => sum + item.amount, 0)),
    onlinePayments: money(successful.filter((item) => !['Cash', 'Cheque'].includes(item.method)).reduce((sum, item) => sum + item.amount, 0)),
    methodDistribution: paymentMethods.map((method) => ({
      name: method,
      value: money(successful.filter((item) => item.method === method).reduce((sum, item) => sum + item.amount, 0)),
    })).filter((item) => item.value > 0),
  };
};
