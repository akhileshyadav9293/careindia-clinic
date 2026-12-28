import { forwardRef } from 'react';
import { cn } from '@/utils/cn';

export const Textarea = forwardRef(function Textarea({ className, ...props }, ref) {
  return (
    <textarea
      ref={ref}
      className={cn(
        'focus-field flex min-h-24 w-full resize-y rounded-lg border bg-white px-3 py-2.5 text-sm text-foreground shadow-sm outline-none placeholder:text-slate-400 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-60',
        className,
      )}
      {...props}
    />
  );
});
