import { Check, Minus, ShieldAlert } from 'lucide-react';
import { PERMISSION_ACTIONS, PERMISSION_MODULES } from '@/modules/staff/data/permissionData';
import { getPermissionSource } from '@/modules/staff/utils/permissionHelpers';
import { cn } from '@/utils/cn';

export function PermissionMatrix({
  mode = 'role', // 'role' | 'staff'
  roleCode = 'operator',
  rolePermissions = [],
  overrides = { granted: [], denied: [] },
  onToggleRolePermission,
  onToggleStaffOverride,
  disabled = false,
}) {
  const isSuperAdmin = roleCode === 'super_admin';

  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full min-w-[820px] text-left text-xs">
        <thead className="border-b border-border bg-muted/50 text-[10px] uppercase tracking-wider text-muted-foreground">
          <tr>
            <th className="px-4 py-3.5 font-bold">Module</th>
            {PERMISSION_ACTIONS.map((action) => (
              <th key={action.key} className="px-2.5 py-3.5 text-center font-bold">
                {action.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {PERMISSION_MODULES.map((mod) => (
            <tr key={mod.key} className="hover:bg-muted/30">
              <td className="px-4 py-3.5 font-semibold text-foreground">{mod.label}</td>
              {PERMISSION_ACTIONS.map((action) => {
                const supported = mod.actions.includes(action.key);
                if (!supported) {
                  return (
                    <td key={action.key} className="px-2.5 py-3.5 text-center text-muted-foreground/40">
                      <Minus className="mx-auto h-3.5 w-3.5" aria-hidden="true" />
                    </td>
                  );
                }

                const permKey = `${mod.key}.${action.key}`;
                if (mode === 'role') {
                  const checked = isSuperAdmin || rolePermissions.includes(permKey);
                  return (
                    <td key={action.key} className="px-2.5 py-3.5 text-center">
                      <button
                        type="button"
                        disabled={disabled || isSuperAdmin}
                        onClick={() => onToggleRolePermission?.(permKey)}
                        aria-label={`${mod.label} ${action.label}`}
                        aria-pressed={checked}
                        className={cn(
                          'mx-auto flex h-7 w-7 items-center justify-center rounded-lg border transition-all',
                          checked
                            ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                            : 'border-border bg-card text-muted-foreground hover:border-primary/50',
                          (disabled || isSuperAdmin) && 'cursor-not-allowed opacity-70',
                        )}
                      >
                        {checked && <Check className="h-3.5 w-3.5" />}
                      </button>
                    </td>
                  );
                }

                // Staff override mode
                const info = getPermissionSource(permKey, rolePermissions, overrides, roleCode);
                const granted = info.status === 'granted';
                const isOverride = info.source === 'override';

                return (
                  <td key={action.key} className="px-2.5 py-3.5 text-center">
                    <button
                      type="button"
                      disabled={disabled || isSuperAdmin}
                      onClick={() => onToggleStaffOverride?.(permKey, info)}
                      title={info.label}
                      aria-label={`${mod.label} ${action.label}: ${info.label}`}
                      aria-pressed={granted}
                      className={cn(
                        'relative mx-auto flex h-7 w-7 items-center justify-center rounded-lg border transition-all',
                        granted && !isOverride && 'border-primary bg-primary text-white',
                        granted && isOverride && 'border-amber-500 bg-amber-500 text-white ring-2 ring-amber-500/25',
                        !granted && isOverride && 'border-danger bg-red-50 text-danger ring-2 ring-red-500/20',
                        !granted && !isOverride && 'border-border bg-card text-muted-foreground hover:border-primary/40',
                        (disabled || isSuperAdmin) && 'cursor-not-allowed opacity-70',
                      )}
                    >
                      {granted ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : isOverride ? (
                        <ShieldAlert className="h-3.5 w-3.5" />
                      ) : null}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
