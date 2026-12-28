import { CircleDot } from 'lucide-react';
import { Card } from '@/components/ui/Card';

export function PlaceholderPage({
  title,
  description = 'This area is ready for the next phase of CareIndia Clinic development.',
  icon: Icon = CircleDot,
  children,
}) {
  return (
    <section className="page-enter space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground sm:text-base">{description}</p>
      </div>

      <Card className="flex min-h-[360px] items-center justify-center p-6 sm:p-10">
        <div className="mx-auto max-w-md text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-mint text-primary ring-8 ring-light-green">
            <Icon className="h-7 w-7" aria-hidden="true" />
          </div>
          <h2 className="text-lg font-semibold text-foreground">{title} workspace</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            A focused, connected experience for your clinic will be added here in a future development step.
          </p>
          {children}
        </div>
      </Card>
    </section>
  );
}
