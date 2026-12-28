import { useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { selectExpenseStats, useExpenseStore } from '@/store/expenseStore';
import { useBillingStore } from '@/store/billingStore';
import { money } from '@/modules/expenses/utils/expenseHelpers';

export function useExpenses() {
  const expenses = useExpenseStore((state) => state.expenses);
  const categories = useExpenseStore((state) => state.categories);
  const expensePayments = useExpenseStore((state) => state.expensePayments);
  const stats = useExpenseStore(useShallow(selectExpenseStats));
  const billingPayments = useBillingStore((state) => state.payments);

  const cashFlow = useMemo(() => {
    const totalRevenueReceived = money(
      billingPayments
        .filter((p) => p.status === 'Successful')
        .reduce((sum, p) => sum + Number(p.amount || 0), 0),
    );
    const totalExpensesPaid = money(
      expensePayments.reduce((sum, p) => sum + Number(p.amount || 0), 0),
    );
    return {
      totalRevenueReceived,
      totalExpensesPaid,
      netCashFlow: money(totalRevenueReceived - totalExpensesPaid),
    };
  }, [billingPayments, expensePayments]);

  return { expenses, categories, expensePayments, stats, cashFlow };
}
