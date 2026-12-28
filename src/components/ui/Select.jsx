import { forwardRef } from 'react';
import { cn } from '@/utils/cn';

export const Select = forwardRef(function Select({ className, children, ...props }, ref) {
  return (
    <select
      ref={ref}
      className={cn(
        'focus-field flex h-11 w-full min-w-0 rounded-lg border bg-white px-3 py-2 text-sm text-foreground shadow-sm outline-none disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-60',
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
});
