import { Search, SlidersHorizontal, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { EXPENSE_PAYMENT_METHODS, EXPENSE_STATUSES } from '@/modules/expenses/data/expenseData';

export function ExpenseFilters({ filters, categories, count, onChange, onClear }) {
  const update = (key) => (event) => onChange(key, event.target.value);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Search expenses</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            type="search"
            value={filters.query}
            onChange={update('query')}
            placeholder="Search expense ID, title, vendor or creator"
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

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-[repeat(auto-fit,minmax(165px,1fr))]">
        <Input type="date" value={filters.startDate} onChange={update('startDate')} aria-label="Start date" />
        <Input type="date" value={filters.endDate} onChange={update('endDate')} aria-label="End date" />
        <Select value={filters.category} onChange={update('category')} aria-label="Filter category">
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.name}>
              {c.name}
            </option>
          ))}
        </Select>
        <Select value={filters.status} onChange={update('status')} aria-label="Filter status">
          <option value="">All statuses</option>
          {EXPENSE_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </Select>
        <Select value={filters.paymentMethod} onChange={update('paymentMethod')} aria-label="Filter payment method">
          <option value="">All methods</option>
          {EXPENSE_PAYMENT_METHODS.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </Select>
      </div>
    </div>
  );
}
