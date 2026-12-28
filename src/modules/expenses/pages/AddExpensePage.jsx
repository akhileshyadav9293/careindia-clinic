import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { ExpenseForm } from '@/modules/expenses/components/ExpenseForm';
import { useExpenseStore } from '@/store/expenseStore';

export default function AddExpensePage() {
  const createExpense = useExpenseStore((state) => state.createExpense);

  return (
    <section className="page-enter space-y-6">
      <div className="flex items-start gap-3">
        <Button asChild variant="outline" size="icon">
          <Link to="/expenses/list" aria-label="Back to expenses">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Add Expense</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Record a new clinic expense and submit it for Admin approval.
          </p>
        </div>
      </div>

      <ExpenseForm onSubmit={createExpense} />
    </section>
  );
}
