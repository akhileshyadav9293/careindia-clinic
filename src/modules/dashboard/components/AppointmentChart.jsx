import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { dashboardPeriods } from '@/modules/dashboard/data/dashboardData';
import { ChartPeriodFilter } from './ChartPeriodFilter';

const series = [
  { dataKey: 'confirmed', name: 'Confirmed', color: 'hsl(var(--primary))' },
  { dataKey: 'completed', name: 'Completed', color: 'hsl(var(--success))' },
  { dataKey: 'pending', name: 'Pending', color: 'hsl(var(--warning))' },
];

function AppointmentTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="min-w-40 rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
      <p className="mb-2 text-xs font-bold text-foreground">{label}</p>
      <div className="space-y-1.5">
        {payload.map((item) => (
          <div key={item.dataKey} className="flex items-center justify-between gap-5 text-xs">
            <span className="flex items-center gap-1.5 text-slate-500">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
              {item.name}
            </span>
            <span className="font-semibold text-foreground">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AppointmentChart({ data, period, onPeriodChange }) {
  return (
    <Card className="min-w-0">
      <CardHeader className="gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <CardTitle>Appointment overview</CardTitle>
          <CardDescription>Confirmed, completed and pending visits</CardDescription>
        </div>
        <ChartPeriodFilter
          periods={dashboardPeriods}
          value={period}
          onChange={onPeriodChange}
          label="Appointment chart period"
        />
      </CardHeader>
      <CardContent className="px-2 pb-5 sm:px-5">
        <div className="h-[300px] w-full" aria-label={`Appointment trend for ${period}`}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 14, left: -18, bottom: 0 }}>
              <defs>
                {series.map(({ dataKey, color }) => (
                  <linearGradient key={dataKey} id={`${dataKey}Gradient`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={color} stopOpacity={0.18} />
                    <stop offset="95%" stopColor={color} stopOpacity={0} />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="hsl(var(--border))" />
              <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} dy={8} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} allowDecimals={false} />
              <Tooltip content={<AppointmentTooltip />} cursor={{ stroke: '#CBD5E1', strokeDasharray: '4 4' }} />
              <Legend
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ fontSize: 12, paddingTop: 18, color: 'hsl(var(--muted-foreground))' }}
              />
              {series.map(({ dataKey, name, color }) => (
                <Area
                  key={dataKey}
                  type="monotone"
                  dataKey={dataKey}
                  name={name}
                  stroke={color}
                  strokeWidth={2.2}
                  fill={`url(#${dataKey}Gradient)`}
                  activeDot={{ r: 5, strokeWidth: 3, stroke: '#FFFFFF' }}
                  animationDuration={550}
                />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
