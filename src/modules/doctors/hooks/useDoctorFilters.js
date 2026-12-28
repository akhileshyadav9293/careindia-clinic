import { useMemo, useState } from 'react';
import { doctorService } from '@/modules/doctors/services/doctorService';

export function useDoctorFilters(doctors) {
  const [filters, setFilters] = useState({ query: '', specialization: '', experience: '', status: '', availability: '' });
  const filteredDoctors = useMemo(() => doctorService.filterDoctors(doctors, filters), [doctors, filters]);
  const updateFilter = (key, value) => setFilters((current) => ({ ...current, [key]: value }));
  const clearFilters = () => setFilters({ query: '', specialization: '', experience: '', status: '', availability: '' });
  return { filters, filteredDoctors, updateFilter, clearFilters };
}
