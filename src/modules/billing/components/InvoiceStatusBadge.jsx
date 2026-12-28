import { cn } from '@/utils/cn';
const styles = {
  Draft: 'bg-slate-100 text-slate-600 ring-slate-200',
  Unpaid: 'bg-amber-50 text-amber-700 ring-amber-100',
  'Partially Paid': 'bg-cyan-50 text-cyan-700 ring-cyan-100',
  Paid: 'bg-mint text-primary ring-primary/15',
  Overdue: 'bg-red-50 text-red-600 ring-red-100',
  Cancelled: 'bg-slate-100 text-slate-500 ring-slate-200',
};
export function InvoiceStatusBadge({status}){return <span className={cn('inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset',styles[status])}>{status}</span>;}
