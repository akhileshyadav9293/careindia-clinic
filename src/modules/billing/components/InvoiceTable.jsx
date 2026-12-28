import { CheckCircle2, Eye, Pencil, QrCode, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { InvoiceStatusBadge } from './InvoiceStatusBadge';
import { formatBillingDate, rupee } from '@/modules/billing/utils/billingHelpers';

export function InvoiceTable({ invoices, onCancel, onPay, onQr }) {
  if (!invoices.length) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center text-sm text-muted-foreground">
        No invoices found.
      </div>
    );
  }

  const isPayable = (item) => !['Paid', 'Cancelled', 'Draft'].includes(item.status) && item.outstanding > 0;

  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[900px] text-left">
          <thead className="border-y border-border bg-muted/50 text-[10px] uppercase text-slate-400">
            <tr>
              <th className="px-4 py-3">Invoice</th>
              <th className="px-4 py-3">Patient</th>
              <th className="px-4 py-3">Doctor</th>
              <th className="px-4 py-3">Dates</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Paid / Due</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {invoices.map((item) => (
              <tr key={item.id} className="hover:bg-muted/40">
                <td className="px-4 py-4 text-xs font-bold text-primary">{item.invoiceId}</td>
                <td className="px-4 py-4">
                  <Link to={`/patients/${item.patientId}`} className="text-sm font-semibold hover:text-primary">
                    {item.patientName}
                  </Link>
                  <p className="text-[11px] text-muted-foreground">{item.patientCode}</p>
                </td>
                <td className="px-4 py-4 text-xs">
                  {item.doctorName}
                  <p className="text-[11px] text-muted-foreground">{item.specialization}</p>
                </td>
                <td className="px-4 py-4 text-xs">
                  {formatBillingDate(`${item.invoiceDate}T00:00:00`)}
                  <p className="text-[11px] text-muted-foreground">
                    Due {formatBillingDate(`${item.dueDate}T00:00:00`)}
                  </p>
                </td>
                <td className="px-4 py-4 text-xs font-semibold">{rupee.format(item.total)}</td>
                <td className="px-4 py-4 text-xs">
                  {rupee.format(item.paidAmount)}
                  <p className="text-[11px] text-warning">{rupee.format(item.outstanding)} due</p>
                </td>
                <td className="px-4 py-4">
                  <InvoiceStatusBadge status={item.status} />
                </td>
                <td className="px-4 py-4">
                  <div className="flex justify-end gap-1">
                    {isPayable(item) && onQr && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-primary hover:bg-mint"
                        onClick={() => onQr(item)}
                        title={`Show QR for ${item.invoiceId}`}
                        aria-label={`Show QR for ${item.invoiceId}`}
                      >
                        <QrCode className="h-4 w-4" />
                      </Button>
                    )}
                    {isPayable(item) && onPay && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-emerald-700 hover:bg-mint"
                        onClick={() => onPay(item)}
                        title={`Update payment for ${item.invoiceId}`}
                        aria-label={`Update payment for ${item.invoiceId}`}
                      >
                        <CheckCircle2 className="h-4 w-4" />
                      </Button>
                    )}
                    <Button asChild variant="ghost" size="icon" className="h-8 w-8">
                      <Link to={`/billing/invoices/${item.id}`} aria-label={`View ${item.invoiceId}`}>
                        <Eye className="h-4 w-4" />
                      </Link>
                    </Button>
                    {item.status === 'Draft' && onCancel && (
                      <Button asChild variant="ghost" size="icon" className="h-8 w-8">
                        <Link to={`/billing/invoices/${item.id}/edit`} aria-label={`Edit ${item.invoiceId}`}>
                          <Pencil className="h-4 w-4" />
                        </Link>
                      </Button>
                    )}
                    {onCancel && item.status !== 'Cancelled' && item.status !== 'Paid' && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-red-600 hover:bg-red-50"
                        onClick={() => onCancel(item)}
                        aria-label={`Cancel ${item.invoiceId}`}
                      >
                        <XCircle className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="divide-y divide-border md:hidden">
        {invoices.map((item) => (
          <article key={item.id} className="p-4">
            <div className="flex justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-primary">{item.invoiceId}</p>
                <Link to={`/billing/invoices/${item.id}`} className="mt-1 block font-semibold">
                  {item.patientName}
                </Link>
              </div>
              <InvoiceStatusBadge status={item.status} />
            </div>
            <div className="mt-3 grid grid-cols-2 text-xs">
              <p>{rupee.format(item.total)}</p>
              <p className="text-right text-warning">{rupee.format(item.outstanding)} due</p>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button asChild variant="outline" size="sm" className="flex-1">
                <Link to={`/billing/invoices/${item.id}`}>View</Link>
              </Button>
              {isPayable(item) && onPay && (
                <Button variant="outline" size="sm" className="flex-1" onClick={() => onPay(item)}>
                  Pay
                </Button>
              )}
              {isPayable(item) && onQr && (
                <Button size="sm" onClick={() => onQr(item)}>
                  <QrCode className="h-3.5 w-3.5" />
                  QR
                </Button>
              )}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
