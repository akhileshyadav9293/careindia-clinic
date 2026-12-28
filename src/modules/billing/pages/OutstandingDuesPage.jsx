import { useMemo, useState } from 'react';
import { CheckCircle2, QrCode, Search } from 'lucide-react';
import { differenceInCalendarDays, format } from 'date-fns';
import { Link, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { InvoiceStatusBadge } from '@/modules/billing/components/InvoiceStatusBadge';
import { OperatorQrModal } from '@/modules/billing/components/OperatorQrModal';
import { PaymentModal } from '@/modules/billing/components/PaymentModal';
import { UpiQrPaymentModal } from '@/modules/billing/components/UpiQrPaymentModal';
import { rupee } from '@/modules/billing/utils/billingHelpers';
import { useBillingStore } from '@/store/billingStore';
import { usePermission } from '@/hooks/usePermission';

export default function OutstandingDuesPage() {
  const [searchParams] = useSearchParams();
  const invoices = useBillingStore((s) => s.invoices);
  const [query, setQuery] = useState('');
  const [patient, setPatient] = useState(searchParams.get('patientId') || '');
  const [overdue, setOverdue] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [qr, setQr] = useState(null);
  const [manual, setManual] = useState(null);
  const [qrDeskOpen, setQrDeskOpen] = useState(false);

  const canCollect = usePermission('billing.view');

  const dues = useMemo(
    () =>
      invoices
        .filter(
          (i) =>
            !['Paid', 'Cancelled', 'Draft'].includes(i.status) &&
            (!query ||
              [i.patientName, i.patientCode, i.invoiceId].some((v) =>
                v.toLowerCase().includes(query.toLowerCase()),
              )) &&
            (!patient || i.patientId === patient || i.patientCode === patient) &&
            (!from || i.dueDate >= from) &&
            (!to || i.dueDate <= to) &&
            (!overdue ||
              (overdue === 'Overdue'
                ? differenceInCalendarDays(new Date(), new Date(`${i.dueDate}T00:00:00`)) > 0
                : true)),
        )
        .sort((a, b) => b.outstanding - a.outstanding),
    [invoices, query, patient, overdue, from, to],
  );

  const patients = [...new Map(invoices.map((i) => [i.patientId, { id: i.patientId, name: i.patientName }])).values()];

  return (
    <section className="page-enter space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Outstanding dues</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Show payment QR or directly update patient payments to notify Admin & Patient.
          </p>
        </div>
        {canCollect && (
          <Button variant="outline" onClick={() => setQrDeskOpen(true)}>
            <QrCode className="h-4 w-4" />
            Operator Payment QR
          </Button>
        )}
      </div>

      <Card>
        <CardContent className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-6">
          <label className="relative lg:col-span-2">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              className="pl-9"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search patient or invoice"
            />
          </label>
          <Select value={patient} onChange={(e) => setPatient(e.target.value)}>
            <option value="">All patients</option>
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
          <Select value={overdue} onChange={(e) => setOverdue(e.target.value)}>
            <option value="">All dues</option>
            <option>Overdue</option>
          </Select>
          <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} aria-label="Due from" />
          <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} aria-label="Due to" />
        </CardContent>
      </Card>

      <div className="space-y-3">
        {dues.map((invoice) => {
          const days = Math.max(differenceInCalendarDays(new Date(), new Date(`${invoice.dueDate}T00:00:00`)), 0);
          return (
            <Card key={invoice.id} variant="interactive" className="group">
              <CardContent className="flex flex-col gap-4 p-4 md:flex-row md:items-center">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold">{invoice.patientName}</p>
                    <InvoiceStatusBadge status={invoice.status} />
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {invoice.invoiceId} · {invoice.patientCode} · Due{' '}
                    {format(new Date(`${invoice.dueDate}T00:00:00`), 'd MMM yyyy')}{' '}
                    {days ? `· ${days} days overdue` : ''}
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-5 text-xs">
                  <div>
                    <p className="text-muted-foreground">Invoice</p>
                    <p className="mt-1 font-semibold">{rupee.format(invoice.total)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Paid</p>
                    <p className="mt-1 font-semibold text-primary">{rupee.format(invoice.paidAmount)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Outstanding</p>
                    <p className="mt-1 font-bold text-warning">{rupee.format(invoice.outstanding)}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button asChild variant="outline" size="sm">
                    <Link to={`/billing/invoices/${invoice.id}`}>View</Link>
                  </Button>
                  {canCollect && (
                    <>
                      <Button variant="outline" size="sm" onClick={() => setManual(invoice)}>
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Update payment
                      </Button>
                      <Button size="sm" onClick={() => setQr(invoice)}>
                        <QrCode className="h-3.5 w-3.5" />
                        QR
                      </Button>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
        {!dues.length && (
          <Card>
            <CardContent className="py-14 text-center text-sm text-muted-foreground">
              No outstanding dues.
            </CardContent>
          </Card>
        )}
      </div>

      <UpiQrPaymentModal invoice={qr} onClose={() => setQr(null)} />
      <PaymentModal invoice={manual} onClose={() => setManual(null)} />
      <OperatorQrModal open={qrDeskOpen} onClose={() => setQrDeskOpen(false)} />
    </section>
  );
}
