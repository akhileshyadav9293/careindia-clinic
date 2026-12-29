import { cn } from '@/utils/cn';

const styles = {
  Pending: 'bg-amber-50 text-amber-700 ring-amber-100',
  'In Progress': 'bg-mint text-primary ring-primary/15',
  Draft: 'bg-slate-100 text-slate-600 ring-slate-200',
  Completed: 'bg-emerald-50 text-healthcare ring-emerald-100',
};

export function ConsultationStatusBadge({ status }) {
  return <span className={cn('whitespace-nowrap inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset', styles[status])}>{status}</span>;
}
