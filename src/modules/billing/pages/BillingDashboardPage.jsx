import { Plus, QrCode, ReceiptText, Wallet, WalletCards } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { BillingCharts } from '@/modules/billing/components/BillingCharts';
import { BillingStats } from '@/modules/billing/components/BillingStats';
import { OperatorQrModal } from '@/modules/billing/components/OperatorQrModal';
import { RecentBillingActivity } from '@/modules/billing/components/RecentBillingActivity';
import { rupee } from '@/modules/billing/utils/billingHelpers';
import { rupeeWhole } from '@/modules/expenses/utils/expenseHelpers';
import { selectBillingStats, useBillingStore } from '@/store/billingStore';
import { useExpenseStore } from '@/store/expenseStore';
import { useIsAdmin, usePermission } from '@/hooks/usePermission';

export default function BillingDashboardPage() {
  const invoices = useBillingStore((state) => state.invoices);
  const payments = useBillingStore((state) => state.payments);
  const expensePayments = useExpenseStore((state) => state.expensePayments);
  const stats = useMemo(() => selectBillingStats({ invoices, payments }), [invoices, payments]);
  const paidExpensesTotal = useMemo(
    () => expensePayments.reduce((sum, item) => sum + Number(item.amount || 0), 0),
    [expensePayments],
  );
  const netCashFlow = stats.revenue - paidExpensesTotal;
  const isAdmin = useIsAdmin();
  const canCollect = usePermission('billing.view');
  const canViewExpenses = usePermission('expenses.view');
  const [qrDeskOpen, setQrDeskOpen] = useState(false);

  const outstanding = [...invoices]
    .filter((item) => !['Paid', 'Cancelled', 'Draft'].includes(item.status))
    .sort((a, b) => b.outstanding - a.outstanding)
    .slice(0, 5);

  return (
    <section className="page-enter space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Billing & invoices</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Revenue, patient direct payments, operator QR desk and outstanding balances.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {canCollect && (
            <Button variant="outline" onClick={() => setQrDeskOpen(true)}>
              <QrCode className="h-4 w-4" />
              Operator Payment QR
            </Button>
          )}
          <Button asChild variant="outline">
            <Link to="/billing/invoices">
              <ReceiptText className="h-4 w-4" />
              Invoices
            </Link>
          </Button>
          {isAdmin && (
            <Button asChild>
              <Link to="/billing/invoices/new">
                <Plus className="h-4 w-4" />
                New invoice
              </Link>
            </Button>
          )}
        </div>
      </div>

      <BillingStats stats={stats} />

      <Card className="border-primary/15">
        <CardContent className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0B5261] to-[#17A2B8] text-white">
              <Wallet className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Net Demo Cash Flow (Revenue Received − Paid Expenses)
              </p>
              <p className="mt-0.5 text-lg font-extrabold text-foreground">
                {rupeeWhole.format(netCashFlow)}{' '}
                <span className="text-xs font-medium text-muted-foreground">
                  ({rupeeWhole.format(stats.revenue)} inflow − {rupeeWhole.format(paidExpensesTotal)} outflow)
                </span>
              </p>
            </div>
          </div>
          {canViewExpenses && (
            <Button asChild variant="outline" size="sm">
              <Link to="/expenses">Open Expense Dashboard</Link>
            </Button>
          )}
        </CardContent>
      </Card>

      <BillingCharts payments={payments} invoices={invoices} methodDistribution={stats.methodDistribution} />

      <div className="grid gap-6 xl:grid-cols-[1.4fr_0.6fr]">
        <div className="min-w-0">
          <RecentBillingActivity invoices={invoices} payments={payments} />
        </div>
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <WalletCards className="h-5 w-5 text-primary" />
              <CardTitle className="text-base">Outstanding summary</CardTitle>
            </div>
            <CardDescription>Highest remaining balances ready for direct update or QR.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {outstanding.map((item) => (
                <Link
                  key={item.id}
                  to={`/billing/invoices/${item.id}`}
                  className="flex items-center justify-between rounded-lg bg-muted/40 p-3 hover:bg-muted/70"
                >
                  <div>
                    <p className="text-sm font-semibold">{item.patientName}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {item.invoiceId} · {item.status}
                    </p>
                  </div>
                  <p className="text-sm font-bold text-foreground">{rupee.format(item.outstanding)}</p>
                </Link>
              ))}
              {!outstanding.length && (
                <p className="py-4 text-center text-xs text-muted-foreground">No pending dues right now.</p>
              )}
            </div>
            <Button asChild variant="outline" className="mt-4 w-full">
              <Link to="/billing/outstanding">View all dues & collect</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <OperatorQrModal open={qrDeskOpen} onClose={() => setQrDeskOpen(false)} />
    </section>
  );
}
