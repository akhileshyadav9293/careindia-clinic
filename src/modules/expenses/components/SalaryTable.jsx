import { CheckCircle2, Printer } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { rupee } from '@/modules/expenses/utils/expenseHelpers';
import { usePermissions } from '@/modules/staff/hooks/usePermissions';
import { cn } from '@/utils/cn';

export function SalaryTable({ salaries = [], onPay, onPrintReceipt }) {
  const { canEdit, canPrint } = usePermissions();

  if (!salaries.length) {
    return (
      <div className="flex min-h-56 items-center justify-center text-sm text-muted-foreground">
        No salary records found.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[920px] text-left">
        <thead className="border-y border-border bg-muted/50 text-[10px] uppercase text-slate-400">
          <tr>
            <th className="px-4 py-3.5">Salary ID</th>
            <th className="px-4 py-3.5">Staff</th>
            <th className="px-4 py-3.5">Month</th>
            <th className="px-4 py-3.5">Basic</th>
            <th className="px-4 py-3.5">Allowances</th>
            <th className="px-4 py-3.5">Deductions</th>
            <th className="px-4 py-3.5">Net Salary</th>
            <th className="px-4 py-3.5">Status</th>
            <th className="px-4 py-3.5 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {salaries.map((item) => (
            <tr key={item.id} className="transition-colors hover:bg-muted/40">
              <td className="px-4 py-4 text-xs font-bold text-primary">{item.salaryId}</td>
              <td className="px-4 py-4">
                <p className="text-sm font-semibold">{item.staffName}</p>
                <p className="text-[11px] text-muted-foreground">
                  {item.staffCode} · {item.designation}
                </p>
              </td>
              <td className="px-4 py-4 text-xs font-medium">{item.salaryMonth}</td>
              <td className="px-4 py-4 text-xs">{rupee.format(item.basicSalary)}</td>
              <td className="px-4 py-4 text-xs text-emerald-700">+ {rupee.format(item.allowances)}</td>
              <td className="px-4 py-4 text-xs text-danger">− {rupee.format(item.deductions)}</td>
              <td className="px-4 py-4 text-sm font-bold">{rupee.format(item.netSalary)}</td>
              <td className="px-4 py-4">
                <span
                  className={cn(
                    'whitespace-nowrap inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold',
                    item.status === 'Paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700',
                  )}
                >
                  {item.status}
                </span>
              </td>
              <td className="px-4 py-4 text-right">
                <div className="flex justify-end gap-1.5">
                  {item.status === 'Pending' && (canEdit('salaries') || canEdit('expenses')) && (
                    <Button size="sm" variant="outline" onClick={() => onPay(item)}>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Pay
                    </Button>
                  )}
                  {item.status === 'Paid' && (canPrint('salaries') || canPrint('expenses')) && (
                    <Button size="sm" variant="ghost" onClick={() => onPrintReceipt(item)}>
                      <Printer className="h-3.5 w-3.5" />
                      Receipt
                    </Button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
