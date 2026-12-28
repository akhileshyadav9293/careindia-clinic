import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Save } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { FormField } from '@/modules/patients/components/FormField';
import { PermissionMatrix } from '@/modules/staff/components/PermissionMatrix';
import { ALL_PERMISSION_KEYS } from '@/modules/staff/data/permissionData';
import { CUSTOM_ROLE_TEMPLATES } from '@/modules/staff/data/roleData';
import { roleSchema } from '@/modules/staff/validations/roleSchema';
import { usePermissionStore } from '@/store/permissionStore';
import { useRoleStore } from '@/store/roleStore';

export default function CreateRolePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const existingRole = useRoleStore((state) => (id ? state.getRoleById(id) : null));
  const createRole = useRoleStore((state) => state.createRole);
  const updateRole = useRoleStore((state) => state.updateRole);
  const rolePermissionsMap = usePermissionStore((state) => state.rolePermissions);
  const refreshPermissions = usePermissionStore((state) => state.refreshPermissions);

  const [permissions, setPermissions] = useState(
    () => (id ? rolePermissionsMap[id] || [] : ['dashboard.view']),
  );

  const form = useForm({
    resolver: zodResolver(roleSchema),
    defaultValues: {
      name: existingRole?.name || '',
      description: existingRole?.description || '',
    },
  });

  useEffect(() => {
    if (existingRole) {
      form.reset({ name: existingRole.name, description: existingRole.description });
      setPermissions(rolePermissionsMap[existingRole.id] || []);
    }
  }, [existingRole, form, rolePermissionsMap]);

  const togglePermission = (permKey) => {
    setPermissions((current) =>
      current.includes(permKey) ? current.filter((k) => k !== permKey) : [...current, permKey],
    );
  };

  const onSubmit = form.handleSubmit((data) => {
    try {
      if (isEdit && existingRole) {
        updateRole(existingRole.id, data, permissions);
        refreshPermissions();
        toast.success(`Role "${data.name}" updated`);
      } else {
        createRole(data, permissions);
        refreshPermissions();
        toast.success(`Custom role "${data.name}" created`);
      }
      navigate('/settings/roles');
    } catch (error) {
      toast.error(error.message);
    }
  });

  return (
    <section className="page-enter space-y-6">
      <div className="flex items-start gap-3">
        <Button asChild variant="outline" size="icon">
          <Link to="/settings/roles" aria-label="Back to roles">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">
            {isEdit ? `Edit Role: ${existingRole?.name || id}` : 'Create Custom Role'}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Define role details and default module-wise permissions.
          </p>
        </div>
      </div>

      <form onSubmit={onSubmit} className="space-y-6" noValidate>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Role Details</CardTitle>
            {!isEdit && (
              <CardDescription>
                Quick templates:{' '}
                {CUSTOM_ROLE_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl}
                    type="button"
                    onClick={() =>
                      form.setValue('name', tpl, { shouldValidate: true })
                    }
                    className="mr-2 inline-block text-xs font-semibold text-primary hover:underline"
                  >
                    {tpl}
                  </button>
                ))}
              </CardDescription>
            )}
          </CardHeader>
          <CardContent className="grid gap-5 sm:grid-cols-2">
            <FormField label="Role Name" htmlFor="name" error={form.formState.errors.name} required>
              <Input
                placeholder="e.g. Front Desk Operator"
                disabled={existingRole?.isSystem}
                {...form.register('name')}
              />
            </FormField>
            <FormField
              label="Description"
              htmlFor="description"
              error={form.formState.errors.description}
              required
            >
              <Textarea rows={2} placeholder="Describe what this role manages" {...form.register('description')} />
            </FormField>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-base">Default Role Permissions ({permissions.length})</CardTitle>
              <CardDescription>
                Staff assigned to this role inherit these permissions automatically.
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setPermissions([...ALL_PERMISSION_KEYS])}
              >
                Select All
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setPermissions(ALL_PERMISSION_KEYS.filter((k) => k.endsWith('.view')))}
              >
                Enable All View
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={() => setPermissions([])}>
                Clear All
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <PermissionMatrix
              mode="role"
              roleCode={existingRole?.id || 'custom'}
              rolePermissions={permissions}
              onToggleRolePermission={togglePermission}
            />
          </CardContent>
        </Card>

        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => navigate('/settings/roles')}>
            Cancel
          </Button>
          <Button type="submit" size="lg">
            <Save className="h-4 w-4" />
            {isEdit ? 'Save role changes' : 'Create role'}
          </Button>
        </div>
      </form>
    </section>
  );
}
