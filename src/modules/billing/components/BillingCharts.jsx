import { useMemo } from 'react';
import { format, startOfMonth, subDays, subMonths } from 'date-fns';
import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { rupee } from '@/modules/billing/utils/billingHelpers';

const colors = ['hsl(var(--primary))', 'hsl(var(--success))', 'hsl(var(--warning))', 'hsl(188 65% 52%)', 'hsl(var(--danger))', 'hsl(var(--muted-foreground))'];

function AmountTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return <div className="rounded-lg border border-border bg-card p-3 text-xs shadow-lg"><p className="font-semibold">{label || payload[0].name}</p><p className="mt-1 font-bold text-primary">{rupee.format(payload[0].value)}</p></div>;
}

export function BillingCharts({ payments, invoices, methodDistribution }) {
  const revenueData = useMemo(() => Array.from({ length: 14 }, (_, index) => {
    const date = subDays(new Date(), 13 - index);
    const key = format(date, 'yyyy-MM-dd');
    return {
      label: format(date, 'd MMM'),
      revenue: payments.filter((item) => item.status === 'Successful' && item.paymentDate.slice(0, 10) === key).reduce((sum, item) => sum + item.amount, 0),
    };
  }), [payments]);
  const statusData = [
    { name: 'Paid', value: invoices.filter((item) => item.status === 'Paid').length },
    { name: 'Partially Paid', value: invoices.filter((item) => item.status === 'Partially Paid').length },
    { name: 'Unpaid', value: invoices.filter((item) => item.status === 'Unpaid').length },
    { name: 'Overdue', value: invoices.filter((item) => item.status === 'Overdue').length },
  ].filter((item) => item.value);
  const monthlyData = Array.from({ length: 6 }, (_, index) => {
    const start = startOfMonth(subMonths(new Date(), 5 - index));
    const end = startOfMonth(subMonths(start, -1));
    return {
      label: format(start, 'MMM'),
      revenue: payments.filter((item) => {
        const date = new Date(item.paymentDate);
        return item.status === 'Successful' && date >= start && date < end;
      }).reduce((sum, item) => sum + item.amount, 0),
    };
  });

  return (
    <section className="grid gap-6 xl:grid-cols-2">
      <Card className="min-w-0">
        <CardHeader><CardTitle>Revenue overview</CardTitle><CardDescription>Actual successful payments over the last 14 days</CardDescription></CardHeader>
        <CardContent className="px-2 sm:px-5"><div className="h-72"><ResponsiveContainer><AreaChart data={revenueData} margin={{ left: -5, right: 10 }}><defs><linearGradient id="billingRevenue" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.25}/><stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="hsl(var(--border))" strokeDasharray="4 4" vertical={false}/><XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }}/><YAxis axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} tickFormatter={(value) => `₹${Math.round(value / 1000)}K`}/><Tooltip content={<AmountTooltip/>}/><Area type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" strokeWidth={2.5} fill="url(#billingRevenue)"/></AreaChart></ResponsiveContainer></div></CardContent>
      </Card>
      <div className="grid gap-6 sm:grid-cols-2">
        <Card><CardHeader><CardTitle className="text-base">Payment methods</CardTitle></CardHeader><CardContent><div className="relative h-48"><ResponsiveContainer><PieChart><Pie data={methodDistribution} dataKey="value" innerRadius={50} outerRadius={72} paddingAngle={2} stroke="none">{methodDistribution.map((item, index) => <Cell key={item.name} fill={colors[index % colors.length]}/>)}</Pie><Tooltip content={<AmountTooltip/>}/></PieChart></ResponsiveContainer><div className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs font-semibold text-muted-foreground">Collections</div></div><div className="space-y-2">{methodDistribution.slice(0, 5).map((item,index)=><div key={item.name} className="flex items-center justify-between text-[11px]"><span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full" style={{background:colors[index%colors.length]}}/>{item.name}</span><span className="font-semibold">{rupee.format(item.value)}</span></div>)}</div></CardContent></Card>
        <Card><CardHeader><CardTitle className="text-base">Invoice status</CardTitle></CardHeader><CardContent><div className="h-48"><ResponsiveContainer><PieChart><Pie data={statusData} dataKey="value" innerRadius={50} outerRadius={72} paddingAngle={3} stroke="none">{statusData.map((item,index)=><Cell key={item.name} fill={colors[index%colors.length]}/>)}</Pie><Tooltip/></PieChart></ResponsiveContainer></div><div className="space-y-2">{statusData.map((item,index)=><div key={item.name} className="flex items-center justify-between text-[11px]"><span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full" style={{background:colors[index%colors.length]}}/>{item.name}</span><span className="font-bold">{item.value}</span></div>)}</div></CardContent></Card>
      </div>
      <Card className="xl:col-span-2">
        <CardHeader><CardTitle className="text-base">Monthly collection trends</CardTitle><CardDescription>Successful demo collections grouped by month</CardDescription></CardHeader>
        <CardContent><div className="grid grid-cols-6 gap-2">{monthlyData.map((item) => <div key={item.label} className="rounded-lg bg-muted/40 p-3 text-center"><p className="text-[10px] font-semibold uppercase text-muted-foreground">{item.label}</p><p className="mt-1 truncate text-xs font-bold text-primary sm:text-sm">{rupee.format(item.revenue)}</p></div>)}</div></CardContent>
      </Card>
    </section>
  );
}
