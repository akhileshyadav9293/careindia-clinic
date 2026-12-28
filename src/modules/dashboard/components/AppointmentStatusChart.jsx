import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';

function StatusTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;

  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg">
      <span className="font-semibold text-foreground">{item.name}</span>
      <span className="ml-3 font-bold" style={{ color: item.color }}>{item.value}</span>
    </div>
  );
}

export function AppointmentStatusChart({ data }) {
  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Appointment status</CardTitle>
        <CardDescription>Today&apos;s visit distribution</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="relative mx-auto h-[190px] max-w-xs">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                innerRadius={62}
                outerRadius={82}
                paddingAngle={3}
                stroke="none"
                animationDuration={600}
              >
                {data.map((item) => (
                  <Cell key={item.name} fill={item.color} />
                ))}
              </Pie>
              <Tooltip content={<StatusTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold text-foreground">{total}</span>
            <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Total visits</span>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-x-5 gap-y-4">
          {data.map((item) => (
            <div key={item.name} className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="truncate text-xs font-medium text-slate-500">{item.name}</span>
              </div>
              <div className="text-right">
                <p className="text-xs font-bold text-foreground">{item.value}</p>
                <p className="text-[10px] text-slate-400">{Math.round((item.value / total) * 100)}%</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
