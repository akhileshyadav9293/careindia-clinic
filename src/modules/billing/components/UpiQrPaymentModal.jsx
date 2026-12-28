import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { BellRing, CheckCircle2, Copy, LoaderCircle, QrCode, ShieldAlert, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { billingConfig } from '@/modules/billing/constants/billingConfig';
import { qrPaymentService } from '@/modules/billing/services/qrPaymentService';
import { rupee } from '@/modules/billing/utils/billingHelpers';
import { useBillingStore } from '@/store/billingStore';
import { invoiceService } from '@/modules/billing/services/invoiceService';

export function UpiQrPaymentModal({ invoice, onClose, onSuccess }) {
  const titleId = useId();
  const amountInputId = useId();
  const dialogRef = useRef(null);
  const pressedOutsideRef = useRef(false);

  const [amount, setAmount] = useState(invoice?.outstanding || 0);
  const [status, setStatus] = useState('Awaiting Payment');
  const [busy, setBusy] = useState(false);
  const record = useBillingStore((s) => s.recordDemoQrPayment);
  const refreshBilling = useBillingStore((state) => state.refreshBilling);
  const openedInvoiceId = useRef(null);

  useEffect(() => {
    if (!invoice) {
      openedInvoiceId.current = null;
      return;
    }
    if (openedInvoiceId.current === invoice.id) return;
    openedInvoiceId.current = invoice.id;
    setAmount(invoice.outstanding);
    setStatus('Awaiting Payment');
    invoiceService.addActivity(invoice.id, 'qr', `${invoice.invoiceId} UPI QR generated`);
    refreshBilling();
  }, [invoice, refreshBilling]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (invoice && !dialog.open) {
      dialog.showModal();
    } else if (!invoice && dialog.open) {
      dialog.returnValue = '';
      dialog.close();
    }
  }, [invoice]);

  const attempt = useMemo(() => {
    if (!invoice) return null;
    const selectedAmount = Math.min(Number(amount), Number(invoice.outstanding));
    return selectedAmount > 0 ? qrPaymentService.createQrPaymentAttempt(invoice, selectedAmount) : null;
  }, [amount, invoice]);

  useEffect(() => {
    if (!attempt) return undefined;
    const expiresIn = Math.max(new Date(attempt.expiresAt).getTime() - Date.now(), 0);
    const timer = window.setTimeout(() => setStatus('Payment Expired'), expiresIn);
    return () => window.clearTimeout(timer);
  }, [attempt]);

  const handleClose = () => {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      dialog.returnValue = '';
      dialog.close();
    }
    onClose?.();
  };

  const isOutside = (event, dialog) => {
    const rect = dialog.getBoundingClientRect();
    return (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    );
  };

  const copy = async (value, label) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${label} copied`);
    } catch {
      toast.error('Clipboard access is unavailable.');
    }
  };

  const confirmQrPayment = async () => {
    if (!attempt || !invoice) return;
    setBusy(true);
    setStatus('Payment Processing');
    invoiceService.addActivity(invoice.id, 'payment-attempt', `Patient UPI QR payment confirmed: ${attempt.reference}`);
    refreshBilling();
    await new Promise((resolve) => setTimeout(resolve, 450));
    try {
      const result = record(invoice.id, { ...attempt, explicitlySimulated: true });
      setStatus('Payment Successful');
      toast.success('Patient QR payment updated! Confirmation sent to Admin & Patient.');
      await new Promise((resolve) => setTimeout(resolve, 350));
      onSuccess?.(result);
      handleClose();
    } catch (error) {
      setStatus('Payment Failed');
      toast.error(error.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      closedby="any"
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = '';
        onClose?.();
      }}
      onPointerDown={(event) => {
        if (!('closedBy' in HTMLDialogElement.prototype) && dialogRef.current) {
          pressedOutsideRef.current = isOutside(event, dialogRef.current);
        }
      }}
      onPointerUp={(event) => {
        if (
          !('closedBy' in HTMLDialogElement.prototype) &&
          dialogRef.current &&
          pressedOutsideRef.current &&
          isOutside(event, dialogRef.current)
        ) {
          handleClose();
        }
      }}
      className="m-auto w-full max-w-lg rounded-2xl border border-border bg-card p-0 text-foreground shadow-2xl backdrop:bg-slate-950/55 backdrop:backdrop-blur-sm"
    >
      {invoice && (
        <div className="relative p-6">
          <button
            type="button"
            onClick={handleClose}
            className="absolute right-4 top-4 rounded-lg p-1.5 text-muted-foreground hover:bg-muted"
            aria-label="Close QR payment"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-3 pr-8">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-mint text-primary">
              <QrCode className="h-5 w-5" />
            </span>
            <div>
              <h1 id={titleId} className="text-lg font-bold">
                Patient UPI QR payment
              </h1>
              <p className="text-xs text-muted-foreground">
                Show this QR to the patient and confirm once paid
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-[220px_1fr]">
            <div className="flex min-h-[220px] items-center justify-center rounded-xl border border-border bg-white p-4">
              {attempt && (
                <QRCodeSVG value={attempt.upiUri} size={184} fgColor="#0B5261" level="M" includeMargin />
              )}
            </div>
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-[11px] uppercase text-muted-foreground">Invoice</p>
                <p className="font-semibold">{invoice.invoiceId}</p>
              </div>
              <div>
                <p className="text-[11px] uppercase text-muted-foreground">Patient</p>
                <p className="font-semibold">{invoice.patientName}</p>
                <p className="text-xs text-muted-foreground">{invoice.patientPhone}</p>
              </div>
              <div>
                <p className="text-[11px] uppercase text-muted-foreground">Outstanding</p>
                <p className="font-bold text-primary">{rupee.format(invoice.outstanding)}</p>
              </div>
              <div>
                <label
                  htmlFor={amountInputId}
                  className="text-[11px] font-semibold uppercase text-muted-foreground"
                >
                  Amount to pay
                </label>
                <Input
                  id={amountInputId}
                  type="number"
                  min="1"
                  max={invoice.outstanding}
                  step="0.01"
                  value={amount}
                  onChange={(event) => setAmount(Number(event.target.value))}
                />
              </div>
            </div>
          </div>

          <div className="mt-4 space-y-2 rounded-xl bg-muted/50 p-3 text-xs">
            <button
              type="button"
              onClick={() => copy(billingConfig.demoUpiId, 'UPI ID')}
              className="flex w-full items-center justify-between gap-2 text-left"
            >
              <span>
                <span className="block text-[10px] uppercase text-muted-foreground">Clinic UPI ID</span>
                {billingConfig.demoUpiId}
              </span>
              <Copy className="h-3.5 w-3.5 text-primary" />
            </button>
            <button
              type="button"
              onClick={() => attempt && copy(attempt.reference, 'Payment reference')}
              className="flex w-full items-center justify-between gap-2 text-left"
            >
              <span className="truncate">
                <span className="block text-[10px] uppercase text-muted-foreground">Payment reference</span>
                {attempt?.reference}
              </span>
              <Copy className="h-3.5 w-3.5 shrink-0 text-primary" />
            </button>
          </div>

          <div className="mt-4 flex items-center gap-2 rounded-lg border border-primary/15 bg-mint p-3 text-xs">
            {busy ? (
              <LoaderCircle className="h-4 w-4 animate-spin text-primary" />
            ) : status === 'Payment Successful' ? (
              <CheckCircle2 className="h-4 w-4 text-primary" />
            ) : (
              <ShieldAlert className="h-4 w-4 text-primary" />
            )}
            <span>
              <strong>{status}</strong> · Closing without confirming keeps the invoice unpaid.
            </span>
          </div>

          <div className="mt-3 flex items-center gap-2 rounded-lg bg-muted/40 px-3 py-2 text-[11px] text-muted-foreground">
            <BellRing className="h-3.5 w-3.5 shrink-0 text-primary" />
            <span>Confirming automatically sends payment receipts/alerts to both Admin and Patient.</span>
          </div>

          <Button
            className="mt-5 w-full"
            onClick={confirmQrPayment}
            disabled={
              busy ||
              amount <= 0 ||
              amount > invoice.outstanding ||
              status === 'Payment Successful' ||
              status === 'Payment Expired'
            }
          >
            {busy ? (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : (
              <CheckCircle2 className="h-4 w-4" />
            )}
            Confirm patient payment ({rupee.format(Math.max(Number(amount) || 0, 0))})
          </Button>
        </div>
      )}
    </dialog>
  );
}
