import { Plus, ReceiptText, WalletCards } from 'lucide-react';
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { BillingCharts } from '@/modules/billing/components/BillingCharts';
import { BillingStats } from '@/modules/billing/components/BillingStats';
import { RecentBillingActivity } from '@/modules/billing/components/RecentBillingActivity';
import { rupee } from '@/modules/billing/utils/billingHelpers';
import { selectBillingStats, useBillingStore } from '@/store/billingStore';
import { useIsAdmin } from '@/hooks/usePermission';

export default function BillingDashboardPage() {
  const invoices = useBillingStore((state) => state.invoices);
  const payments = useBillingStore((state) => state.payments);
  const stats = useMemo(() => selectBillingStats({ invoices, payments }), [invoices, payments]);
  const isAdmin=useIsAdmin();
  const outstanding = [...invoices].filter((item) => !['Paid', 'Cancelled', 'Draft'].includes(item.status)).sort((a,b) => b.outstanding - a.outstanding).slice(0, 5);
  return (
    <section className="page-enter space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start"><div><h1 className="text-2xl font-bold sm:text-3xl">Billing & invoices</h1><p className="mt-1 text-sm text-muted-foreground">Revenue, payments, invoices and outstanding balances.</p></div><div className="flex gap-2"><Button asChild variant="outline"><Link to="/billing/invoices"><ReceiptText className="h-4 w-4"/>Invoices</Link></Button>{isAdmin&&<Button asChild><Link to="/billing/invoices/new"><Plus className="h-4 w-4"/>New invoice</Link></Button>}</div></div>
      <BillingStats stats={stats}/>
      <BillingCharts payments={payments} invoices={invoices} methodDistribution={stats.methodDistribution}/>
      <div className="grid gap-6 xl:grid-cols-[1.4fr_0.6fr]"><div className="min-w-0"><RecentBillingActivity invoices={invoices} payments={payments}/></div><Card><CardHeader><div className="flex items-center gap-2"><WalletCards className="h-5 w-5 text-primary"/><CardTitle className="text-base">Outstanding summary</CardTitle></div><CardDescription>Highest remaining balances requiring follow-up.</CardDescription></CardHeader><CardContent><div className="space-y-3">{outstanding.map((item)=><Link key={item.id} to={`/billing/invoices/${item.id}`} className="flex items-center justify-between rounded-lg bg-muted/40 p-3"><div><p className="text-sm font-semibold">{item.patientName}</p><p className="text-[11px] text-muted-foreground">{item.invoiceId} · {item.status}</p></div><p className="text-sm font-bold text-foreground">{rupee.format(item.outstanding)}</p></Link>)}</div><Button asChild variant="outline" className="mt-4 w-full"><Link to="/billing/outstanding">View all dues</Link></Button></CardContent></Card></div>
    </section>
  );
}
