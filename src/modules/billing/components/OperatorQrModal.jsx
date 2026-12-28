import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { BellRing, CheckCircle2, Copy, QrCode, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { billingConfig } from '@/modules/billing/constants/billingConfig';
import { qrPaymentService } from '@/modules/billing/services/qrPaymentService';
import { rupee } from '@/modules/billing/utils/billingHelpers';
import { useBillingStore } from '@/store/billingStore';

export function OperatorQrModal({ open, onClose, initialInvoiceId = '' }) {
  const titleId = useId();
  const invoiceSelectId = useId();
  const amountInputId = useId();
  const dialogRef = useRef(null);
  const pressedOutsideRef = useRef(false);

  const invoices = useBillingStore((state) => state.invoices);
  const recordDemoQrPayment = useBillingStore((state) => state.recordDemoQrPayment);

  const payableInvoices = useMemo(
    () =>
      invoices
        .filter((item) => !['Paid', 'Cancelled', 'Draft'].includes(item.status) && item.outstanding > 0)
        .sort((a, b) => b.outstanding - a.outstanding),
    [invoices],
  );

  const [selectedInvoiceId, setSelectedInvoiceId] = useState(initialInvoiceId || payableInvoices[0]?.id || '');
  const [amount, setAmount] = useState(0);
  const [busy, setBusy] = useState(false);

  const wasOpenRef = useRef(false);

  const selectedInvoice = useMemo(
    () => payableInvoices.find((item) => item.id === selectedInvoiceId) || payableInvoices[0] || null,
    [payableInvoices, selectedInvoiceId],
  );

  useEffect(() => {
    if (open && !wasOpenRef.current) {
      const target =
        payableInvoices.find((item) => item.id === initialInvoiceId) || payableInvoices[0] || null;
      setSelectedInvoiceId(target?.id || '');
      setAmount(target?.outstanding || 0);
    }
    wasOpenRef.current = open;
  }, [open, initialInvoiceId, payableInvoices]);

  useEffect(() => {
    if (selectedInvoice) {
      setAmount(selectedInvoice.outstanding);
    } else {
      setAmount(0);
    }
  }, [selectedInvoice]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.returnValue = '';
      dialog.close();
    }
  }, [open]);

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

  const qrAttempt = useMemo(() => {
    if (!selectedInvoice) return null;
    const validAmount = Math.min(Number(amount), Number(selectedInvoice.outstanding));
    return validAmount > 0 ? qrPaymentService.createQrPaymentAttempt(selectedInvoice, validAmount) : null;
  }, [amount, selectedInvoice]);

  const genericClinicUpi = useMemo(() => {
    const uri = new URL('upi://pay');
    uri.searchParams.set('pa', billingConfig.demoUpiId);
    uri.searchParams.set('pn', billingConfig.demoPayeeName);
    uri.searchParams.set('cu', 'INR');
    uri.searchParams.set('tn', 'CareIndia Clinic Counter Payment');
    return uri.toString();
  }, []);

  const copyText = async (value, label) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${label} copied`);
    } catch {
      toast.error('Clipboard access is unavailable.');
    }
  };

  const confirmDirectUpdate = async () => {
    if (!selectedInvoice || !qrAttempt) return;
    setBusy(true);
    try {
      recordDemoQrPayment(selectedInvoice.id, { ...qrAttempt, explicitlySimulated: true });
      toast.success(
        `Payment of ${rupee.format(qrAttempt.amount)} updated for ${selectedInvoice.patientName}! Admin & Patient notified.`,
      );
      handleClose();
    } catch (error) {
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
      className="m-auto w-full max-w-xl rounded-2xl border border-border bg-card p-0 text-foreground shadow-2xl backdrop:bg-slate-950/55 backdrop:backdrop-blur-sm"
    >
      {open && (
        <div className="relative p-6">
          <button
            type="button"
            onClick={handleClose}
            className="absolute right-4 top-4 rounded-lg p-1.5 text-muted-foreground hover:bg-muted"
            aria-label="Close operator QR desk"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-3 pr-8">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-mint text-primary">
              <QrCode className="h-5 w-5" />
            </span>
            <div>
              <h1 id={titleId} className="text-lg font-bold">
                Operator Payment QR Desk
              </h1>
              <p className="text-xs text-muted-foreground">
                Show patient QR code at desk and update payment directly once scanned
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-[230px_1fr]">
            <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-white p-4">
              <QRCodeSVG
                value={qrAttempt ? qrAttempt.upiUri : genericClinicUpi}
                size={188}
                fgColor="#0B5261"
                level="M"
                includeMargin
              />
              <p className="mt-2 text-center text-[11px] font-semibold text-dark-green">
                {selectedInvoice ? `${selectedInvoice.invoiceId} · ${rupee.format(amount || 0)}` : billingConfig.clinicName}
              </p>
            </div>

            <div className="space-y-3.5 text-sm">
              {payableInvoices.length > 0 ? (
                <>
                  <div>
                    <label htmlFor={invoiceSelectId} className="mb-1.5 block text-xs font-semibold">
                      Select unpaid patient invoice
                    </label>
                    <Select
                      id={invoiceSelectId}
                      autoFocus
                      value={selectedInvoice?.id || ''}
                      onChange={(event) => setSelectedInvoiceId(event.target.value)}
                    >
                      {payableInvoices.map((inv) => (
                        <option key={inv.id} value={inv.id}>
                          {inv.patientName} ({inv.invoiceId}) · Due {rupee.format(inv.outstanding)}
                        </option>
                      ))}
                    </Select>
                  </div>

                  {selectedInvoice && (
                    <>
                      <div className="rounded-lg bg-muted/50 p-3 text-xs">
                        <p className="font-semibold text-foreground">
                          {selectedInvoice.patientName} · {selectedInvoice.patientCode}
                        </p>
                        <p className="mt-0.5 text-muted-foreground">
                          Phone: {selectedInvoice.patientPhone} · Outstanding:{' '}
                          <strong className="text-primary">{rupee.format(selectedInvoice.outstanding)}</strong>
                        </p>
                      </div>

                      <div>
                        <label htmlFor={amountInputId} className="mb-1.5 block text-xs font-semibold">
                          Payment amount (₹)
                        </label>
                        <Input
                          id={amountInputId}
                          type="number"
                          min="1"
                          max={selectedInvoice.outstanding}
                          step="0.01"
                          value={amount}
                          onChange={(event) => setAmount(Number(event.target.value))}
                        />
                      </div>
                    </>
                  )}
                </>
              ) : (
                <div className="rounded-xl border border-border bg-muted/40 p-4 text-xs text-muted-foreground">
                  All existing invoices are currently settled. Patients can still scan the general clinic UPI QR on the left.
                </div>
              )}

              <button
                type="button"
                onClick={() => copyText(billingConfig.demoUpiId, 'Clinic UPI ID')}
                className="flex w-full items-center justify-between rounded-lg border border-border px-3 py-2 text-left text-xs hover:bg-muted/50"
              >
                <span>
                  <span className="block text-[10px] uppercase text-muted-foreground">Clinic UPI ID</span>
                  <span className="font-semibold">{billingConfig.demoUpiId}</span>
                </span>
                <Copy className="h-3.5 w-3.5 text-primary" />
              </button>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2 rounded-lg border border-primary/15 bg-mint p-3 text-xs text-foreground">
            <BellRing className="h-4 w-4 shrink-0 text-primary" />
            <span>
              When payment is confirmed, the invoice updates directly and messages go to both <strong>Admin</strong> and <strong>Patient</strong>.
            </span>
          </div>

          <div className="mt-5 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={handleClose}>
              Close
            </Button>
            {selectedInvoice && (
              <Button
                type="button"
                onClick={confirmDirectUpdate}
                disabled={busy || !qrAttempt || amount <= 0 || amount > selectedInvoice.outstanding}
              >
                <CheckCircle2 className="h-4 w-4" />
                {busy ? 'Updating...' : `Mark paid & notify (${rupee.format(Math.max(Number(amount) || 0, 0))})`}
              </Button>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
