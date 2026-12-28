import { Search, SlidersHorizontal, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { bloodGroups } from '@/modules/patients/validations/patientSchema';

export function PatientFilters({ filters, onChange, onClear, resultCount }) {
  const update = (key) => (event) => onChange(key, event.target.value);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Search patients</span>
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            type="search"
            value={filters.query}
            onChange={update('query')}
            placeholder="Search by name, patient ID or phone"
            className="pl-10"
          />
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            {resultCount} results
          </span>
          <Button variant="ghost" size="sm" onClick={onClear}>
            <X className="h-3.5 w-3.5" />
            Clear filters
          </Button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label>
          <span className="sr-only">Filter by gender</span>
          <Select value={filters.gender} onChange={update('gender')}>
            <option value="">All genders</option>
            <option>Male</option>
            <option>Female</option>
            <option>Other</option>
          </Select>
        </label>
        <label>
          <span className="sr-only">Filter by blood group</span>
          <Select value={filters.bloodGroup} onChange={update('bloodGroup')}>
            <option value="">All blood groups</option>
            {bloodGroups.map((group) => <option key={group}>{group}</option>)}
          </Select>
        </label>
        <label>
          <span className="sr-only">Filter by status</span>
          <Select value={filters.status} onChange={update('status')}>
            <option value="">All statuses</option>
            <option>Active</option>
            <option>Inactive</option>
          </Select>
        </label>
        <label>
          <span className="sr-only">Registered on or after</span>
          <Input
            type="date"
            value={filters.registrationDate}
            onChange={update('registrationDate')}
            title="Registered on or after"
          />
        </label>
      </div>
    </div>
  );
}
