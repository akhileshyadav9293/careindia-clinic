import { useMemo } from 'react';
import { endOfWeek, format, startOfWeek, subDays } from 'date-fns';
import { useExpenseStore } from '@/store/expenseStore';
import { money } from '@/modules/expenses/utils/expenseHelpers';

export function useExpenseReports(filters = {}) {
  const expenses = useExpenseStore((state) => state.expenses);
  const expensePayments = useExpenseStore((state) => state.expensePayments);

  const filtered = useMemo(() => {
    return expenses.filter((item) => {
      if (filters.startDate && item.expenseDate < filters.startDate) return false;
      if (filters.endDate && item.expenseDate > filters.endDate) return false;
      if (filters.category && item.category !== filters.category) return false;
      if (filters.status && item.status !== filters.status) return false;
      if (filters.paymentMethod && item.paymentMethod !== filters.paymentMethod) return false;
      if (
        filters.createdBy &&
        !String(item.createdBy || '').toLowerCase().includes(filters.createdBy.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [expenses, filters]);

  const summary = useMemo(() => {
    const today = new Date();
    const todayStr = format(today, 'yyyy-MM-dd');
    const weekStart = format(startOfWeek(today, { weekStartsOn: 1 }), 'yyyy-MM-dd');
    const weekEnd = format(endOfWeek(today, { weekStartsOn: 1 }), 'yyyy-MM-dd');
    const monthPrefix = todayStr.slice(0, 7);
    const yearPrefix = todayStr.slice(0, 4);

    const nonRejected = filtered.filter((e) => e.status !== 'Rejected');
    const sumAmt = (arr) => money(arr.reduce((s, e) => s + Number(e.amount || 0), 0));

    const categoryTotals = Object.entries(
      nonRejected.reduce((acc, e) => {
        acc[e.category] = money((acc[e.category] || 0) + Number(e.amount || 0));
        return acc;
      }, {}),
    )
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    return {
      daily: sumAmt(nonRejected.filter((e) => e.expenseDate === todayStr)),
      weekly: sumAmt(nonRejected.filter((e) => e.expenseDate >= weekStart && e.expenseDate <= weekEnd)),
      monthly: sumAmt(nonRejected.filter((e) => e.expenseDate?.startsWith(monthPrefix))),
      yearly: sumAmt(nonRejected.filter((e) => e.expenseDate?.startsWith(yearPrefix))),
      staffSalary: sumAmt(nonRejected.filter((e) => e.category === 'Staff Salary')),
      doctorPayment: sumAmt(nonRejected.filter((e) => e.category === 'Doctor Payment')),
      pending: sumAmt(nonRejected.filter((e) => e.status === 'Pending Approval')),
      paid: money(nonRejected.reduce((s, e) => s + Number(e.paidAmount || 0), 0)),
      outstanding: money(
        nonRejected
          .filter((e) => !['Draft', 'Rejected', 'Paid'].includes(e.status))
          .reduce((s, e) => s + Number(e.remainingAmount || 0), 0),
      ),
      categoryTotals,
      recent7Days: Array.from({ length: 7 }, (_, i) => {
        const day = format(subDays(today, 6 - i), 'yyyy-MM-dd');
        const label = format(subDays(today, 6 - i), 'EEE');
        const amount = sumAmt(nonRejected.filter((e) => e.expenseDate === day));
        return { label, amount };
      }),
    };
  }, [filtered]);

  return { filtered, summary, expensePayments };
}
