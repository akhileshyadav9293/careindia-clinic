import { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Download, Printer, QrCode, ReceiptIndianRupee, WalletCards } from 'lucide-react';
import { format } from 'date-fns';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { InvoiceStatusBadge } from '@/modules/billing/components/InvoiceStatusBadge';
import { PaymentModal } from '@/modules/billing/components/PaymentModal';
import { PaymentStatusBadge } from '@/modules/billing/components/PaymentStatusBadge';
import { PaymentTimeline } from '@/modules/billing/components/PaymentTimeline';
import { UpiQrPaymentModal } from '@/modules/billing/components/UpiQrPaymentModal';
import { downloadInvoicePdf } from '@/modules/billing/services/billingPdfService';
import { rupee } from '@/modules/billing/utils/billingHelpers';
import { useBillingStore } from '@/store/billingStore';
import { useIsAdmin, usePermission } from '@/hooks/usePermission';

export default function InvoiceDetailsPage() {
  const { id } = useParams();
  const invoice = useBillingStore((s) => s.getInvoiceById(id));
  const allPayments = useBillingStore((s) => s.payments);
  const allReceipts = useBillingStore((s) => s.receipts);
  const payments = useMemo(() => allPayments.filter((p) => p.invoiceId === id), [allPayments, id]);
  const receipts = useMemo(() => allReceipts.filter((r) => r.invoiceId === id), [allReceipts, id]);
  const issue = useBillingStore((s) => s.issueDraft);
  const [qr, setQr] = useState(false);
  const [manual, setManual] = useState(false);
  const isAdmin = useIsAdmin();
  const canCollect = usePermission('billing.view');

  if (!invoice) {
    return (
      <Card className="page-enter min-h-96 p-8 text-center">
        <h1 className="text-xl font-bold">Invoice not found</h1>
        <Button asChild className="mt-5">
          <Link to="/billing/invoices">Back</Link>
        </Button>
      </Card>
    );
  }

  const payable = invoice.status !== 'Cancelled' && invoice.status !== 'Paid' && invoice.status !== 'Draft';

  return (
    <section className="page-enter space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row">
        <div className="flex items-start gap-3">
          <Button asChild variant="outline" size="icon">
            <Link to="/billing/invoices" aria-label="Back to invoices">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold sm:text-3xl">{invoice.invoiceId}</h1>
              <InvoiceStatusBadge status={invoice.status} />
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Issued {format(new Date(`${invoice.invoiceDate}T00:00:00`), 'd MMM yyyy')} · Due{' '}
              {format(new Date(`${invoice.dueDate}T00:00:00`), 'd MMM yyyy')}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            Print
          </Button>
          <Button variant="outline" onClick={() => downloadInvoicePdf(invoice)}>
            <Download className="h-4 w-4" />
            Download PDF
          </Button>
          {invoice.status === 'Draft' && isAdmin && (
            <Button
              onClick={() => {
                issue(invoice.id);
                toast.success('Draft issued');
              }}
            >
              Issue invoice
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.4fr_0.6fr]">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase text-muted-foreground">Bill to</p>
                <p className="mt-2 text-lg font-bold">{invoice.patientName}</p>
                <p className="text-sm text-muted-foreground">
                  {invoice.patientCode} · {invoice.patientPhone}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs font-semibold uppercase text-muted-foreground">Doctor</p>
                <p className="mt-2 font-semibold">{invoice.doctorName}</p>
                <p className="text-sm text-muted-foreground">{invoice.specialization}</p>
              </div>
            </div>
            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead className="border-y border-border bg-muted/40 text-[10px] uppercase">
                  <tr>
                    <th className="px-3 py-3">Item</th>
                    <th className="px-3 py-3">Qty</th>
                    <th className="px-3 py-3 text-right">Rate</th>
                    <th className="px-3 py-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {invoice.items.map((item) => (
                    <tr key={item.id}>
                      <td className="px-3 py-3">
                        <p className="font-semibold">{item.name}</p>
                        <p className="text-xs text-muted-foreground">{item.description}</p>
                      </td>
                      <td className="px-3 py-3">{item.quantity}</td>
                      <td className="px-3 py-3 text-right">{rupee.format(item.unitPrice)}</td>
                      <td className="px-3 py-3 text-right font-semibold">
                        {rupee.format(item.quantity * item.unitPrice)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="ml-auto mt-5 max-w-sm space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{rupee.format(invoice.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Discount</span>
                <span>− {rupee.format(invoice.discount)}</span>
              </div>
              <div className="flex justify-between">
                <span>Tax ({invoice.taxRate}%)</span>
                <span>{rupee.format(invoice.taxAmount)}</span>
              </div>
              <div className="flex justify-between border-t border-border pt-3 text-lg font-bold">
                <span>Total</span>
                <span>{rupee.format(invoice.total)}</span>
              </div>
              <div className="flex justify-between text-primary">
                <span>Paid</span>
                <span>{rupee.format(invoice.paidAmount)}</span>
              </div>
              <div className="flex justify-between text-warning">
                <span>Outstanding</span>
                <span>{rupee.format(invoice.outstanding)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <WalletCards className="h-4 w-4 text-primary" />
                Payment progress
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{
                    width: `${invoice.total ? Math.min((invoice.paidAmount / invoice.total) * 100, 100) : 0}%`,
                  }}
                />
              </div>
              <div className="mt-3 flex justify-between text-xs">
                <span>{rupee.format(invoice.paidAmount)} paid</span>
                <span>{rupee.format(invoice.outstanding)} due</span>
              </div>
              {payable && canCollect && (
                <div className="mt-5 grid gap-2">
                  <Button onClick={() => setQr(true)}>
                    <QrCode className="h-4 w-4" />
                    Show Patient QR
                  </Button>
                  <Button variant="outline" onClick={() => setManual(true)}>
                    <CheckCircle2 className="h-4 w-4" />
                    Direct Payment Update
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Linked records</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              {invoice.appointmentId && (
                <Link to={`/appointments/${invoice.appointmentId}`} className="block text-primary">
                  {invoice.appointmentCode}
                </Link>
              )}
              {invoice.consultationId && (
                <Link to={`/consultations/${invoice.consultationId}`} className="block text-primary">
                  {invoice.consultationCode}
                </Link>
              )}
              {invoice.prescriptionId && <p>{invoice.prescriptionId}</p>}
              {!invoice.appointmentId && !invoice.consultationId && (
                <p className="text-muted-foreground">Standalone clinic invoice</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Payment history</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {payments.length ? (
              payments.map((payment) => (
                <Link
                  key={payment.id}
                  to={`/billing/payments/${payment.id}`}
                  className="flex items-center justify-between rounded-lg bg-muted/40 p-3"
                >
                  <div>
                    <p className="text-sm font-semibold">
                      {payment.paymentId} · {payment.method}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {format(new Date(payment.paymentDate), 'd MMM, h:mm a')}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">{rupee.format(payment.amount)}</p>
                    <PaymentStatusBadge status={payment.status} />
                  </div>
                </Link>
              ))
            ) : (
              <p className="py-8 text-center text-sm text-muted-foreground">No payments recorded.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Payment activity</CardTitle>
          </CardHeader>
          <CardContent>
            <PaymentTimeline activities={invoice.activities} />
          </CardContent>
        </Card>
      </div>

      {receipts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ReceiptIndianRupee className="h-4 w-4 text-primary" />
              Receipts
            </CardTitle>
            <CardDescription>Automatically generated for successful payments.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {receipts.map((receipt) => (
              <Button key={receipt.id} asChild variant="outline">
                <Link to={`/billing/receipts/${receipt.id}`}>{receipt.receiptId}</Link>
              </Button>
            ))}
          </CardContent>
        </Card>
      )}

      <UpiQrPaymentModal invoice={qr ? invoice : null} onClose={() => setQr(false)} />
      <PaymentModal invoice={manual ? invoice : null} onClose={() => setManual(false)} />
    </section>
  );
}
