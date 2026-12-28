import { cn } from '@/utils/cn';

const cardVariants = {
  default: '',
  interactive: 'stat-card-interactive',
  elevated: 'border-primary/15 shadow-lg shadow-primary/5',
};

export function Card({ className, variant = 'default', ...props }) {
  return <div className={cn('app-card', cardVariants[variant], className)} {...props} />;
}

export function CardHeader({ className, ...props }) {
  return <div className={cn('flex flex-col gap-1.5 p-6', className)} {...props} />;
}

export function CardTitle({ className, ...props }) {
  return (
    <h3 className={cn('text-lg font-semibold tracking-tight text-foreground', className)} {...props} />
  );
}

export function CardDescription({ className, ...props }) {
  return <p className={cn('text-sm leading-relaxed text-muted-foreground', className)} {...props} />;
}

export function CardContent({ className, ...props }) {
  return <div className={cn('p-6 pt-0', className)} {...props} />;
}
