import { cn } from '@/utils/cn';

const statusStyles = {
  Confirmed: 'bg-teal-50 text-primary ring-teal-100',
  Pending: 'bg-amber-50 text-amber-700 ring-amber-100',
  Completed: 'bg-mint text-primary ring-primary/15',
  Cancelled: 'bg-red-50 text-red-600 ring-red-100',
};

export function AppointmentStatusBadge({ status }) {
  return (
    <span className={cn(
      'whitespace-nowrap inline-flex items-center rounded-full px-2 py-1 text-[11px] font-semibold ring-1 ring-inset',
      statusStyles[status] || 'bg-slate-50 text-slate-600 ring-slate-200',
    )}>
      {status}
    </span>
  );
}
