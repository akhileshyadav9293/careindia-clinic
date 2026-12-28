import { useEffect, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { EXPENSE_PAYMENT_METHODS } from '@/modules/expenses/data/expenseData';
import { money, rupee } from '@/modules/expenses/utils/expenseHelpers';
import { useExpenseStore } from '@/store/expenseStore';

export function ExpensePaymentModal({ expense, onClose }) {
  const recordPayment = useExpenseStore((state) => state.recordPayment);
  const [amount, setAmount] = useState(expense?.remainingAmount || 0);
  const [paymentMethod, setPaymentMethod] = useState(expense?.paymentMethod || 'Bank Transfer');
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().slice(0, 10));
  const [reference, setReference] = useState('');

  useEffect(() => {
    if (expense) {
      setAmount(expense.remainingAmount);
      setPaymentMethod(expense.paymentMethod || 'Bank Transfer');
      setPaymentDate(new Date().toISOString().slice(0, 10));
      setReference('');
    }
  }, [expense]);

  if (!expense) return null;

  const submit = (event) => {
    event.preventDefault();
    try {
      const result = recordPayment({
        expenseId: expense.id,
        amount: Number(amount),
        paymentMethod,
        paymentDate: `${paymentDate}T12:00:00`,
        reference,
      });
      toast.success(
        `Recorded ${rupee.format(result.payment.amount)} · Status: ${result.expense.status}`,
      );
      onClose();
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 bg-slate-950/45"
        onClick={onClose}
        aria-label="Close expense payment modal"
      />
      <section
        role="dialog"
        aria-modal="true"
        className="relative w-full max-w-md rounded-2xl bg-card p-6 shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-muted-foreground hover:bg-muted"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>

        <h2 className="text-lg font-bold">Record Expense Payment</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          {expense.expenseId} · Remaining balance: <strong>{rupee.format(expense.remainingAmount)}</strong>
        </p>

        <form onSubmit={submit} className="mt-5 space-y-4">
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="exp-pay-amt" className="text-xs font-semibold">
                Payment Amount (₹)
              </label>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setAmount(expense.remainingAmount)}
                  className="rounded bg-mint px-2 py-0.5 text-[10px] font-semibold text-primary"
                >
                  Full
                </button>
                {expense.remainingAmount >= 2 && (
                  <button
                    type="button"
                    onClick={() => setAmount(money(expense.remainingAmount / 2))}
                    className="rounded bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground"
                  >
                    50%
                  </button>
                )}
              </div>
            </div>
            <Input
              id="exp-pay-amt"
              type="number"
              min="1"
              max={expense.remainingAmount}
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
            />
          </div>

          <div>
            <label htmlFor="exp-pay-method" className="mb-1.5 block text-xs font-semibold">
              Payment Method
            </label>
            <Select
              id="exp-pay-method"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
            >
              {EXPENSE_PAYMENT_METHODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <label htmlFor="exp-pay-date" className="mb-1.5 block text-xs font-semibold">
              Payment Date
            </label>
            <Input
              id="exp-pay-date"
              type="date"
              value={paymentDate}
              onChange={(e) => setPaymentDate(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="exp-pay-ref" className="mb-1.5 block text-xs font-semibold">
              Transaction Reference
            </label>
            <Input
              id="exp-pay-ref"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="Optional UTR / cheque / receipt ref"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={amount <= 0 || amount > expense.remainingAmount}>
              <CheckCircle2 className="h-4 w-4" />
              Save Payment
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}
