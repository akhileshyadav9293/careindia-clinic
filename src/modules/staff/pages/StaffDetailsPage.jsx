import { useMemo, useState } from 'react';
import { ArrowLeft, KeyRound, ShieldCheck, UserRoundX } from 'lucide-react';
import { format } from 'date-fns';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { DeactivateStaffDialog } from '@/modules/staff/components/DeactivateStaffDialog';
import { StaffActivityTimeline } from '@/modules/staff/components/StaffActivityTimeline';
import { StaffProfileHeader } from '@/modules/staff/components/StaffProfileHeader';
import { usePermissions } from '@/modules/staff/hooks/usePermissions';
import { activityLogService } from '@/modules/staff/services/activityLogService';
import { resolveEffectivePermissions } from '@/modules/staff/utils/permissionHelpers';
import { usePermissionStore } from '@/store/permissionStore';
import { useRoleStore } from '@/store/roleStore';
import { useStaffStore } from '@/store/staffStore';
import { cn } from '@/utils/cn';

const tabs = [
  'Overview',
  'Personal Information',
  'Professional Information',
  'Access & Permissions',
  'Activity History',
];

const rupee = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

function Detail({ label, value }) {
  return (
    <div>
      <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-foreground">{value || 'Not recorded'}</dd>
    </div>
  );
}

export default function StaffDetailsPage() {
  const { id } = useParams();
  const staff = useStaffStore((state) => state.getStaffById(id));
  const toggleStaffStatus = useStaffStore((state) => state.toggleStaffStatus);
  const role = useRoleStore((state) => (staff ? state.getRoleById(staff.roleId) : null));
  const rolePermissions = usePermissionStore((state) => state.rolePermissions);
  const staffOverrides = usePermissionStore((state) => state.staffOverrides);
  const { canManage } = usePermissions();

  const [activeTab, setActiveTab] = useState(tabs[0]);
  const [confirmToggle, setConfirmToggle] = useState(false);

  const effectivePermissions = useMemo(() => {
    if (!staff) return [];
    const base = rolePermissions[staff.roleId] || [];
    const overrides = staffOverrides[String(staff.id)] || { granted: [], denied: [] };
    return resolveEffectivePermissions(base, overrides, staff.roleId);
  }, [rolePermissions, staff, staffOverrides]);

  const logs = useMemo(
    () => (staff ? activityLogService.getStaffLogs(staff.id, staff.staffId) : []),
    [staff],
  );

  if (!staff) {
    return (
      <Card className="page-enter flex min-h-96 flex-col items-center justify-center p-8 text-center">
        <UserRoundX className="h-10 w-10 text-primary/40" />
        <h1 className="mt-4 text-xl font-bold">Staff member not found</h1>
        <Button asChild className="mt-5">
          <Link to="/staff">Back to staff</Link>
        </Button>
      </Card>
    );
  }

  return (
    <section className="page-enter space-y-6">
      <Button asChild variant="ghost" size="sm" className="-ml-2 text-slate-500">
        <Link to="/staff">
          <ArrowLeft className="h-4 w-4" />
          Back to staff
        </Link>
      </Button>

      <StaffProfileHeader
        staff={staff}
        role={role}
        onToggleStatus={() => setConfirmToggle(true)}
      />

      <div className="min-w-0">
        <div
          className="mb-5 flex overflow-x-auto border-b border-border"
          role="tablist"
          aria-label="Staff profile sections"
        >
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={activeTab === tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                'relative shrink-0 px-4 py-3 text-sm font-semibold transition-colors sm:px-5',
                activeTab === tab ? 'text-primary' : 'text-muted-foreground hover:text-primary',
              )}
            >
              {tab}
              {activeTab === tab && (
                <span className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-primary" />
              )}
            </button>
          ))}
        </div>

        {activeTab === 'Overview' && (
          <div className="grid gap-5 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Role & Access Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <dl className="grid grid-cols-2 gap-4">
                  <Detail label="Assigned Role" value={role?.name || staff.roleId} />
                  <Detail label="Department" value={staff.department} />
                  <Detail label="Account Status" value={staff.status} />
                  <Detail label="Effective Permissions" value={`${effectivePermissions.length} granted`} />
                </dl>
                {(canManage('staff') || canManage('roles')) && (
                  <Button asChild variant="outline" size="sm">
                    <Link to={`/staff/${staff.id}/access`}>
                      <KeyRound className="h-4 w-4" />
                      Customize Access & Permissions
                    </Link>
                  </Button>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <StaffActivityTimeline logs={logs.slice(0, 4)} />
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === 'Personal Information' && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Personal Information</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <Detail label="Full Name" value={staff.fullName} />
                <Detail
                  label="Date of Birth"
                  value={format(new Date(`${staff.dateOfBirth}T00:00:00`), 'd MMM yyyy')}
                />
                <Detail label="Gender" value={staff.gender} />
                <Detail label="Mobile" value={staff.mobile} />
                <Detail label="Alternate Mobile" value={staff.alternateMobile} />
                <Detail label="Email" value={staff.email} />
                <Detail label="Address" value={staff.address} />
              </dl>
            </CardContent>
          </Card>
        )}

        {activeTab === 'Professional Information' && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Professional & Compensation</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <Detail label="Staff ID" value={staff.staffId} />
                <Detail label="Designation" value={staff.designation} />
                <Detail label="Department" value={staff.department} />
                <Detail
                  label="Joining Date"
                  value={format(new Date(`${staff.joiningDate}T00:00:00`), 'd MMM yyyy')}
                />
                <Detail label="Employment Type" value={staff.employmentType} />
                <Detail label="Qualification" value={staff.qualification} />
                <Detail label="Experience" value={`${staff.experience} years`} />
                <Detail label="Basic Monthly Salary" value={rupee.format(staff.salary || 0)} />
                <Detail label="Notes" value={staff.notes} />
              </dl>
            </CardContent>
          </Card>
        )}

        {activeTab === 'Access & Permissions' && (
          <Card>
            <CardHeader className="flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="flex items-center gap-2 text-base">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                  Assigned Permissions ({effectivePermissions.length})
                </CardTitle>
                <CardDescription>
                  Combined permissions from role <strong>{role?.name || staff.roleId}</strong> plus staff-level overrides.
                </CardDescription>
              </div>
              {(canManage('staff') || canManage('roles')) && (
                <Button asChild size="sm">
                  <Link to={`/staff/${staff.id}/access`}>Edit Access Matrix</Link>
                </Button>
              )}
            </CardHeader>
            <CardContent>
              <div className="mb-4 grid gap-3 rounded-xl bg-muted/40 p-4 text-xs sm:grid-cols-3">
                <div>
                  <span className="text-muted-foreground">Login Email:</span>{' '}
                  <strong className="text-foreground">{staff.loginEmail}</strong>
                </div>
                <div>
                  <span className="text-muted-foreground">Demo Password:</span>{' '}
                  <strong className="font-mono text-foreground">{staff.demoPassword}</strong>
                </div>
                <div>
                  <span className="text-muted-foreground">Portal Login:</span>{' '}
                  <strong className="text-foreground">{staff.loginAccess ? 'Enabled' : 'Disabled'}</strong>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {effectivePermissions.map((perm) => (
                  <span
                    key={perm}
                    className="rounded-full border border-primary/20 bg-mint px-2.5 py-1 text-[11px] font-semibold text-primary"
                  >
                    {perm}
                  </span>
                ))}
                {!effectivePermissions.length && (
                  <p className="text-sm text-muted-foreground">No permissions assigned.</p>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {activeTab === 'Activity History' && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Staff Activity History</CardTitle>
              <CardDescription>Recent actions logged by or for this staff member in localStorage.</CardDescription>
            </CardHeader>
            <CardContent>
              <StaffActivityTimeline logs={logs} />
            </CardContent>
          </Card>
        )}
      </div>

      <DeactivateStaffDialog
        staff={confirmToggle ? staff : null}
        onClose={() => setConfirmToggle(false)}
        onConfirm={(member) => {
          const updated = toggleStaffStatus(member.id);
          toast.success(
            `${updated.fullName} account ${updated.status === 'Active' ? 'activated' : 'deactivated'}`,
          );
          setConfirmToggle(false);
        }}
      />
    </section>
  );
}
