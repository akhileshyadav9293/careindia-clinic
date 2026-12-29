import { cn } from '@/utils/cn';
const styles = { Pending: 'bg-amber-50 text-amber-700 ring-amber-100', Processing: 'bg-cyan-50 text-cyan-700 ring-cyan-100', Successful: 'bg-mint text-primary ring-primary/15', Failed: 'bg-red-50 text-red-600 ring-red-100', Cancelled: 'bg-slate-100 text-slate-500 ring-slate-200', Refunded: 'bg-violet-50 text-violet-700 ring-violet-100' };
export function PaymentStatusBadge({ status }) { return <span className={cn('whitespace-nowrap inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset', styles[status])}>{status}</span>; }
