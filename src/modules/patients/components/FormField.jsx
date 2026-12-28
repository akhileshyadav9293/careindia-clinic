import { cloneElement, isValidElement } from 'react';
import { cn } from '@/utils/cn';

export function FormField({ label, htmlFor, error, hint, required, children, className }) {
  return (
    <div className={cn('space-y-2', className)}>
      <label htmlFor={htmlFor} className="block text-sm font-medium text-foreground">
        {label}
        {required && <span className="ml-1 text-danger">*</span>}
      </label>
      {isValidElement(children)
        ? cloneElement(children, {
            id: htmlFor,
            'aria-invalid': Boolean(error),
            'aria-describedby': error ? `${htmlFor}-error` : hint ? `${htmlFor}-hint` : undefined,
          })
        : children}
      {error ? (
        <p id={`${htmlFor}-error`} className="text-xs font-medium text-red-600">{error.message}</p>
      ) : hint ? (
        <p id={`${htmlFor}-hint`} className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}
