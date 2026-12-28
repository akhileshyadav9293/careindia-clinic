import { ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProfileEditorCard } from '@/components/profile/ProfileEditorCard';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';

export default function SettingsPage() {
  return (
    <section className="page-enter space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage Admin & Operator profiles and clinic workspace settings.
        </p>
      </div>

      <ProfileEditorCard defaultRole="admin" allowRoleSwitch />

      <Card>
        <CardHeader className="flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-mint text-primary">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <CardTitle className="text-base">Role permissions</CardTitle>
              <CardDescription>
                Operator module permissions are managed in the dedicated Permissions section.
              </CardDescription>
            </div>
          </div>
          <Button asChild variant="outline">
            <Link to="/permissions">Open Permissions</Link>
          </Button>
        </CardHeader>
        <CardContent className="pt-0" />
      </Card>
    </section>
  );
}
