import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Download, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PaginatedSlide } from '@/components/ui/PaginatedSlide';
import { ExpenseFilters } from '@/modules/expenses/components/ExpenseFilters';
import { ExpenseTable } from '@/modules/expenses/components/ExpenseTable';
import { PatientPagination } from '@/modules/patients/components/PatientPagination';
import { usePermissions } from '@/modules/staff/hooks/usePermissions';
import { useExpenseStore } from '@/store/expenseStore';

const initialFilters = {
  query: '',
  startDate: '',
  endDate: '',
  category: '',
  status: '',
  paymentMethod: '',
};

function exportCsv(items) {
  const headers = ['Expense ID', 'Title', 'Category', 'Vendor', 'Date', 'Due Date', 'Amount', 'Paid', 'Remaining', 'Status', 'Created By'];
  const rows = items.map((e) => [
    e.expenseId,
    e.title,
    e.category,
    e.vendorName,
    e.expenseDate,
    e.dueDate,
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
  link.download = 'careindia-expenses.csv';
  document.body.append(link);
  link.click();
  link.remove();
}

export default function ExpensesPage() {
  const expenses = useExpenseStore((state) => state.expenses);
  const categories = useExpenseStore((state) => state.categories);
  const deleteExpense = useExpenseStore((state) => state.deleteExpense);
  const { canCreate, canExport } = usePermissions();

  const [filters, setFilters] = useState(initialFilters);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filtered = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    return expenses
      .filter((e) => {
        if (
          q &&
          ![e.expenseId, e.title, e.vendorName, e.createdBy, e.category].some((v) =>
            String(v || '').toLowerCase().includes(q),
          )
        ) {
          return false;
        }
        if (filters.startDate && e.expenseDate < filters.startDate) return false;
        if (filters.endDate && e.expenseDate > filters.endDate) return false;
        if (filters.category && e.category !== filters.category) return false;
        if (filters.status && e.status !== filters.status) return false;
        if (filters.paymentMethod && e.paymentMethod !== filters.paymentMethod) return false;
        return true;
      })
      .sort((a, b) => b.expenseDate.localeCompare(a.expenseDate));
  }, [expenses, filters]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const handleDelete = (item) => {
    try {
      deleteExpense(item.id);
      toast.success(`${item.expenseId} deleted`);
    } catch (error) {
      toast.error(error.message);
    }
  };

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
            <h1 className="text-2xl font-bold sm:text-3xl">All Expenses</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Filter, review, export, and manage clinic expense records.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {canExport('expenses') && (
            <Button
              variant="outline"
              onClick={() => {
                exportCsv(filtered);
                toast.success(`Exported ${filtered.length} expenses`);
              }}
            >
              <Download className="h-4 w-4" />
              Export CSV
            </Button>
          )}
          {canCreate('expenses') && (
            <Button asChild>
              <Link to="/expenses/new">
                <Plus className="h-4 w-4" />
                Add Expense
              </Link>
            </Button>
          )}
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="border-b border-border p-4 sm:p-5">
          <ExpenseFilters
            filters={filters}
            categories={categories}
            count={filtered.length}
            onChange={(key, value) => {
              setFilters((c) => ({ ...c, [key]: value }));
              setPage(1);
            }}
            onClear={() => {
              setFilters(initialFilters);
              setPage(1);
            }}
          />
        </div>
        <PaginatedSlide page={page}>
          <ExpenseTable
            expenses={filtered.slice((page - 1) * pageSize, page * pageSize)}
            onDelete={handleDelete}
          />
        </PaginatedSlide>
        <PatientPagination
          page={page}
          pageSize={pageSize}
          total={filtered.length}
          onPageChange={setPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setPage(1);
          }}
        />
      </Card>
    </section>
  );
}
