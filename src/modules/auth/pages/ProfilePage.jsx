import { Briefcase, Clock, Mail, Phone, ShieldCheck } from 'lucide-react';
import { ProfileEditorCard } from '@/components/profile/ProfileEditorCard';
import { Card, CardContent } from '@/components/ui/Card';
import { useIsAdmin } from '@/hooks/usePermission';
import { useAuthStore } from '@/store/authStore';

export default function ProfilePage() {
  const user = useAuthStore((state) => state.user);
  const isAdmin = useIsAdmin();
  const roleCode = user?.role === 'operator' ? 'operator' : 'admin';

  return (
    <section className="page-enter space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          My Profile
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {isAdmin
            ? 'Manage your Admin profile and update the Clinic Operator profile.'
            : 'View and update your Clinic Operator profile details.'}
        </p>
      </div>

      <Card className="overflow-hidden">
        <div className="bg-gradient-to-r from-dark-green via-primary to-teal p-6 text-white sm:p-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-xl font-extrabold text-white ring-2 ring-white/25 backdrop-blur-sm">
                {user?.initials}
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate text-2xl font-bold">{user?.name}</h2>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-semibold">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {user?.roleLabel || (isAdmin ? 'Clinic Administrator' : 'Clinic Operator')}
                  </span>
                </div>
                <p className="mt-1 text-sm text-cyan-100">{user?.bio || 'CareIndia Clinic team member'}</p>
              </div>
            </div>
          </div>
        </div>
        <CardContent className="grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex items-center gap-2.5 text-xs text-muted-foreground">
            <Mail className="h-4 w-4 shrink-0 text-primary" />
            <span className="truncate font-medium text-foreground">{user?.email}</span>
          </div>
          <div className="flex items-center gap-2.5 text-xs text-muted-foreground">
            <Phone className="h-4 w-4 shrink-0 text-primary" />
            <span className="font-medium text-foreground">{user?.phone || 'Not added'}</span>
          </div>
          <div className="flex items-center gap-2.5 text-xs text-muted-foreground">
            <Briefcase className="h-4 w-4 shrink-0 text-primary" />
            <span className="truncate font-medium text-foreground">{user?.department || 'General'}</span>
          </div>
          <div className="flex items-center gap-2.5 text-xs text-muted-foreground">
            <Clock className="h-4 w-4 shrink-0 text-primary" />
            <span className="truncate font-medium text-foreground">{user?.shift || 'Standard hours'}</span>
          </div>
        </CardContent>
      </Card>

      <ProfileEditorCard defaultRole={roleCode} allowRoleSwitch={isAdmin} />
    </section>
  );
}
