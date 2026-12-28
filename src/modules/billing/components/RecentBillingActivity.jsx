import { format } from 'date-fns';
import { ArrowRight, ReceiptIndianRupee } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { rupee } from '@/modules/billing/utils/billingHelpers';

export function RecentBillingActivity({ invoices, payments }) {
  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <Card><CardHeader className="flex-row items-start justify-between"><div><CardTitle>Recent transactions</CardTitle><CardDescription>Latest successful and failed demo attempts</CardDescription></div><Link to="/billing/payments" className="text-xs font-semibold text-primary">View all</Link></CardHeader><CardContent className="divide-y divide-border p-0">{[...payments].sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).slice(0,6).map((item)=><Link key={item.id} to={`/billing/payments/${item.id}`} className="flex items-center gap-3 px-6 py-3.5 hover:bg-muted/40"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-mint text-primary"><ReceiptIndianRupee className="h-4 w-4"/></span><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{item.patientName}</p><p className="text-[11px] text-muted-foreground">{item.paymentId} · {item.method} · {item.status}</p></div><div className="text-right"><p className="text-sm font-bold">{rupee.format(item.amount)}</p><p className="text-[10px] text-muted-foreground">{format(new Date(item.createdAt),'d MMM')}</p></div></Link>)}</CardContent></Card>
      <Card><CardHeader className="flex-row items-start justify-between"><div><CardTitle>Recent invoices</CardTitle><CardDescription>Newest billing records</CardDescription></div><Link to="/billing/invoices" className="text-xs font-semibold text-primary">View all</Link></CardHeader><CardContent className="divide-y divide-border p-0">{[...invoices].sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).slice(0,6).map((item)=><Link key={item.id} to={`/billing/invoices/${item.id}`} className="flex items-center gap-3 px-6 py-3.5 hover:bg-muted/40"><div className="min-w-0 flex-1"><p className="text-sm font-semibold">{item.invoiceId} · {item.patientName}</p><p className="text-[11px] text-muted-foreground">{item.status} · Due {format(new Date(`${item.dueDate}T00:00:00`),'d MMM')}</p></div><p className="text-sm font-bold">{rupee.format(item.outstanding)}</p><ArrowRight className="h-4 w-4 text-slate-400"/></Link>)}</CardContent></Card>
    </div>
  );
}
