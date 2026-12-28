import { useMemo, useState } from 'react';
import { ArrowLeft, CreditCard, FileText, Pencil, WalletCards } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { ExpenseApprovalPanel } from '@/modules/expenses/components/ExpenseApprovalPanel';
import { ExpensePaymentHistory } from '@/modules/expenses/components/ExpensePaymentHistory';
import { ExpensePaymentModal } from '@/modules/expenses/components/ExpensePaymentModal';
import { formatExpenseDate, rupee } from '@/modules/expenses/utils/expenseHelpers';
import { usePermissions } from '@/modules/staff/hooks/usePermissions';
import { useExpenseStore } from '@/store/expenseStore';

export default function ExpenseDetailsPage() {
  const { id } = useParams();
  const expense = useExpenseStore((state) => state.getExpenseById(id));
  const allPayments = useExpenseStore((state) => state.expensePayments);
  const { canEdit } = usePermissions();
  const [payOpen, setPayOpen] = useState(false);

  const payments = useMemo(
    () => (expense ? allPayments.filter((p) => p.expenseId === expense.id) : []),
    [allPayments, expense],
  );

  if (!expense) {
    return (
      <Card className="page-enter flex min-h-80 flex-col items-center justify-center p-8 text-center">
        <h1 className="text-xl font-bold">Expense record not found</h1>
        <Button asChild className="mt-4">
          <Link to="/expenses/list">Back to expenses</Link>
        </Button>
      </Card>
    );
  }

  const canRecordPayment =
    (canEdit('expenses') || canEdit('payments')) &&
    ['Approved', 'Partially Paid', 'Overdue'].includes(expense.status) &&
    expense.remainingAmount > 0;

  return (
    <section className="page-enter space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="flex items-start gap-3">
          <Button asChild variant="outline" size="icon">
            <Link to="/expenses/list" aria-label="Back to expenses">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold sm:text-3xl">{expense.expenseId}</h1>
              <span className="rounded-full bg-mint px-3 py-1 text-xs font-bold text-primary">
                {expense.status}
              </span>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {expense.title} · {expense.category}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {canEdit('expenses') && expense.status !== 'Paid' && (
            <Button asChild variant="outline">
              <Link to={`/expenses/${expense.id}/edit`}>
                <Pencil className="h-4 w-4" />
                Edit
              </Link>
            </Button>
          )}
          {canRecordPayment && (
            <Button onClick={() => setPayOpen(true)}>
              <CreditCard className="h-4 w-4" />
              Record Payment
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.35fr_0.65fr]">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Expense Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[
                ['Vendor / Payee', expense.vendorName],
                ['Category', expense.category],
                ['Expense Date', formatExpenseDate(expense.expenseDate)],
                ['Payment Due Date', formatExpenseDate(expense.dueDate)],
                ['Payment Method', expense.paymentMethod],
                ['Reference Number', expense.referenceNumber || '—'],
                ['Created By', expense.createdBy],
                ['Description', expense.description || '—'],
                ['Notes', expense.notes || '—'],
              ].map(([label, val]) => (
                <div key={label}>
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    {label}
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-foreground">{val}</dd>
                </div>
              ))}
            </dl>

            {expense.attachmentName && (
              <div className="mt-6 flex items-center gap-2 rounded-xl border border-border bg-muted/40 p-3 text-xs">
                <FileText className="h-4 w-4 text-primary" />
                <span>
                  Demo Bill Attachment: <strong>{expense.attachmentName}</strong>
                </span>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <WalletCards className="h-4 w-4 text-primary" />
                Payment Progress
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{
                    width: `${expense.amount ? Math.min((expense.paidAmount / expense.amount) * 100, 100) : 0}%`,
                  }}
                />
              </div>
              <dl className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Amount</span>
                  <strong>{rupee.format(expense.amount)}</strong>
                </div>
                <div className="flex justify-between text-emerald-700">
                  <span>Paid Amount</span>
                  <strong>{rupee.format(expense.paidAmount)}</strong>
                </div>
                <div className="flex justify-between text-warning">
                  <span>Remaining Balance</span>
                  <strong>{rupee.format(expense.remainingAmount)}</strong>
                </div>
              </dl>
            </CardContent>
          </Card>

          <ExpenseApprovalPanel expense={expense} />
        </div>
      </div>

      <ExpensePaymentHistory payments={payments} />

      <ExpensePaymentModal expense={payOpen ? expense : null} onClose={() => setPayOpen(false)} />
    </section>
  );
}
