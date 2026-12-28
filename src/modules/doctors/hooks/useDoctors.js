import { useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { selectDoctorStats, useDoctorStore } from '@/store/doctorStore';

export function useDoctors() {
  const doctors = useDoctorStore((state) => state.doctors);
  const specializations = useDoctorStore((state) => state.specializations);
  const stats = useDoctorStore(useShallow(selectDoctorStats));
  return useMemo(() => ({ doctors, specializations, stats }), [doctors, specializations, stats]);
}
