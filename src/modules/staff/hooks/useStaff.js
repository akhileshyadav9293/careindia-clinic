import { useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { selectStaffStats, useStaffStore } from '@/store/staffStore';
import { useRoleStore } from '@/store/roleStore';

export function useStaff() {
  const staff = useStaffStore((state) => state.staff);
  const stats = useStaffStore(useShallow(selectStaffStats));
  const roles = useRoleStore((state) => state.roles);

  const roleMap = useMemo(
    () => Object.fromEntries(roles.map((r) => [r.id, r])),
    [roles],
  );

  return { staff, stats, roles, roleMap };
}
