import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, RotateCcw, Save, ShieldAlert, ShieldCheck } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Select } from '@/components/ui/Select';
import { PermissionMatrix } from '@/modules/staff/components/PermissionMatrix';
import { RoleSelector } from '@/modules/staff/components/RoleSelector';
import { ALL_PERMISSION_KEYS } from '@/modules/staff/data/permissionData';
import { resolveEffectivePermissions } from '@/modules/staff/utils/permissionHelpers';
import { usePermissionStore } from '@/store/permissionStore';
import { useRoleStore } from '@/store/roleStore';
import { useStaffStore } from '@/store/staffStore';

export default function StaffAccessPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const staffList = useStaffStore((state) => state.staff);
  const staff = useStaffStore((state) => state.getStaffById(id));
  const updateStaff = useStaffStore((state) => state.updateStaff);
  const roles = useRoleStore((state) => state.roles);
  const rolePermissions = usePermissionStore((state) => state.rolePermissions);
  const staffOverridesMap = usePermissionStore((state) => state.staffOverrides);
  const updateStaffOverrides = usePermissionStore((state) => state.updateStaffOverrides);

  const [selectedRoleId, setSelectedRoleId] = useState(staff?.roleId || 'operator');
  const [overrides, setOverrides] = useState(
    () => (staff ? staffOverridesMap[String(staff.id)] || { granted: [], denied: [] } : { granted: [], denied: [] }),
  );

  useEffect(() => {
    if (staff) {
      setSelectedRoleId(staff.roleId);
      setOverrides(staffOverridesMap[String(staff.id)] || { granted: [], denied: [] });
    }
  }, [staff, staffOverridesMap]);

  const roleDefaultPerms = useMemo(
    () => rolePermissions[selectedRoleId] || [],
    [rolePermissions, selectedRoleId],
  );

  const effective = useMemo(
    () => resolveEffectivePermissions(roleDefaultPerms, overrides, selectedRoleId),
    [overrides, roleDefaultPerms, selectedRoleId],
  );

  if (!staff) {
    return (
      <Card className="page-enter flex min-h-80 flex-col items-center justify-center p-8 text-center">
        <h1 className="text-xl font-bold">Staff member not found</h1>
        <Button asChild className="mt-4">
          <Link to="/staff">Back to staff</Link>
        </Button>
      </Card>
    );
  }

  const handleToggleOverride = (permKey, info) => {
    const inRole = roleDefaultPerms.includes(permKey);
    const nextGranted = new Set(overrides.granted || []);
    const nextDenied = new Set(overrides.denied || []);

    if (info.status === 'granted') {
      // Turn off
      nextGranted.delete(permKey);
      if (inRole) nextDenied.add(permKey);
    } else {
      // Turn on
      nextDenied.delete(permKey);
      if (!inRole) nextGranted.add(permKey);
    }

    setOverrides({
      granted: [...nextGranted],
      denied: [...nextDenied],
    });
  };

  const selectAll = () => {
    const nextGranted = ALL_PERMISSION_KEYS.filter((k) => !roleDefaultPerms.includes(k));
    setOverrides({ granted: nextGranted, denied: [] });
  };

  const clearAll = () => {
    setOverrides({ granted: [], denied: [...roleDefaultPerms] });
  };

  const enableAllView = () => {
    const viewKeys = ALL_PERMISSION_KEYS.filter((k) => k.endsWith('.view'));
    const nextGranted = new Set(overrides.granted || []);
    const nextDenied = new Set(overrides.denied || []);
    viewKeys.forEach((k) => {
      nextDenied.delete(k);
      if (!roleDefaultPerms.includes(k)) nextGranted.add(k);
    });
    setOverrides({ granted: [...nextGranted], denied: [...nextDenied] });
  };

  const resetToRoleDefaults = () => {
    setOverrides({ granted: [], denied: [] });
  };

  const handleSave = () => {
    try {
      if (selectedRoleId !== staff.roleId) {
        updateStaff(staff.id, { roleId: selectedRoleId });
      }
      updateStaffOverrides(staff, overrides);
      toast.success(`Access & permissions saved for ${staff.fullName}`);
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <section className="page-enter space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="flex items-start gap-3">
          <Button asChild variant="outline" size="icon">
            <Link to={`/staff/${staff.id}`} aria-label="Back to staff profile">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl">Access & Permissions</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {staff.fullName} ({staff.staffId}) · Customize role and individual permission overrides.
            </p>
          </div>
        </div>
        <Button onClick={handleSave}>
          <Save className="h-4 w-4" />
          Save Permissions
        </Button>
      </div>

      <Card>
        <CardContent className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label htmlFor="staff-switcher" className="mb-1.5 block text-xs font-semibold">
              Staff member
            </label>
            <Select
              id="staff-switcher"
              value={staff.id}
              onChange={(e) => navigate(`/staff/${e.target.value}/access`)}
            >
              {staffList.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.fullName} ({s.staffId})
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label htmlFor="staff-role-selector" className="mb-1.5 block text-xs font-semibold">
              Assigned Role
            </label>
            <RoleSelector
              id="staff-role-selector"
              roles={roles}
              value={selectedRoleId}
              onChange={(nextRole) => {
                setSelectedRoleId(nextRole);
                setOverrides({ granted: [], denied: [] });
              }}
            />
          </div>
          <div className="flex flex-col justify-end rounded-xl bg-mint/50 p-3 text-xs">
            <p className="font-semibold text-primary">Permission Summary</p>
            <p className="mt-1 text-muted-foreground">
              <strong>{effective.length}</strong> of {ALL_PERMISSION_KEYS.length} granted ·{' '}
              <strong>{(overrides.granted?.length || 0) + (overrides.denied?.length || 0)}</strong> custom overrides
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="border-b border-border">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <CardTitle className="text-base">Module-wise Permission Matrix</CardTitle>
              <CardDescription>
                Individual overrides take precedence over role defaults.
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={selectAll}>
                Select All
              </Button>
              <Button variant="outline" size="sm" onClick={clearAll}>
                Clear All
              </Button>
              <Button variant="outline" size="sm" onClick={enableAllView}>
                Enable All View
              </Button>
              <Button variant="outline" size="sm" onClick={resetToRoleDefaults}>
                <RotateCcw className="h-3.5 w-3.5" />
                Reset to Role Defaults
              </Button>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-4 text-[11px] font-medium text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-flex h-4 w-4 items-center justify-center rounded bg-primary text-white">
                <CheckCircle2 className="h-3 w-3" />
              </span>
              Inherited from Role (Granted)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-flex h-4 w-4 items-center justify-center rounded bg-amber-500 text-white">
                <ShieldCheck className="h-3 w-3" />
              </span>
              Custom Override (Granted)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-flex h-4 w-4 items-center justify-center rounded border border-danger bg-red-50 text-danger">
                <ShieldAlert className="h-3 w-3" />
              </span>
              Custom Override (Denied)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-4 w-4 rounded border border-border bg-card" />
              Denied
            </span>
          </div>
        </CardHeader>
        <CardContent className="pt-5">
          <PermissionMatrix
            mode="staff"
            roleCode={selectedRoleId}
            rolePermissions={roleDefaultPerms}
            overrides={overrides}
            onToggleStaffOverride={handleToggleOverride}
          />
        </CardContent>
      </Card>
    </section>
  );
}
