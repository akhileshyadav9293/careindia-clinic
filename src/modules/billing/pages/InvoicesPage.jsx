import { useEffect, useMemo, useState } from 'react';
import { Download, Plus, QrCode, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { PaginatedSlide } from '@/components/ui/PaginatedSlide';
import { Select } from '@/components/ui/Select';
import { CancelInvoiceDialog } from '@/modules/billing/components/CancelInvoiceDialog';
import { InvoiceTable } from '@/modules/billing/components/InvoiceTable';
import { OperatorQrModal } from '@/modules/billing/components/OperatorQrModal';
import { PaymentModal } from '@/modules/billing/components/PaymentModal';
import { UpiQrPaymentModal } from '@/modules/billing/components/UpiQrPaymentModal';
import { invoiceStatuses } from '@/modules/billing/constants/paymentStatuses';
import { PatientPagination } from '@/modules/patients/components/PatientPagination';
import { useBillingStore } from '@/store/billingStore';
import { useIsAdmin, usePermission } from '@/hooks/usePermission';

export default function InvoicesPage() {
  const invoices = useBillingStore((s) => s.invoices);
  const cancel = useBillingStore((s) => s.cancelInvoice);
  const isAdmin = useIsAdmin();
  const canCollect = usePermission('billing.view');

  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [target, setTarget] = useState(null);
  const [qrInvoice, setQrInvoice] = useState(null);
  const [payInvoice, setPayInvoice] = useState(null);
  const [qrDeskOpen, setQrDeskOpen] = useState(false);

  const filtered = useMemo(
    () =>
      invoices
        .filter(
          (item) =>
            (!query ||
              [item.invoiceId, item.patientName, item.patientCode, item.patientPhone].some((v) =>
                v.toLowerCase().includes(query.toLowerCase()),
              )) &&
            (!status || item.status === status) &&
            (!from || item.invoiceDate >= from) &&
            (!to || item.invoiceDate <= to),
        )
        .sort((a, b) => b.invoiceDate.localeCompare(a.invoiceDate)),
    [invoices, query, status, from, to],
  );

  const pages = Math.max(1, Math.ceil(filtered.length / size));
  useEffect(() => {
    if (page > pages) setPage(pages);
  }, [page, pages]);

  const csv = () => {
    const rows = [
      ['Invoice ID', 'Patient', 'Patient ID', 'Date', 'Due', 'Total', 'Paid', 'Outstanding', 'Status'],
      ...filtered.map((x) => [
        x.invoiceId,
        x.patientName,
        x.patientCode,
        x.invoiceDate,
        x.dueDate,
        x.total,
        x.paidAmount,
        x.outstanding,
        x.status,
      ]),
    ];
    const text = rows
      .map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(','))
      .join('\n');
    const link = document.createElement('a');
    link.href = `data:text/csv;charset=utf-8,${encodeURIComponent(text)}`;
    link.download = 'careindia-invoices.csv';
    link.click();
    toast.success(`Exported ${filtered.length} invoices`);
  };

  return (
    <section className="page-enter space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Invoices</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Create, track, show QR, and directly update patient invoice payments.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {canCollect && (
            <Button variant="outline" onClick={() => setQrDeskOpen(true)}>
              <QrCode className="h-4 w-4" />
              Operator QR
            </Button>
          )}
          <Button variant="outline" onClick={csv}>
            <Download className="h-4 w-4" />
            Export
          </Button>
          {isAdmin && (
            <Button asChild>
              <Link to="/billing/invoices/new">
                <Plus className="h-4 w-4" />
                New invoice
              </Link>
            </Button>
          )}
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="grid gap-3 border-b border-border p-4 sm:grid-cols-2 lg:grid-cols-5">
          <label className="relative lg:col-span-2">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search invoice or patient"
              className="pl-9"
            />
          </label>
          <Select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Invoice status">
            <option value="">All statuses</option>
            {invoiceStatuses.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </Select>
          <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} aria-label="Invoice from date" />
          <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} aria-label="Invoice to date" />
        </div>

        <PaginatedSlide page={page}>
          <InvoiceTable
            invoices={filtered.slice((page - 1) * size, page * size)}
            onCancel={isAdmin ? setTarget : undefined}
            onPay={canCollect ? setPayInvoice : undefined}
            onQr={canCollect ? setQrInvoice : undefined}
          />
        </PaginatedSlide>

        <PatientPagination
          page={page}
          pageSize={size}
          total={filtered.length}
          onPageChange={setPage}
          onPageSizeChange={(value) => {
            setSize(value);
            setPage(1);
          }}
        />
      </Card>

      <CancelInvoiceDialog
        invoice={target}
        onClose={() => setTarget(null)}
        onConfirm={(reason) => {
          try {
            cancel(target.id, reason);
            toast.success('Invoice cancelled');
            setTarget(null);
          } catch (error) {
            toast.error(error.message);
          }
        }}
      />
      <UpiQrPaymentModal invoice={qrInvoice} onClose={() => setQrInvoice(null)} />
      <PaymentModal invoice={payInvoice} onClose={() => setPayInvoice(null)} />
      <OperatorQrModal open={qrDeskOpen} onClose={() => setQrDeskOpen(false)} />
    </section>
  );
}
