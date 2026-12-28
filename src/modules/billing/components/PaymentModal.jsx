import { useEffect, useId, useRef, useState } from 'react';
import { BellRing, CheckCircle2, X } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { paymentMethods } from '@/modules/billing/constants/paymentMethods';
import { money, rupee } from '@/modules/billing/utils/billingHelpers';
import { useBillingStore } from '@/store/billingStore';

export function PaymentModal({ invoice, onClose, onSuccess }) {
  const titleId = useId();
  const amountId = useId();
  const methodId = useId();
  const referenceId = useId();
  const notesId = useId();
  const dialogRef = useRef(null);
  const pressedOutsideRef = useRef(false);

  const [amount, setAmount] = useState(invoice?.outstanding || 0);
  const [method, setMethod] = useState('Cash');
  const [reference, setReference] = useState('');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const record = useBillingStore((s) => s.recordPayment);

  useEffect(() => {
    if (invoice) {
      setAmount(invoice.outstanding);
      setMethod('Cash');
      setReference('');
      setNotes('');
      setErrorMsg('');
    }
  }, [invoice]);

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

  const submit = (event) => {
    event.preventDefault();
    if (!invoice) return;
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0 || numericAmount > invoice.outstanding) {
      setErrorMsg(`Enter an amount between ₹1 and ${rupee.format(invoice.outstanding)}.`);
      return;
    }
    try {
      const result = record({
        invoiceId: invoice.id,
        amount: numericAmount,
        method,
        reference: reference.trim() || undefined,
        notes: notes.trim(),
        status: 'Successful',
        source: method === 'UPI QR' ? 'Direct QR Update' : 'Direct Patient Update',
      });
      toast.success('Payment updated directly! Confirmation sent to Admin & Patient.');
      onSuccess?.(result);
      handleClose();
    } catch (error) {
      setErrorMsg(error.message);
      toast.error(error.message);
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
      className="m-auto w-full max-w-md rounded-2xl border border-border bg-card p-0 text-foreground shadow-2xl backdrop:bg-slate-950/50 backdrop:backdrop-blur-sm"
    >
      {invoice && (
        <form onSubmit={submit} className="relative p-6" noValidate>
          <button
            type="button"
            onClick={handleClose}
            className="absolute right-4 top-4 rounded-lg p-1.5 text-muted-foreground hover:bg-muted"
            aria-label="Close payment form"
          >
            <X className="h-4 w-4" />
          </button>

          <h1 id={titleId} className="pr-8 text-lg font-bold">
            Direct patient payment update
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {invoice.invoiceId} · {invoice.patientName} · Due {rupee.format(invoice.outstanding)}
          </p>

          <div className="mt-4 flex items-start gap-2 rounded-xl border border-primary/15 bg-mint p-3 text-xs text-foreground">
            <BellRing className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <span>
              Direct update immediately marks this patient&apos;s payment as paid and sends confirmation messages to both <strong>Admin</strong> and <strong>{invoice.patientName}</strong>.
            </span>
          </div>

          <div className="mt-4 space-y-4">
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label htmlFor={amountId} className="text-xs font-semibold">
                  Amount paid by patient (₹)
                </label>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setAmount(invoice.outstanding);
                      setErrorMsg('');
                    }}
                    className="rounded-md bg-mint px-2 py-0.5 text-[11px] font-semibold text-primary hover:bg-primary hover:text-primary-foreground"
                  >
                    Full ({rupee.format(invoice.outstanding)})
                  </button>
                  {invoice.outstanding >= 2 && (
                    <button
                      type="button"
                      onClick={() => {
                        setAmount(money(invoice.outstanding / 2));
                        setErrorMsg('');
                      }}
                      className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground hover:text-foreground"
                    >
                      50%
                    </button>
                  )}
                </div>
              </div>
              <Input
                id={amountId}
                type="number"
                min="1"
                max={invoice.outstanding}
                step="0.01"
                autoFocus
                value={amount}
                aria-invalid={Boolean(errorMsg)}
                onChange={(event) => {
                  setAmount(Number(event.target.value));
                  if (errorMsg) setErrorMsg('');
                }}
              />
              {errorMsg && <p className="mt-1 text-xs font-medium text-red-600">{errorMsg}</p>}
            </div>

            <div>
              <label htmlFor={methodId} className="mb-1.5 block text-xs font-semibold">
                Payment method
              </label>
              <Select id={methodId} value={method} onChange={(event) => setMethod(event.target.value)}>
                {paymentMethods.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label htmlFor={referenceId} className="mb-1.5 block text-xs font-semibold">
                Transaction reference (optional)
              </label>
              <Input
                id={referenceId}
                value={reference}
                onChange={(event) => setReference(event.target.value)}
                placeholder="Auto-generated if left blank"
              />
            </div>

            <div>
              <label htmlFor={notesId} className="mb-1.5 block text-xs font-semibold">
                Payment notes (optional)
              </label>
              <Textarea
                id={notesId}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="e.g. Paid directly by patient at counter"
              />
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit">
              <CheckCircle2 className="h-4 w-4" />
              Update payment ({rupee.format(Math.max(Number(amount) || 0, 0))})
            </Button>
          </div>
        </form>
      )}
    </dialog>
  );
}
