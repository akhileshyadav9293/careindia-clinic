import { addDays, addHours, format } from 'date-fns';
import { money } from '@/modules/billing/utils/billingHelpers';

const methods = ['Cash', 'UPI QR', 'UPI Manual', 'Debit Card', 'Credit Card', 'Bank Transfer', 'Cheque'];

export function createPaymentSeedData(invoices) {
  const payments = [];
  invoices.filter((invoice) => invoice.status !== 'Draft').slice(0, 25).forEach((invoice, index) => {
    const mode = methods[index % methods.length];
    const portion = index % 4 === 0 ? 0.55 : index % 4 === 1 ? 1 : index % 4 === 2 ? 0.35 : 0;
    if (portion === 0) return;
    const baseAmount = money(invoice.total * portion);
    const paymentDate = format(addHours(addDays(new Date(`${invoice.invoiceDate}T09:00:00`), 1), index % 7), "yyyy-MM-dd'T'HH:mm:ss");
    const payment = {
      id: String(1001 + payments.length),
      paymentId: `CI-PAY-${1001 + payments.length}`,
      invoiceId: invoice.id,
      invoiceCode: invoice.invoiceId,
      patientId: invoice.patientId,
      patientCode: invoice.patientCode,
      patientName: invoice.patientName,
      amount: baseAmount,
      method: mode,
      reference: `${mode === 'UPI QR' ? 'DEMOQR' : 'DEMO'}-${invoice.invoiceId}-${1001 + payments.length}`,
      gatewayTransactionId: mode.includes('UPI') || mode.includes('Card') ? `DEMO-GW-${1001 + payments.length}` : '',
      status: 'Successful',
      source: mode === 'UPI QR' ? 'Demo QR' : 'Manual',
      paymentDate,
      createdAt: paymentDate,
      receiptId: `CI-REC-${1001 + payments.length}`,
    };
    payments.push(payment);
    if (portion === 0.55 && index % 3 === 0) {
      payments.push({
        ...payment,
        id: String(1001 + payments.length),
        paymentId: `CI-PAY-${1001 + payments.length}`,
        amount: money(invoice.total - baseAmount),
        method: 'UPI QR',
        reference: `DEMOQR-SECOND-${invoice.invoiceId}-${1001 + payments.length}`,
        gatewayTransactionId: `DEMO-GW-${1001 + payments.length}`,
        status: 'Successful',
        source: 'Demo QR',
        paymentDate: format(addDays(new Date(paymentDate), 2), "yyyy-MM-dd'T'HH:mm:ss"),
        createdAt: format(addDays(new Date(paymentDate), 2), "yyyy-MM-dd'T'HH:mm:ss"),
        receiptId: `CI-REC-${1001 + payments.length}`,
      });
    }
  });

  payments.push(
    {
      id: String(1001 + payments.length), paymentId: `CI-PAY-${1001 + payments.length}`,
      invoiceId: invoices[0].id, invoiceCode: invoices[0].invoiceId, patientId: invoices[0].patientId,
      patientCode: invoices[0].patientCode, patientName: invoices[0].patientName,
      amount: 250, method: 'UPI QR', reference: `DEMO-FAILED-${Date.now()}`,
      gatewayTransactionId: '', status: 'Failed', source: 'Demo QR',
      paymentDate: new Date().toISOString(), createdAt: new Date().toISOString(), receiptId: '',
    },
  );
  const failedStatuses = ['Pending', 'Processing', 'Failed', 'Cancelled'];
  while (payments.length < 34) {
    const index = payments.length;
    const invoice = invoices[index % invoices.length];
    payments.push({
      id: String(1001 + index),
      paymentId: `CI-PAY-${1001 + index}`,
      invoiceId: invoice.id,
      invoiceCode: invoice.invoiceId,
      patientId: invoice.patientId,
      patientCode: invoice.patientCode,
      patientName: invoice.patientName,
      amount: Math.min(250 + index * 25, invoice.total),
      method: 'UPI QR',
      reference: `DEMO-ATTEMPT-${invoice.invoiceId}-${1001 + index}`,
      gatewayTransactionId: '',
      status: failedStatuses[index % failedStatuses.length],
      source: 'Demo QR',
      paymentDate: format(addHours(new Date(), -index), "yyyy-MM-dd'T'HH:mm:ss"),
      createdAt: format(addHours(new Date(), -index), "yyyy-MM-dd'T'HH:mm:ss"),
      receiptId: '',
    });
  }
  return payments;
}
