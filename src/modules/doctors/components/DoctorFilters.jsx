import { Search, SlidersHorizontal, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';

export function DoctorFilters({ filters, specializations, resultCount, onChange, onClear }) {
  const update = (key) => (event) => onChange(key, event.target.value);
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Search doctors</span>
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input type="search" value={filters.query} onChange={update('query')} placeholder="Search by name, doctor ID or phone" className="pl-10" />
        </label>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400"><SlidersHorizontal className="h-3.5 w-3.5" />{resultCount} results</span>
          <Button variant="ghost" size="sm" onClick={onClear}><X className="h-3.5 w-3.5" />Clear filters</Button>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label><span className="sr-only">Filter specialization</span><Select value={filters.specialization} onChange={update('specialization')}><option value="">All specializations</option>{specializations.map((item) => <option key={item}>{item}</option>)}</Select></label>
        <label><span className="sr-only">Filter experience</span><Select value={filters.experience} onChange={update('experience')}><option value="">All experience</option><option value="0-5">0–5 years</option><option value="6-10">6–10 years</option><option value="11-15">11–15 years</option><option value="16+">16+ years</option></Select></label>
        <label><span className="sr-only">Filter doctor status</span><Select value={filters.status} onChange={update('status')}><option value="">All statuses</option><option>Active</option><option>Inactive</option></Select></label>
        <label><span className="sr-only">Filter availability</span><Select value={filters.availability} onChange={update('availability')}><option value="">Any availability</option><option>Available Today</option><option>Unavailable Today</option></Select></label>
      </div>
    </div>
  );
}
