import { jsPDF } from 'jspdf';
import { format } from 'date-fns';
import { billingConfig } from '@/modules/billing/constants/billingConfig';
import { rupee } from '@/modules/billing/utils/billingHelpers';

function addClinicHeader(doc, title) {
  doc.setTextColor(11, 82, 97);
  doc.setFontSize(22);
  doc.text(billingConfig.clinicName, 18, 20);
  doc.setTextColor(100, 116, 139);
  doc.setFontSize(9);
  doc.text(billingConfig.clinicAddress, 18, 27);
  doc.text(`${billingConfig.clinicPhone} · ${billingConfig.clinicEmail}`, 18, 32);
  doc.setTextColor(23, 162, 184);
  doc.setFontSize(15);
  doc.text(title, 18, 45);
}

function field(doc, label, value, x, y, width = 80) {
  doc.setTextColor(100, 116, 139);
  doc.setFontSize(8);
  doc.text(label.toUpperCase(), x, y);
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(10);
  doc.text(String(value || '—'), x, y + 6, { maxWidth: width });
}

export function downloadInvoicePdf(invoice) {
  const doc = new jsPDF();
  addClinicHeader(doc, `Invoice ${invoice.invoiceId}`);
  field(doc, 'Patient', `${invoice.patientName} (${invoice.patientCode})`, 18, 56);
  field(doc, 'Doctor', `${invoice.doctorName} · ${invoice.specialization}`, 110, 56, 82);
  field(doc, 'Invoice date', format(new Date(`${invoice.invoiceDate}T00:00:00`), 'd MMM yyyy'), 18, 72);
  field(doc, 'Due date', format(new Date(`${invoice.dueDate}T00:00:00`), 'd MMM yyyy'), 65, 72);
  field(doc, 'Status', invoice.status, 110, 72);

  let y = 91;
  doc.setFillColor(240, 252, 253);
  doc.rect(18, y - 6, 174, 9, 'F');
  doc.setFontSize(9);
  doc.setTextColor(11, 82, 97);
  doc.text('ITEM', 20, y);
  doc.text('QTY', 135, y);
  doc.text('RATE', 151, y);
  doc.text('AMOUNT', 176, y);
  y += 12;
  invoice.items.forEach((item) => {
    doc.setTextColor(15, 23, 42);
    doc.text(item.name, 20, y, { maxWidth: 110 });
    doc.text(String(item.quantity), 138, y);
    doc.text(rupee.format(item.unitPrice), 151, y);
    doc.text(rupee.format(item.quantity * item.unitPrice), 176, y);
    y += 10;
  });
  y += 5;
  const totals = [
    ['Subtotal', invoice.subtotal],
    ['Discount', -invoice.discount],
    [`Tax (${invoice.taxRate}%)`, invoice.taxAmount],
    ['Invoice total', invoice.total],
    ['Paid', invoice.paidAmount],
    ['Outstanding', invoice.outstanding],
  ];
  totals.forEach(([label, value], index) => {
    doc.setFont(undefined, index === 3 ? 'bold' : 'normal');
    doc.text(label, 122, y);
    doc.text(rupee.format(value), 190, y, { align: 'right' });
    y += 7;
  });
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('Demo invoice. No real payment or tax filing has been processed.', 18, 286);
  doc.save(`${invoice.invoiceId}.pdf`);
}

export function downloadReceiptPdf(receipt) {
  const doc = new jsPDF();
  addClinicHeader(doc, `Receipt ${receipt.receiptId}`);
  field(doc, 'Payment', receipt.paymentCode, 18, 56);
  field(doc, 'Invoice', receipt.invoiceCode, 110, 56);
  field(doc, 'Patient', `${receipt.patientName} (${receipt.patientCode})`, 18, 73);
  field(doc, 'Payment date', format(new Date(receipt.paymentDate), 'd MMM yyyy, h:mm a'), 110, 73);
  field(doc, 'Payment method', receipt.method, 18, 90);
  field(doc, 'Status', receipt.status, 110, 90);
  field(doc, 'Transaction reference', receipt.transactionReference, 18, 107, 160);
  doc.setFillColor(240, 252, 253);
  doc.roundedRect(18, 126, 174, 28, 3, 3, 'F');
  doc.setTextColor(100, 116, 139);
  doc.setFontSize(9);
  doc.text('AMOUNT RECEIVED', 24, 137);
  doc.setTextColor(11, 82, 97);
  doc.setFontSize(20);
  doc.text(rupee.format(receipt.amount), 24, 148);
  field(doc, 'Remaining balance', rupee.format(receipt.remainingBalance || 0), 18, 170);
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('Demo payment receipt. This does not verify a real UPI transaction.', 18, 286);
  doc.save(`${receipt.receiptId}.pdf`);
}
