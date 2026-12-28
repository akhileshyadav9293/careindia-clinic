import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { revenuePeriods } from '@/modules/dashboard/data/dashboardData';
import { ChartPeriodFilter } from './ChartPeriodFilter';

const rupee = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

function compactRupees(value) {
  if (value >= 100000) return `₹${(value / 100000).toFixed(value % 100000 ? 1 : 0)}L`;
  return `₹${Math.round(value / 1000)}K`;
}

function RevenueTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
      <p className="mb-2 text-xs font-bold text-foreground">{label}</p>
      {payload.map((item) => (
        <div key={item.dataKey} className="flex items-center justify-between gap-7 text-xs">
          <span className="flex items-center gap-1.5 text-slate-500">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
            {item.name}
          </span>
          <span className="font-semibold text-foreground">{rupee.format(item.value)}</span>
        </div>
      ))}
    </div>
  );
}

export function RevenueChart({ data, period, onPeriodChange }) {
  return (
    <Card className="min-w-0">
      <CardHeader className="gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <CardTitle>Revenue analytics</CardTitle>
          <CardDescription>Billed revenue and received collections</CardDescription>
        </div>
        <ChartPeriodFilter
          periods={revenuePeriods}
          value={period}
          onChange={onPeriodChange}
          label="Revenue chart period"
        />
      </CardHeader>
      <CardContent className="px-2 pb-5 sm:px-5">
        <div className="h-[300px] w-full" aria-label={`${period} revenue and collection trend`}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 10, left: -8, bottom: 0 }} barGap={3}>
              <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="hsl(var(--border))" />
              <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} dy={8} />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
                tickFormatter={compactRupees}
                width={50}
              />
              <Tooltip content={<RevenueTooltip />} cursor={{ fill: 'hsl(var(--accent))', opacity: 0.65 }} />
              <Legend
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ fontSize: 12, paddingTop: 18, color: 'hsl(var(--muted-foreground))' }}
              />
              <Bar
                dataKey="revenue"
                name="Revenue"
                fill="hsl(var(--primary))"
                radius={[5, 5, 0, 0]}
                maxBarSize={26}
              />
              <Bar
                dataKey="collection"
                name="Collection"
                fill="hsl(var(--success) / 0.55)"
                radius={[5, 5, 0, 0]}
                maxBarSize={26}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
