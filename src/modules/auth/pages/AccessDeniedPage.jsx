import { ArrowLeft, ShieldX } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useAuthStore } from '@/store/authStore';

export default function AccessDeniedPage() {
  const user = useAuthStore((state) => state.user);

  return (
    <Card className="page-enter flex min-h-96 flex-col items-center justify-center p-8 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-danger ring-1 ring-red-500/20">
        <ShieldX className="h-8 w-8" />
      </span>
      <h1 className="mt-5 text-2xl font-bold text-foreground">Access Denied</h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        Your current role (<strong>{user?.roleLabel || user?.role || 'Staff'}</strong>) does not have permission to access this module or action. Ask an administrator to grant access in Staff Access or Permissions.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button asChild variant="outline">
          <Link to="/profile">
            <ArrowLeft className="h-4 w-4" />
            My Profile
          </Link>
        </Button>
        <Button asChild>
          <Link to="/dashboard">Go to Dashboard</Link>
        </Button>
      </div>
    </Card>
  );
}
