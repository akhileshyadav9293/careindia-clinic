import { cn } from '@/utils/cn';

const styles = {
  Scheduled: 'bg-mint text-primary ring-primary/15',
  Confirmed: 'bg-teal-50 text-primary ring-primary/15',
  'Checked-in': 'bg-amber-50 text-amber-700 ring-amber-100',
  'In Consultation': 'bg-cyan-50 text-cyan-700 ring-cyan-100',
  Completed: 'bg-emerald-50 text-healthcare ring-emerald-100',
  Cancelled: 'bg-red-50 text-red-600 ring-red-100',
  'No-show': 'bg-slate-100 text-slate-500 ring-slate-200',
};

export function AppointmentStatusBadge({ status }) {
  return <span className={cn('inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset', styles[status] || styles['No-show'])}>{status}</span>;
}
