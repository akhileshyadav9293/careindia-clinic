import { ShieldX } from 'lucide-react';
import { Card } from '@/components/ui/Card';

export default function AccessDeniedPage() {
  return (
    <Card className="page-enter flex min-h-96 flex-col items-center justify-center p-8 text-center">
      <ShieldX className="h-11 w-11 text-primary/50" />
      <h1 className="mt-4 text-xl font-bold">Access not assigned</h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        Your Operator role does not currently have any permitted workspace. Ask an administrator to enable access in Settings.
      </p>
    </Card>
  );
}
