import { useMemo, useState } from 'react';
import { Check, RotateCcw, ShieldCheck, UserCog } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { defaultOperatorPermissions, permissionOptions } from '@/modules/auth/constants/permissions';
import { usePermissionStore } from '@/store/permissionStore';

export default function PermissionsPage() {
  const operatorPermissions = usePermissionStore((state) => state.operatorPermissions);
  const updateOperatorPermissions = usePermissionStore((state) => state.updateOperatorPermissions);
  const [selected, setSelected] = useState(operatorPermissions);

  const groups = useMemo(
    () =>
      permissionOptions.reduce((result, option) => {
        result[option.group] = [...(result[option.group] || []), option];
        return result;
      }, {}),
    [],
  );

  const toggle = (key) =>
    setSelected((current) =>
      current.includes(key) ? current.filter((item) => item !== key) : [...current, key],
    );

  const save = () => {
    try {
      updateOperatorPermissions(selected);
      toast.success('Operator permissions saved');
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <section className="page-enter space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Permissions</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Control module access for the Clinic Operator role. Admin always retains full access.
        </p>
      </div>

      <Card>
        <CardHeader className="border-b border-border">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0B5261] to-[#17A2B8] text-white shadow-lg shadow-cyan-900/20">
              <UserCog className="h-5 w-5" />
            </span>
            <div>
              <CardTitle>Operator permissions</CardTitle>
              <CardDescription>
                Choose what the CareIndia Operator role can view and manage across the clinic.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid gap-4 xl:grid-cols-2">
            {Object.entries(groups).map(([group, options]) => (
              <div key={group} className="rounded-xl border border-border p-4">
                <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  {group}
                </h2>
                <div className="mt-3 space-y-2">
                  {options.map((option) => (
                    <label
                      key={option.key}
                      className="flex cursor-pointer items-center justify-between gap-3 rounded-lg p-2.5 transition hover:bg-muted/50"
                    >
                      <span className="text-sm font-medium text-foreground">{option.label}</span>
                      <span
                        className={`relative flex h-5 w-5 items-center justify-center rounded border transition ${
                          selected.includes(option.key)
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-input bg-card'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={selected.includes(option.key)}
                          onChange={() => toggle(option.key)}
                          className="sr-only"
                        />
                        {selected.includes(option.key) && (
                          <Check className="pointer-events-none h-3.5 w-3.5" />
                        )}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="h-4 w-4 text-primary" />
              Changes apply to Operator sessions immediately.
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setSelected(defaultOperatorPermissions)}>
                <RotateCcw className="h-4 w-4" />
                Reset defaults
              </Button>
              <Button onClick={save}>Save permissions</Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
