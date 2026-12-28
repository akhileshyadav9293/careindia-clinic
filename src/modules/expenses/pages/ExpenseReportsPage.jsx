import { useState } from 'react';
import { jsPDF } from 'jspdf';
import { ArrowLeft, Download, FileDown, Printer } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { EXPENSE_PAYMENT_METHODS, EXPENSE_STATUSES } from '@/modules/expenses/data/expenseData';
import { useExpenseReports } from '@/modules/expenses/hooks/useExpenseReports';
import { useExpenses } from '@/modules/expenses/hooks/useExpenses';
import { formatExpenseDate, rupee, rupeeWhole } from '@/modules/expenses/utils/expenseHelpers';
import { usePermissions } from '@/modules/staff/hooks/usePermissions';
import { useExpenseStore } from '@/store/expenseStore';

function downloadReportCsv(items) {
  const headers = ['Expense ID', 'Title', 'Category', 'Date', 'Method', 'Amount', 'Paid', 'Remaining', 'Status', 'Created By'];
  const rows = items.map((e) => [
    e.expenseId,
    e.title,
    e.category,
    e.expenseDate,
    e.paymentMethod,
    e.amount,
    e.paidAmount,
    e.remainingAmount,
    e.status,
    e.createdBy,
  ]);
  const esc = (v) => `"${String(v ?? '').replaceAll('"', '""')}"`;
  const csv = [headers, ...rows].map((r) => r.map(esc).join(',')).join('\n');
  const link = document.createElement('a');
  link.href = `data:text/csv;charset=utf-8,${encodeURIComponent(`\uFEFF${csv}`)}`;
  link.download = 'careindia-expense-report.csv';
  document.body.append(link);
  link.click();
  link.remove();
}

function downloadReportPdf(items, summary, cashFlow) {
  const doc = new jsPDF();
  doc.setTextColor(11, 82, 97);
  doc.setFontSize(18);
  doc.text('CareIndia Clinic — Expense & Cash Flow Report', 14, 18);
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text(`Generated on ${new Date().toLocaleDateString('en-IN')} · Demo Frontend Report`, 14, 24);

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(10);
  doc.text(`Monthly Expenses: ${rupeeWhole.format(summary.monthly)}`, 14, 34);
  doc.text(`Paid Expenses: ${rupeeWhole.format(summary.paid)}`, 80, 34);
  doc.text(`Outstanding: ${rupeeWhole.format(summary.outstanding)}`, 142, 34);
  doc.text(`Revenue Received: ${rupeeWhole.format(cashFlow.totalRevenueReceived)}`, 14, 41);
  doc.text(`Net Demo Cash Flow: ${rupeeWhole.format(cashFlow.netCashFlow)}`, 100, 41);

  let y = 54;
  doc.setFontSize(8);
  doc.setTextColor(11, 82, 97);
  doc.text('ID', 14, y);
  doc.text('TITLE', 36, y);
  doc.text('CATEGORY', 105, y);
  doc.text('AMOUNT', 148, y);
  doc.text('STATUS', 174, y);
  y += 6;

  doc.setTextColor(15, 23, 42);
  items.slice(0, 28).forEach((item) => {
    doc.text(item.expenseId, 14, y);
    doc.text(String(item.title).slice(0, 34), 36, y);
    doc.text(String(item.category).slice(0, 20), 105, y);
    doc.text(rupeeWhole.format(item.amount), 148, y);
    doc.text(item.status, 174, y);
    y += 6.5;
  });

  doc.save('careindia-expense-report.pdf');
}

export default function ExpenseReportsPage() {
  const categories = useExpenseStore((state) => state.categories);
  const { cashFlow } = useExpenses();
  const { canExport, canPrint } = usePermissions();

  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    category: '',
    status: '',
    paymentMethod: '',
    createdBy: '',
  });

  const { filtered, summary } = useExpenseReports(filters);
  const update = (key) => (e) => setFilters((c) => ({ ...c, [key]: e.target.value }));

  return (
    <section className="page-enter space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="flex items-start gap-3">
          <Button asChild variant="outline" size="icon">
            <Link to="/expenses" aria-label="Back to expense dashboard">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl">Expense Reports & Cash Flow</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Daily, weekly, monthly, yearly, and category-wise expense breakdowns.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 print:hidden">
          {canPrint('expenses') && (
            <Button variant="outline" onClick={() => window.print()}>
              <Printer className="h-4 w-4" />
              Print
            </Button>
          )}
          {canExport('expenses') && (
            <>
              <Button
                variant="outline"
                onClick={() => {
                  downloadReportCsv(filtered);
                  toast.success(`Exported ${filtered.length} rows to CSV`);
                }}
              >
                <Download className="h-4 w-4" />
                Export CSV
              </Button>
              <Button
                onClick={() => {
                  downloadReportPdf(filtered, summary, cashFlow);
                  toast.success('Downloaded PDF report');
                }}
              >
                <FileDown className="h-4 w-4" />
                Download PDF
              </Button>
            </>
          )}
        </div>
      </div>

      <Card className="print:hidden">
        <CardContent className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
          <Input type="date" value={filters.startDate} onChange={update('startDate')} aria-label="Start date" />
          <Input type="date" value={filters.endDate} onChange={update('endDate')} aria-label="End date" />
          <Select value={filters.category} onChange={update('category')} aria-label="Category">
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </Select>
          <Select value={filters.status} onChange={update('status')} aria-label="Status">
            <option value="">All statuses</option>
            {EXPENSE_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
          <Select value={filters.paymentMethod} onChange={update('paymentMethod')} aria-label="Payment method">
            <option value="">All methods</option>
            {EXPENSE_PAYMENT_METHODS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </Select>
          <Input value={filters.createdBy} onChange={update('createdBy')} placeholder="Created by..." />
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-3.5 md:grid-cols-4 xl:grid-cols-5">
        {[
          ['Daily Expenses', summary.daily],
          ['Weekly Expenses', summary.weekly],
          ['Monthly Expenses', summary.monthly],
          ['Yearly Expenses', summary.yearly],
          ['Staff Salary', summary.staffSalary],
          ['Doctor Payment', summary.doctorPayment],
          ['Pending Approval', summary.pending],
          ['Paid Expenses', summary.paid],
          ['Outstanding', summary.outstanding],
          ['Net Demo Cash Flow', cashFlow.netCashFlow],
        ].map(([label, val]) => (
          <Card key={label}>
            <CardContent className="p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                {label}
              </p>
              <p className="mt-1 text-lg font-extrabold text-foreground">{rupeeWhole.format(val)}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Category-wise Summary</CardTitle>
            <CardDescription>{summary.categoryTotals.length} categories in current filter</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {summary.categoryTotals.map((cat) => (
              <div key={cat.name} className="flex items-center justify-between rounded-lg bg-muted/40 px-3 py-2 text-xs">
                <span className="font-medium text-foreground">{cat.name}</span>
                <span className="font-bold text-primary">{rupee.format(cat.value)}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle className="text-base">Filtered Expense Ledger ({filtered.length})</CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto p-0">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead className="border-y border-border bg-muted/50 text-[10px] uppercase text-slate-400">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Paid</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.slice(0, 20).map((item) => (
                  <tr key={item.id} className="hover:bg-muted/40">
                    <td className="px-4 py-3 font-bold text-primary">{item.expenseId}</td>
                    <td className="px-4 py-3 font-medium">{item.title}</td>
                    <td className="px-4 py-3">{formatExpenseDate(item.expenseDate)}</td>
                    <td className="px-4 py-3 font-semibold">{rupee.format(item.amount)}</td>
                    <td className="px-4 py-3 text-emerald-700">{rupee.format(item.paidAmount)}</td>
                    <td className="px-4 py-3">{item.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
