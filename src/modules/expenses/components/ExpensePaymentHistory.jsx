import { format } from 'date-fns';
import { ReceiptIndianRupee } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { rupee } from '@/modules/expenses/utils/expenseHelpers';

export function ExpensePaymentHistory({ payments = [] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <ReceiptIndianRupee className="h-4 w-4 text-primary" />
          Expense Payment History ({payments.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {payments.length ? (
          payments.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-2 rounded-xl bg-muted/40 p-3.5 sm:flex-row sm:items-center"
            >
              <div>
                <p className="text-sm font-semibold text-foreground">
                  {item.paymentId} · {item.paymentMethod}
                </p>
                <p className="text-xs text-muted-foreground">
                  Ref: {item.reference} · Recorded by {item.recordedBy}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  {format(new Date(item.paymentDate), 'd MMM yyyy, h:mm a')}
                </p>
              </div>
              <p className="text-base font-bold text-primary">{rupee.format(item.amount)}</p>
            </div>
          ))
        ) : (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No payments recorded for this expense yet.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
