import { billingConfig } from '@/modules/billing/constants/billingConfig';
import { createPaymentReference } from '@/modules/billing/utils/paymentHelpers';

export function createQrPaymentAttempt(invoice, amount) {
  const paymentAmount = Number(amount);
  if (paymentAmount <= 0) throw new Error('Payment amount must be greater than zero.');
  if (paymentAmount > invoice.outstanding) throw new Error('Payment cannot exceed the outstanding balance.');
  const reference = createPaymentReference(invoice);
  const uri = new URL('upi://pay');
  uri.searchParams.set('pa', billingConfig.demoUpiId);
  uri.searchParams.set('pn', billingConfig.demoPayeeName);
  uri.searchParams.set('am', paymentAmount.toFixed(2));
  uri.searchParams.set('cu', 'INR');
  uri.searchParams.set('tn', `${invoice.invoiceId}-${reference}`);
  return {
    id: `attempt-${Date.now()}`,
    invoiceId: invoice.id,
    reference,
    amount: paymentAmount,
    upiUri: uri.toString(),
    upiId: billingConfig.demoUpiId,
    status: 'Awaiting Payment',
    expiresAt: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
    createdAt: new Date().toISOString(),
  };
}

export const qrPaymentService = { createQrPaymentAttempt };
