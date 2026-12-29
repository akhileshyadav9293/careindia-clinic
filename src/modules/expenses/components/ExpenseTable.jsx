import { Eye, Pencil, ReceiptText, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { formatExpenseDate, rupee } from '@/modules/expenses/utils/expenseHelpers';
import { usePermissions } from '@/modules/staff/hooks/usePermissions';
import { cn } from '@/utils/cn';

const statusStyles = {
  Draft: 'bg-slate-100 text-slate-600',
  'Pending Approval': 'bg-amber-50 text-amber-700',
  Approved: 'bg-sky-50 text-sky-700',
  Rejected: 'bg-red-50 text-danger',
  Paid: 'bg-emerald-50 text-emerald-700',
  'Partially Paid': 'bg-teal-50 text-primary',
  Overdue: 'bg-red-100 text-danger',
};

export function ExpenseTable({ expenses, onDelete }) {
  const { canEdit, canDelete } = usePermissions();

  if (!expenses.length) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center p-8 text-center text-sm text-muted-foreground">
        <ReceiptText className="mb-3 h-9 w-9 text-primary/35" />
        No expense records match your filters.
      </div>
    );
  }

  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[980px] text-left">
          <thead className="border-y border-border bg-muted/50 text-[10px] uppercase text-slate-400">
            <tr>
              <th className="px-4 py-3.5">Expense ID</th>
              <th className="px-4 py-3.5">Title & Vendor</th>
              <th className="px-4 py-3.5">Category</th>
              <th className="px-4 py-3.5">Date</th>
              <th className="px-4 py-3.5">Amount</th>
              <th className="px-4 py-3.5">Paid / Balance</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {expenses.map((item) => {
              const deletable = canDelete('expenses') && item.status !== 'Paid' && item.paidAmount === 0;
              const editable = canEdit('expenses') && item.status !== 'Paid';

              return (
                <tr key={item.id} className="transition-colors hover:bg-muted/40">
                  <td className="px-4 py-4 text-xs font-bold text-primary">{item.expenseId}</td>
                  <td className="px-4 py-4">
                    <Link to={`/expenses/${item.id}`} className="text-sm font-semibold hover:text-primary">
                      {item.title}
                    </Link>
                    <p className="text-[11px] text-muted-foreground">
                      {item.vendorName} · By {item.createdBy}
                    </p>
                  </td>
                  <td className="px-4 py-4 text-xs font-medium">{item.category}</td>
                  <td className="whitespace-nowrap px-4 py-4 text-xs">
                    {formatExpenseDate(item.expenseDate)}
                    <p className="text-[11px] text-muted-foreground">Due {formatExpenseDate(item.dueDate)}</p>
                  </td>
                  <td className="px-4 py-4 text-xs font-bold">{rupee.format(item.amount)}</td>
                  <td className="px-4 py-4 text-xs">
                    <span className="text-emerald-700">{rupee.format(item.paidAmount)}</span>
                    <p className="text-[11px] text-warning">{rupee.format(item.remainingAmount)} left</p>
                  </td>
                  <td className="px-4 py-4">
                    <span
                      className={cn(
                        'whitespace-nowrap inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold',
                        statusStyles[item.status] || 'bg-muted text-muted-foreground',
                      )}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex justify-end gap-1">
                      <Button asChild variant="ghost" size="icon" className="h-8 w-8" title="View details">
                        <Link to={`/expenses/${item.id}`} aria-label={`View ${item.expenseId}`}>
                          <Eye className="h-4 w-4" />
                        </Link>
                      </Button>
                      {editable && (
                        <Button asChild variant="ghost" size="icon" className="h-8 w-8" title="Edit expense">
                          <Link to={`/expenses/${item.id}/edit`} aria-label={`Edit ${item.expenseId}`}>
                            <Pencil className="h-4 w-4" />
                          </Link>
                        </Button>
                      )}
                      {deletable && onDelete && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-danger hover:bg-red-50"
                          onClick={() => onDelete(item)}
                          aria-label={`Delete ${item.expenseId}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="divide-y divide-border md:hidden">
        {expenses.map((item) => (
          <article key={item.id} className="p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-primary">{item.expenseId}</p>
                <Link to={`/expenses/${item.id}`} className="font-semibold">
                  {item.title}
                </Link>
                <p className="text-xs text-muted-foreground">
                  {item.category} · {item.vendorName}
                </p>
              </div>
              <span
                className={cn(
                  'rounded-full px-2.5 py-0.5 text-[10px] font-semibold',
                  statusStyles[item.status] || 'bg-muted',
                )}
              >
                {item.status}
              </span>
            </div>
            <div className="mt-3 flex justify-between text-xs">
              <span>Total: <strong>{rupee.format(item.amount)}</strong></span>
              <span className="text-warning">Due: {rupee.format(item.remainingAmount)}</span>
            </div>
            <Button asChild variant="outline" size="sm" className="mt-3 w-full">
              <Link to={`/expenses/${item.id}`}>View expense</Link>
            </Button>
          </article>
        ))}
      </div>
    </>
  );
}
