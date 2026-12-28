import { Search, SlidersHorizontal, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { appointmentStatuses, appointmentTypes, paymentStatuses } from '@/modules/appointments/utils/appointmentHelpers';

export function AppointmentFilters({ filters, doctors, patients, specializations, count, onChange, onClear }) {
  const update = (key) => (event) => onChange(key, event.target.value);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Search appointments</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            type="search"
            value={filters.query}
            onChange={update('query')}
            placeholder="Search appointment, patient, phone or doctor"
            className="pl-10"
          />
        </label>
        <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            {count} results
          </span>
          <Button variant="ghost" size="sm" onClick={onClear}>
            <X className="h-3.5 w-3.5" />
            Clear filters
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-[repeat(auto-fit,minmax(175px,1fr))]">
        <Input
          type="date"
          value={filters.date}
          onChange={update('date')}
          aria-label="Appointment date"
          title="Exact date"
        />
        <Input
          type="date"
          value={filters.fromDate}
          onChange={update('fromDate')}
          aria-label="From date"
          title="From date"
        />
        <Input
          type="date"
          value={filters.toDate}
          onChange={update('toDate')}
          aria-label="To date"
          title="To date"
        />
        <Select value={filters.doctorId} onChange={update('doctorId')} aria-label="Filter doctor">
          <option value="">All doctors</option>
          {doctors.map((item) => (
            <option key={item.id} value={item.id}>
              {item.fullName}
            </option>
          ))}
        </Select>
        <Select value={filters.patientId} onChange={update('patientId')} aria-label="Filter patient">
          <option value="">All patients</option>
          {patients.map((item) => (
            <option key={item.id} value={item.id}>
              {item.fullName}
            </option>
          ))}
        </Select>
        <Select
          value={filters.specialization}
          onChange={update('specialization')}
          aria-label="Filter specialization"
        >
          <option value="">All specializations</option>
          {specializations.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </Select>
        <Select value={filters.status} onChange={update('status')} aria-label="Filter appointment status">
          <option value="">All statuses</option>
          {appointmentStatuses.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </Select>
        <Select value={filters.type} onChange={update('type')} aria-label="Filter consultation type">
          <option value="">All types</option>
          {appointmentTypes.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </Select>
        <Select
          value={filters.paymentStatus}
          onChange={update('paymentStatus')}
          aria-label="Filter payment status"
        >
          <option value="">All payment statuses</option>
          {paymentStatuses.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </Select>
      </div>
    </div>
  );
}
