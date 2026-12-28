export function paymentLabel(method) {
  if (method === 'UPI QR' || method === 'UPI Manual') return 'UPI';
  if (method === 'Debit Card' || method === 'Credit Card') return 'Card';
  return method;
}

export function createPaymentReference(invoice) {
  return `PAY-${invoice.invoiceId}-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

export function isSuccessful(payment) {
  return payment?.status === 'Successful';
}
