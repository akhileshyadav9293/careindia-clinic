import { Pencil, Plus, ShieldCheck, Trash2, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { usePermissions } from '@/modules/staff/hooks/usePermissions';
import { usePermissionStore } from '@/store/permissionStore';
import { useRoleStore } from '@/store/roleStore';
import { useStaffStore } from '@/store/staffStore';
import { cn } from '@/utils/cn';

export default function RolesPage() {
  const roles = useRoleStore((state) => state.roles);
  const deleteRole = useRoleStore((state) => state.deleteRole);
  const rolePermissions = usePermissionStore((state) => state.rolePermissions);
  const staff = useStaffStore((state) => state.staff);
  const { canCreate, canDelete, canEdit } = usePermissions();

  const handleDelete = (role) => {
    if (staff.some((s) => s.roleId === role.id)) {
      toast.error('Reassign staff members before deleting this custom role.');
      return;
    }
    try {
      deleteRole(role.id);
      toast.success(`Role "${role.name}" deleted`);
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <section className="page-enter space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Role Management</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage default clinic roles and create custom roles with tailored module permissions.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link to="/permissions">Permission Matrix</Link>
          </Button>
          {canCreate('roles') && (
            <Button asChild>
              <Link to="/settings/roles/new">
                <Plus className="h-4 w-4" />
                Create Custom Role
              </Link>
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {roles.map((role) => {
          const permCount = (rolePermissions[role.id] || []).length;
          const staffCount = staff.filter((s) => s.roleId === role.id).length;

          return (
            <Card key={role.id} variant="interactive" className="flex flex-col justify-between">
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold',
                      role.color || 'bg-mint text-primary',
                    )}
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {role.name}
                  </span>
                  <span className="rounded-full bg-muted px-2.5 py-0.5 text-[10px] font-semibold uppercase text-muted-foreground">
                    {role.isSystem ? 'Default' : 'Custom'}
                  </span>
                </div>
                <CardTitle className="mt-3 text-base">{role.name}</CardTitle>
                <CardDescription className="text-xs leading-5">{role.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex items-center justify-between border-t border-border/60 pt-4">
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1 font-medium text-foreground">
                    <Users className="h-3.5 w-3.5 text-primary" />
                    {staffCount} staff
                  </span>
                  <span>{role.id === 'super_admin' ? 'All' : permCount} permissions</span>
                </div>
                <div className="flex gap-1">
                  {canEdit('roles') && (
                    <Button asChild variant="outline" size="sm">
                      <Link to={`/settings/roles/${role.id}/edit`}>
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </Link>
                    </Button>
                  )}
                  {!role.isSystem && canDelete('roles') && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-danger hover:bg-red-50"
                      onClick={() => handleDelete(role)}
                      aria-label={`Delete ${role.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
