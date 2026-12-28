import { useMemo, useState } from 'react';
import { jsPDF } from 'jspdf';
import { ArrowLeft, CheckCircle2, Clock3, Plus, Wallet } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { SalaryPaymentModal } from '@/modules/expenses/components/SalaryPaymentModal';
import { SalaryTable } from '@/modules/expenses/components/SalaryTable';
import { rupee, rupeeWhole } from '@/modules/expenses/utils/expenseHelpers';
import { usePermissions } from '@/modules/staff/hooks/usePermissions';
import { useSalaryStore } from '@/store/salaryStore';

function printSalaryReceipt(item) {
  const doc = new jsPDF();
  doc.setTextColor(11, 82, 97);
  doc.setFontSize(18);
  doc.text('CareIndia Clinic — Staff Salary Receipt', 18, 22);
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text('Demo Salary Receipt (Frontend Demonstration Only)', 18, 29);

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  const lines = [
    [`Receipt / Salary ID: ${item.salaryId}`, `Month: ${item.salaryMonth}`],
    [`Staff Name: ${item.staffName}`, `Staff ID: ${item.staffCode}`],
    [`Department: ${item.department}`, `Designation: ${item.designation}`],
    [`Basic Salary: ${rupee.format(item.basicSalary)}`, `Allowances: ${rupee.format(item.allowances)}`],
    [`Deductions: ${rupee.format(item.deductions)}`, `Net Salary Paid: ${rupee.format(item.netSalary)}`],
    [`Payment Date: ${item.paymentDate || '—'}`, `Method: ${item.paymentMethod}`],
  ];
  let y = 48;
  lines.forEach(([left, right]) => {
    doc.text(left, 18, y);
    doc.text(right, 112, y);
    y += 10;
  });
  doc.save(`${item.salaryId}-receipt.pdf`);
  toast.success(`Downloaded salary receipt ${item.salaryId}`);
}

export default function SalaryManagementPage() {
  const salaries = useSalaryStore((state) => state.salaries);
  const { canCreate } = usePermissions();

  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [payTarget, setPayTarget] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return salaries.filter((s) => {
      if (q && ![s.staffName, s.staffCode, s.salaryId].some((v) => v.toLowerCase().includes(q))) {
        return false;
      }
      if (status && s.status !== status) return false;
      return true;
    });
  }, [query, salaries, status]);

  const totalPaid = salaries
    .filter((s) => s.status === 'Paid')
    .reduce((sum, s) => sum + Number(s.netSalary || 0), 0);
  const totalPending = salaries
    .filter((s) => s.status === 'Pending')
    .reduce((sum, s) => sum + Number(s.netSalary || 0), 0);

  return (
    <section className="page-enter space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="flex items-start gap-3">
          <Button asChild variant="outline" size="icon">
            <Link to="/expenses" aria-label="Back to expenses">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl">Staff Salary Management</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Demo monthly salary records, pending payouts, and salary payment receipts.
            </p>
          </div>
        </div>
        {(canCreate('salaries') || canCreate('expenses')) && (
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" />
            Add Salary Record
          </Button>
        )}
      </div>

      <div className="grid gap-3.5 sm:grid-cols-3">
        {[
          ['Total Salary Records', salaries.length, Wallet],
          ['Paid Salaries', rupeeWhole.format(totalPaid), CheckCircle2],
          ['Pending Salaries', rupeeWhole.format(totalPending), Clock3],
        ].map(([label, val, Icon]) => (
          <Card key={label} variant="interactive">
            <CardContent className="flex items-center gap-3.5 p-4">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0B5261] to-[#17A2B8] text-white">
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {label}
                </p>
                <p className="mt-0.5 text-xl font-extrabold">{val}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="overflow-hidden">
        <div className="grid gap-3 border-b border-border p-4 sm:grid-cols-[1fr_200px]">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search staff name, staff ID, or salary ID"
          />
          <Select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter salary status">
            <option value="">All statuses</option>
            <option value="Paid">Paid</option>
            <option value="Pending">Pending</option>
          </Select>
        </div>
        <SalaryTable
          salaries={filtered}
          onPay={setPayTarget}
          onPrintReceipt={printSalaryReceipt}
        />
      </Card>

      <SalaryPaymentModal
        open={createOpen}
        existingRecord={payTarget}
        onClose={() => {
          setCreateOpen(false);
          setPayTarget(null);
        }}
      />
    </section>
  );
}
