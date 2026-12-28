import { cn } from '@/utils/cn';

export function DoctorStatusBadge({ status }) {
  return (
    <span className={cn(
      'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset',
      status === 'Active' ? 'bg-mint text-primary ring-primary/15' : 'bg-muted text-muted-foreground ring-border',
    )}>
      <span className={cn('h-1.5 w-1.5 rounded-full', status === 'Active' ? 'bg-primary' : 'bg-slate-400')} />
      {status}
    </span>
  );
}
