import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ExpenseForm } from '@/modules/expenses/components/ExpenseForm';
import { useExpenseStore } from '@/store/expenseStore';

export default function EditExpensePage() {
  const { id } = useParams();
  const expense = useExpenseStore((state) => state.getExpenseById(id));
  const updateExpense = useExpenseStore((state) => state.updateExpense);

  if (!expense) {
    return (
      <Card className="page-enter flex min-h-80 flex-col items-center justify-center p-8 text-center">
        <h1 className="text-xl font-bold">Expense not found</h1>
        <Button asChild className="mt-4">
          <Link to="/expenses/list">Back to expenses</Link>
        </Button>
      </Card>
    );
  }

  return (
    <section className="page-enter space-y-6">
      <div className="flex items-start gap-3">
        <Button asChild variant="outline" size="icon">
          <Link to={`/expenses/${expense.id}`} aria-label="Back to expense details">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Edit {expense.expenseId}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{expense.title}</p>
        </div>
      </div>

      <ExpenseForm expense={expense} onSubmit={(data) => updateExpense(expense.id, data)} />
    </section>
  );
}
