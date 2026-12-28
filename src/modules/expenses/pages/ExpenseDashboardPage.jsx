import {
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  FolderCog,
  Landmark,
  Plus,
  ReceiptText,
  Users,
  Wallet,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { ExpenseCategoryChart } from '@/modules/expenses/components/ExpenseCategoryChart';
import { ExpenseStats } from '@/modules/expenses/components/ExpenseStats';
import { ExpenseTrendChart } from '@/modules/expenses/components/ExpenseTrendChart';
import { useExpenses } from '@/modules/expenses/hooks/useExpenses';
import { formatExpenseDate, rupeeWhole } from '@/modules/expenses/utils/expenseHelpers';
import { usePermissions } from '@/modules/staff/hooks/usePermissions';
import { useExpenseStore } from '@/store/expenseStore';

export default function ExpenseDashboardPage() {
  const { expenses, stats, cashFlow } = useExpenses();
  const approveExpense = useExpenseStore((state) => state.approveExpense);
  const { canApprove, canCreate, canView } = usePermissions();

  const pendingApprovals = expenses.filter((e) => e.status === 'Pending Approval').slice(0, 5);
  const recentExpenses = [...expenses]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5);

  const highestCategories = Object.entries(
    expenses
      .filter((e) => e.status !== 'Rejected')
      .reduce((acc, e) => {
        acc[e.category] = (acc[e.category] || 0) + Number(e.amount || 0);
        return acc;
      }, {}),
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <section className="page-enter space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Expense Management</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track clinic expenses, approval workflows, staff salaries, and demo cash flow.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link to="/expenses/list">
              <ReceiptText className="h-4 w-4" />
              All Expenses
            </Link>
          </Button>
          {canView('salaries') && (
            <Button asChild variant="outline">
              <Link to="/expenses/salaries">
                <Users className="h-4 w-4" />
                Salaries
              </Link>
            </Button>
          )}
          <Button asChild variant="outline">
            <Link to="/expenses/categories">
              <FolderCog className="h-4 w-4" />
              Categories
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/expenses/reports">Reports</Link>
          </Button>
          {canCreate('expenses') && (
            <Button asChild>
              <Link to="/expenses/new">
                <Plus className="h-4 w-4" />
                Add Expense
              </Link>
            </Button>
          )}
        </div>
      </div>

      <ExpenseStats stats={stats} />

      <Card className="overflow-hidden border-primary/20">
        <CardHeader className="border-b border-border bg-gradient-to-r from-mint/70 via-card to-card">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5">
              <Landmark className="h-5 w-5 text-primary" />
              <div>
                <CardTitle className="text-base">Clinic Cash Flow Integration (Billing + Expenses)</CardTitle>
                <CardDescription>
                  Demo cash flow = Actual recorded revenue payments − Actual recorded expense payments.
                </CardDescription>
              </div>
            </div>
            <span className="rounded-full bg-muted px-3 py-1 text-[10px] font-semibold uppercase text-muted-foreground">
              Demo cash flow · Not audited profit
            </span>
          </div>
        </CardHeader>
        <CardContent className="grid gap-4 pt-5 sm:grid-cols-3">
          <div className="rounded-2xl border border-border/70 bg-emerald-50/40 p-4 dark:bg-emerald-950/20">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
              <ArrowUpRight className="h-4 w-4" />
              Total Revenue Received
            </p>
            <p className="mt-1.5 text-2xl font-extrabold text-foreground">
              {rupeeWhole.format(cashFlow.totalRevenueReceived)}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">From recorded successful patient payments</p>
          </div>

          <div className="rounded-2xl border border-border/70 bg-amber-50/40 p-4 dark:bg-amber-950/20">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-700">
              <ArrowDownRight className="h-4 w-4" />
              Total Expenses Paid
            </p>
            <p className="mt-1.5 text-2xl font-extrabold text-foreground">
              {rupeeWhole.format(cashFlow.totalExpensesPaid)}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">Excludes unpaid & pending expenses</p>
          </div>

          <div className="rounded-2xl border border-primary/20 bg-mint/50 p-4">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-primary">
              <Wallet className="h-4 w-4" />
              Net Demo Cash Flow
            </p>
            <p className="mt-1.5 text-2xl font-extrabold text-foreground">
              {rupeeWhole.format(cashFlow.netCashFlow)}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">Actual cash inflow minus outflow</p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 xl:grid-cols-2">
        <ExpenseTrendChart expenses={expenses} />
        <ExpenseCategoryChart expenses={expenses} />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Pending Approvals ({pendingApprovals.length})</CardTitle>
              <CardDescription>Expenses waiting for Admin review</CardDescription>
            </div>
            <Link to="/expenses/list" className="text-xs font-semibold text-primary">
              View all
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {pendingApprovals.length ? (
              pendingApprovals.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-2 rounded-xl bg-muted/40 p-3">
                  <div className="min-w-0">
                    <Link to={`/expenses/${item.id}`} className="block truncate text-sm font-semibold hover:text-primary">
                      {item.title}
                    </Link>
                    <p className="text-[11px] text-muted-foreground">
                      {item.expenseId} · {rupeeWhole.format(item.amount)}
                    </p>
                  </div>
                  {canApprove('expenses') ? (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        approveExpense(item.id);
                        toast.success(`${item.expenseId} approved`);
                      }}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Approve
                    </Button>
                  ) : (
                    <Button asChild size="sm" variant="ghost">
                      <Link to={`/expenses/${item.id}`}>View</Link>
                    </Button>
                  )}
                </div>
              ))
            ) : (
              <p className="py-8 text-center text-xs text-muted-foreground">No pending approvals.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Highest Expense Categories</CardTitle>
            <CardDescription>Top clinic spending areas</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {highestCategories.map(([cat, total]) => (
              <div key={cat} className="flex items-center justify-between rounded-xl bg-muted/40 p-3 text-sm">
                <span className="font-medium text-foreground">{cat}</span>
                <span className="font-bold text-primary">{rupeeWhole.format(total)}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Recent Expenses</CardTitle>
              <CardDescription>Latest recorded entries</CardDescription>
            </div>
            <Link to="/expenses/list" className="text-xs font-semibold text-primary">
              View all
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentExpenses.map((item) => (
              <Link
                key={item.id}
                to={`/expenses/${item.id}`}
                className="flex items-center justify-between gap-2 rounded-xl bg-muted/40 p-3 hover:bg-muted/70"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{item.title}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {formatExpenseDate(item.expenseDate)} · {item.status}
                  </p>
                </div>
                <span className="text-sm font-bold">{rupeeWhole.format(item.amount)}</span>
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
