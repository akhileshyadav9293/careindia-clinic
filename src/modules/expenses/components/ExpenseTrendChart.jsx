import { useMemo } from 'react';
import { format } from 'date-fns';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { rupeeWhole } from '@/modules/expenses/utils/expenseHelpers';

export function ExpenseTrendChart({ expenses = [] }) {
  const data = useMemo(() => {
    const grouped = {};
    expenses
      .filter((e) => e.status !== 'Rejected')
      .forEach((e) => {
        const key = (e.expenseDate || '').slice(0, 7);
        if (!key) return;
        grouped[key] = (grouped[key] || 0) + Number(e.amount || 0);
      });

    return Object.entries(grouped)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([monthKey, total]) => ({
        month: format(new Date(`${monthKey}-01T00:00:00`), 'MMM yyyy'),
        total,
      }));
  }, [expenses]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Monthly Expense Trend</CardTitle>
        <CardDescription>Clinic expense totals across recent months</CardDescription>
      </CardHeader>
      <CardContent className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
            <YAxis
              tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
              tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
            />
            <Tooltip
              formatter={(value) => [rupeeWhole.format(value), 'Expenses']}
              contentStyle={{
                borderRadius: '12px',
                border: '1px solid hsl(var(--border))',
                background: 'hsl(var(--card))',
              }}
            />
            <Bar dataKey="total" fill="#17A2B8" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
