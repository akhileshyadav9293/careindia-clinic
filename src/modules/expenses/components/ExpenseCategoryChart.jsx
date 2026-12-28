import { useMemo } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { rupeeWhole } from '@/modules/expenses/utils/expenseHelpers';

const COLORS = ['#0B5261', '#17A2B8', '#0EA5E9', '#10B981', '#F59E0B', '#6366F1'];

export function ExpenseCategoryChart({ expenses = [] }) {
  const data = useMemo(() => {
    const map = {};
    expenses
      .filter((e) => e.status !== 'Rejected')
      .forEach((e) => {
        map[e.category] = (map[e.category] || 0) + Number(e.amount || 0);
      });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  }, [expenses]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Category Distribution</CardTitle>
        <CardDescription>Top expense categories by recorded amount</CardDescription>
      </CardHeader>
      <CardContent className="grid items-center gap-4 sm:grid-cols-[200px_1fr]">
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} dataKey="value" nameKey="name" innerRadius={48} outerRadius={78} paddingAngle={3}>
                {data.map((entry, idx) => (
                  <Cell key={entry.name} fill={COLORS[idx % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(val) => rupeeWhole.format(val)} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="space-y-2">
          {data.map((item, idx) => (
            <div key={item.name} className="flex items-center justify-between gap-2 text-xs">
              <span className="flex items-center gap-2 truncate">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                />
                <span className="truncate font-medium text-foreground">{item.name}</span>
              </span>
              <span className="font-bold text-foreground">{rupeeWhole.format(item.value)}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
