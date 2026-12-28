import { useEffect, useState } from 'react';
import { RotateCcw, Save, ShieldCheck, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { PermissionMatrix } from '@/modules/staff/components/PermissionMatrix';
import { RoleSelector } from '@/modules/staff/components/RoleSelector';
import { ALL_PERMISSION_KEYS } from '@/modules/staff/data/permissionData';
import { usePermissionStore } from '@/store/permissionStore';
import { useRoleStore } from '@/store/roleStore';

export default function PermissionsPage() {
  const roles = useRoleStore((state) => state.roles);
  const rolePermissionsMap = usePermissionStore((state) => state.rolePermissions);
  const updateRolePermissions = usePermissionStore((state) => state.updateRolePermissions);
  const resetRolePermissions = usePermissionStore((state) => state.resetRolePermissions);

  const [selectedRoleId, setSelectedRoleId] = useState('operator');
  const [selected, setSelected] = useState(() => rolePermissionsMap.operator || []);

  useEffect(() => {
    setSelected(rolePermissionsMap[selectedRoleId] || []);
  }, [rolePermissionsMap, selectedRoleId]);

  const toggle = (key) =>
    setSelected((current) =>
      current.includes(key) ? current.filter((item) => item !== key) : [...current, key],
    );

  const save = () => {
    try {
      updateRolePermissions(selectedRoleId, selected);
      toast.success(`Permissions saved for role "${selectedRoleId}"`);
    } catch (error) {
      toast.error(error.message);
    }
  };

  const reset = () => {
    try {
      const defaults = resetRolePermissions(selectedRoleId);
      setSelected(defaults);
      toast.info(`Reset "${selectedRoleId}" permissions to role defaults`);
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <section className="page-enter space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Permissions</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Module-wise Role-Based Access Control (RBAC). Customize role defaults or assign staff-level overrides.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link to="/staff">
              <Users className="h-4 w-4" />
              Staff Access Overrides
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/settings/roles">Manage Roles</Link>
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader className="border-b border-border">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0B5261] to-[#17A2B8] text-white shadow-lg shadow-cyan-900/20">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <div>
                <CardTitle>Module Permission Matrix</CardTitle>
                <CardDescription>
                  Select a role to customize its View, Create, Edit, Delete, Export, Print, Approve & Manage access.
                </CardDescription>
              </div>
            </div>
            <div className="w-full sm:w-64">
              <RoleSelector
                roles={roles}
                value={selectedRoleId}
                onChange={setSelectedRoleId}
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelected([...ALL_PERMISSION_KEYS])}
                disabled={selectedRoleId === 'super_admin'}
              >
                Select All
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelected([])}
                disabled={selectedRoleId === 'super_admin'}
              >
                Clear All
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelected(ALL_PERMISSION_KEYS.filter((k) => k.endsWith('.view')))}
                disabled={selectedRoleId === 'super_admin'}
              >
                Enable All View Permissions
              </Button>
            </div>
            <p className="text-xs font-medium text-muted-foreground">
              <strong>{selectedRoleId === 'super_admin' ? ALL_PERMISSION_KEYS.length : selected.length}</strong> of{' '}
              {ALL_PERMISSION_KEYS.length} permissions enabled
            </p>
          </div>
        </CardHeader>

        <CardContent className="pt-6">
          <PermissionMatrix
            mode="role"
            roleCode={selectedRoleId}
            rolePermissions={selected}
            onToggleRolePermission={toggle}
          />

          <div className="mt-6 flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="h-4 w-4 text-primary" />
              Changes apply immediately to all staff assigned to this role.
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={reset}
                disabled={selectedRoleId === 'super_admin'}
              >
                <RotateCcw className="h-4 w-4" />
                Reset to Role Defaults
              </Button>
              <Button onClick={save} disabled={selectedRoleId === 'super_admin'}>
                <Save className="h-4 w-4" />
                Save Permissions
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
