import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  IndianRupee,
  ReceiptText,
  WalletCards,
  XCircle,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { rupeeWhole } from '@/modules/expenses/utils/expenseHelpers';
import { cn } from '@/utils/cn';

export function ExpenseStats({ stats }) {
  const cards = [
    ['Total Expenses', rupeeWhole.format(stats.totalExpenses), IndianRupee, 'bg-gradient-to-br from-[#0B5261] to-[#17A2B8] text-white shadow-lg shadow-cyan-900/20', 'from-cyan-500/15 to-transparent'],
    ["Today's Expenses", rupeeWhole.format(stats.todayExpenses), CalendarDays, 'bg-gradient-to-br from-sky-500 to-cyan-500 text-white shadow-lg shadow-sky-500/25', 'from-sky-500/15 to-transparent'],
    ["This Month's Expenses", rupeeWhole.format(stats.monthExpenses), ReceiptText, 'bg-gradient-to-br from-teal-500 to-emerald-600 text-white shadow-lg shadow-teal-500/25', 'from-teal-500/15 to-transparent'],
    ['Pending Approval', stats.pendingCount, Clock3, 'bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/25', 'from-amber-500/15 to-transparent'],
    ['Approved / Due', stats.approvedCount, CheckCircle2, 'bg-gradient-to-br from-emerald-500 to-green-500 text-white shadow-lg shadow-emerald-500/25', 'from-emerald-500/15 to-transparent'],
    ['Rejected', stats.rejectedCount, XCircle, 'bg-gradient-to-br from-rose-500 to-red-500 text-white shadow-lg shadow-rose-500/25', 'from-rose-500/15 to-transparent'],
    ['Total Paid Expenses', rupeeWhole.format(stats.totalPaidExpenses), WalletCards, 'bg-gradient-to-br from-indigo-500 to-sky-500 text-white shadow-lg shadow-indigo-500/25', 'from-indigo-500/15 to-transparent'],
  ];

  return (
    <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3 xl:grid-cols-4">
      {cards.map(([label, value, Icon, squircle, aura]) => (
        <Card key={label} variant="interactive" className="group">
          <div
            className={cn(
              'pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-gradient-to-br opacity-75 blur-2xl transition-transform duration-500 group-hover:scale-125',
              aura,
            )}
            aria-hidden="true"
          />
          <CardContent className="relative flex items-center gap-3.5 p-4">
            <span
              className={cn(
                'flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3',
                squircle,
              )}
            >
              <Icon className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/85">
                {label}
              </p>
              <p className="mt-0.5 truncate text-lg font-extrabold tracking-tight text-foreground tabular-nums">
                {value}
              </p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
