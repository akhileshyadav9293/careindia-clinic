import { useState } from 'react';
import { CheckCircle2, Clock3, ShieldCheck, XCircle } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Textarea } from '@/components/ui/Textarea';
import { usePermissions } from '@/modules/staff/hooks/usePermissions';
import { useExpenseStore } from '@/store/expenseStore';

export function ExpenseApprovalPanel({ expense }) {
  const { canApprove } = usePermissions();
  const approveExpense = useExpenseStore((state) => state.approveExpense);
  const rejectExpense = useExpenseStore((state) => state.rejectExpense);

  const [rejectMode, setRejectMode] = useState(false);
  const [reason, setReason] = useState('');

  const allowApproval = canApprove('expenses');
  const canAct = allowApproval && ['Pending Approval', 'Draft', 'Rejected'].includes(expense.status);

  const handleApprove = () => {
    try {
      approveExpense(expense.id);
      toast.success(`${expense.expenseId} approved for payment`);
      setRejectMode(false);
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleReject = () => {
    if (!reason.trim()) {
      toast.error('Please provide a rejection reason.');
      return;
    }
    try {
      rejectExpense(expense.id, reason);
      toast.success(`${expense.expenseId} rejected`);
      setRejectMode(false);
      setReason('');
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <ShieldCheck className="h-4 w-4 text-primary" />
          Approval Workflow
        </CardTitle>
        <CardDescription>
          Only approved expenses are eligible for payment recording.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {expense.rejectionReason && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            <strong>Rejection reason:</strong> {expense.rejectionReason}
          </div>
        )}

        {canAct && (
          <div className="space-y-3 rounded-xl border border-border bg-muted/30 p-3.5">
            {!rejectMode ? (
              <div className="flex flex-wrap gap-2">
                <Button size="sm" onClick={handleApprove}>
                  <CheckCircle2 className="h-4 w-4" />
                  Approve Expense
                </Button>
                <Button variant="destructive" size="sm" onClick={() => setRejectMode(true)}>
                  <XCircle className="h-4 w-4" />
                  Reject
                </Button>
              </div>
            ) : (
              <div className="space-y-2.5">
                <Textarea
                  rows={2}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Enter mandatory rejection reason..."
                />
                <div className="flex gap-2">
                  <Button variant="destructive" size="sm" onClick={handleReject}>
                    Confirm Reject
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setRejectMode(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Approval History
          </p>
          {(expense.approvalHistory || []).map((item) => (
            <div key={item.id} className="flex items-start gap-2.5 text-xs">
              <Clock3 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
              <div>
                <p className="font-semibold text-foreground">
                  {item.action} · {item.by}
                </p>
                {item.note && <p className="text-muted-foreground">{item.note}</p>}
                <p className="text-[10px] text-slate-400">
                  {format(new Date(item.timestamp), 'd MMM yyyy, h:mm a')}
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
