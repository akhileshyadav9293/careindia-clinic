import { create } from 'zustand';
import { salaryService } from '@/modules/expenses/services/salaryService';
import { activityLogService } from '@/modules/staff/services/activityLogService';
import { useAuthStore } from '@/store/authStore';

export const useSalaryStore = create((set) => ({
  salaries: salaryService.getSalaries(),
  refreshSalaries: () => set({ salaries: salaryService.getSalaries() }),
  createSalary: (data) => {
    const record = salaryService.createSalaryRecord(data);
    set({ salaries: salaryService.getSalaries() });
    const user = useAuthStore.getState().user;
    activityLogService.logActivity({
      staffId: user?.staffId || user?.id,
      staffName: user?.name || 'Admin',
      action: 'Created salary record',
      detail: `${record.salaryId} for ${record.staffName} (${record.salaryMonth})`,
      category: 'expense',
    });
    return record;
  },
  markPaid: (id, paymentData) => {
    const updated = salaryService.markSalaryPaid(id, paymentData);
    set({ salaries: salaryService.getSalaries() });
    const user = useAuthStore.getState().user;
    activityLogService.logActivity({
      staffId: user?.staffId || user?.id,
      staffName: user?.name || 'Admin',
      action: 'Paid staff salary',
      detail: `${updated.salaryId} paid to ${updated.staffName}`,
      category: 'expense',
    });
    return updated;
  },
}));
