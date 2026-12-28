import { create } from 'zustand';
import { activityLogService } from '@/modules/staff/services/activityLogService';
import { staffService } from '@/modules/staff/services/staffService';
import { useAuthStore } from '@/store/authStore';

const initialSnapshot = staffService.getSnapshot();

export const useStaffStore = create((set, get) => ({
  staff: initialSnapshot.staff,
  nextSequence: initialSnapshot.nextSequence,
  refreshStaff: () => {
    const snap = staffService.getSnapshot();
    set({ staff: snap.staff, nextSequence: snap.nextSequence });
  },
  getStaffById: (id) =>
    get().staff.find((item) => item.id === String(id) || item.staffId === String(id)) || null,
  addStaff: (data) => {
    const result = staffService.addStaff(data);
    set({ staff: result.snapshot.staff, nextSequence: result.snapshot.nextSequence });
    const actor = useAuthStore.getState().user;
    activityLogService.logActivity({
      staffId: actor?.id,
      staffCode: actor?.staffCode || '',
      staffName: actor?.name || 'Admin',
      action: 'Created staff account',
      detail: `Added ${result.staff.fullName} (${result.staff.staffId})`,
      category: 'staff',
    });
    return result.staff;
  },
  updateStaff: (id, updates) => {
    const updated = staffService.updateStaff(id, updates);
    set({ staff: staffService.getStaffList() });
    const actor = useAuthStore.getState().user;
    activityLogService.logActivity({
      staffId: updated.id,
      staffCode: updated.staffId,
      staffName: updated.fullName,
      action: 'Staff profile updated',
      detail: `Updated by ${actor?.name || 'Admin'}`,
      category: 'staff',
    });
    return updated;
  },
  toggleStaffStatus: (id) => {
    const updated = staffService.toggleStaffStatus(id);
    set({ staff: staffService.getStaffList() });
    const actor = useAuthStore.getState().user;
    activityLogService.logActivity({
      staffId: updated.id,
      staffCode: updated.staffId,
      staffName: updated.fullName,
      action: `Account ${updated.status === 'Active' ? 'activated' : 'deactivated'}`,
      detail: `Changed by ${actor?.name || 'Admin'}`,
      category: 'staff',
    });
    return updated;
  },
}));

export const selectStaffStats = (state) => ({
  total: state.staff.length,
  active: state.staff.filter((s) => s.status === 'Active').length,
  inactive: state.staff.filter((s) => s.status === 'Inactive').length,
  loginEnabled: state.staff.filter((s) => s.status === 'Active' && s.loginAccess).length,
});
