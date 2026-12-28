import { Briefcase, CalendarDays, KeyRound, Mail, Pencil, Phone, Power } from 'lucide-react';
import { format } from 'date-fns';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { getStaffInitials } from '@/modules/staff/utils/staffHelpers';
import { usePermissions } from '@/modules/staff/hooks/usePermissions';
import { cn } from '@/utils/cn';

export function StaffProfileHeader({ staff, role, onToggleStatus }) {
  const { canEdit, canManage } = usePermissions();

  return (
    <Card className="overflow-hidden">
      <div className="bg-gradient-to-r from-dark-green via-primary to-teal p-5 text-white sm:p-7">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            {staff.profilePhoto ? (
              <img
                src={staff.profilePhoto}
                alt={staff.fullName}
                className="h-16 w-16 rounded-2xl object-cover ring-4 ring-white/20"
              />
            ) : (
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-xl font-extrabold text-white ring-4 ring-white/20">
                {getStaffInitials(staff.fullName)}
              </span>
            )}
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold sm:text-3xl">{staff.fullName}</h1>
                <span
                  className={cn(
                    'rounded-full px-2.5 py-0.5 text-xs font-semibold',
                    staff.status === 'Active' ? 'bg-white text-primary' : 'bg-red-500/80 text-white',
                  )}
                >
                  {staff.status}
                </span>
              </div>
              <p className="mt-1 text-sm font-medium text-cyan-100">
                {staff.staffId} · {role?.name || staff.roleId}
              </p>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-cyan-50/90">
                <span className="inline-flex items-center gap-1.5">
                  <Briefcase className="h-3.5 w-3.5" />
                  {staff.designation} ({staff.department})
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="h-3.5 w-3.5" />
                  Joined {format(new Date(`${staff.joiningDate}T00:00:00`), 'd MMM yyyy')}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {canEdit('staff') && (
              <Button asChild variant="outline" className="border-white/30 bg-white/10 text-white hover:bg-white/20">
                <Link to={`/staff/${staff.id}/edit`}>
                  <Pencil className="h-4 w-4" />
                  Edit profile
                </Link>
              </Button>
            )}
            {(canManage('staff') || canManage('roles')) && (
              <Button asChild className="bg-white text-primary hover:bg-mint">
                <Link to={`/staff/${staff.id}/access`}>
                  <KeyRound className="h-4 w-4" />
                  Access & Permissions
                </Link>
              </Button>
            )}
          </div>
        </div>
      </div>

      <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
          <span className="flex items-center gap-2">
            <Phone className="h-4 w-4 text-primary" />
            {staff.mobile}
          </span>
          <span className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-primary" />
            {staff.loginEmail}
          </span>
          <span className="font-medium text-foreground">
            Login Access: {staff.loginAccess ? 'Enabled' : 'Disabled'}
          </span>
        </div>
        {canEdit('staff') && (
          <Button variant="outline" size="sm" onClick={onToggleStatus}>
            <Power className="h-4 w-4" />
            {staff.status === 'Active' ? 'Deactivate Account' : 'Activate Account'}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
