import { ArrowDown, ArrowUp, Eye, KeyRound, Pencil, Power, Users } from 'lucide-react';
import { format } from 'date-fns';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { getStaffInitials } from '@/modules/staff/utils/staffHelpers';
import { usePermissions } from '@/modules/staff/hooks/usePermissions';
import { cn } from '@/utils/cn';

const columns = [
  ['staffId', 'Staff ID'],
  ['fullName', 'Staff'],
  ['email', 'Contact'],
  ['designation', 'Designation'],
  ['roleId', 'Assigned Role'],
  ['department', 'Department'],
  ['joiningDate', 'Joining Date'],
  ['status', 'Status'],
];

export function StaffTable({ staff, roleMap, sort, onSort, onToggleStatus }) {
  const { canEdit, canManage } = usePermissions();
  const allowEdit = canEdit('staff');
  const allowAccess = canManage('staff') || canManage('roles');

  if (!staff.length) {
    return (
      <div className="flex min-h-72 flex-col items-center justify-center px-6 py-12 text-center">
        <Users className="h-10 w-10 text-primary/40" />
        <h3 className="mt-4 font-semibold text-foreground">No staff members found</h3>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          Adjust your search or filters, or add a new staff member.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[1120px] text-left">
          <thead className="border-y border-border bg-muted/50 text-[10px] uppercase text-slate-400">
            <tr>
              {columns.map(([key, label]) => (
                <th key={key} className="px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() => onSort(key)}
                    className="inline-flex items-center gap-1 font-semibold uppercase tracking-wider hover:text-primary"
                  >
                    {label}
                    {sort.key === key &&
                      (sort.direction === 'asc' ? (
                        <ArrowUp className="h-3 w-3" />
                      ) : (
                        <ArrowDown className="h-3 w-3" />
                      ))}
                  </button>
                </th>
              ))}
              <th className="px-4 py-3.5 text-right text-[10px] font-semibold uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {staff.map((member) => {
              const role = roleMap[member.roleId];
              return (
                <tr key={member.id} className="transition-colors hover:bg-muted/40">
                  <td className="whitespace-nowrap px-4 py-4 text-xs font-bold text-primary">
                    {member.staffId}
                  </td>
                  <td className="px-4 py-4">
                    <Link to={`/staff/${member.id}`} className="flex items-center gap-3">
                      {member.profilePhoto ? (
                        <img
                          src={member.profilePhoto}
                          alt={member.fullName}
                          className="h-9 w-9 shrink-0 rounded-full object-cover"
                        />
                      ) : (
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-mint text-xs font-bold text-primary">
                          {getStaffInitials(member.fullName)}
                        </span>
                      )}
                      <span className="min-w-0">
                        <span className="block font-semibold text-foreground hover:text-primary">
                          {member.fullName}
                        </span>
                        <span className="block text-[11px] text-muted-foreground">
                          {member.employmentType}
                        </span>
                      </span>
                    </Link>
                  </td>
                  <td className="px-4 py-4 text-xs">
                    <p className="font-medium text-foreground">{member.email}</p>
                    <p className="text-[11px] text-muted-foreground">{member.mobile}</p>
                  </td>
                  <td className="px-4 py-4 text-xs font-medium text-foreground">{member.designation}</td>
                  <td className="px-4 py-4">
                    <span
                      className={cn(
                        'whitespace-nowrap inline-flex rounded-full  px-2.5 py-1 text-[11px] font-semibold',
                        role?.color || 'bg-mint text-primary',
                      )}
                    >
                      {role?.name || member.roleId}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-xs text-muted-foreground">{member.department}</td>
                  <td className="whitespace-nowrap px-4 py-4 text-xs text-muted-foreground">
                    {format(new Date(`${member.joiningDate}T00:00:00`), 'd MMM yyyy')}
                  </td>
                  <td className="px-4 py-4">
                    <span
                      className={cn(
                        'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold',
                        member.status === 'Active'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-red-50 text-danger',
                      )}
                    >
                      <span
                        className={cn(
                          'h-1.5 w-1.5 rounded-full',
                          member.status === 'Active' ? 'bg-emerald-600' : 'bg-danger',
                        )}
                      />
                      {member.status}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex justify-end gap-1">
                      <Button asChild variant="ghost" size="icon" className="h-8 w-8" title="View profile">
                        <Link to={`/staff/${member.id}`} aria-label={`View ${member.fullName}`}>
                          <Eye className="h-4 w-4" />
                        </Link>
                      </Button>
                      {allowEdit && (
                        <Button asChild variant="ghost" size="icon" className="h-8 w-8" title="Edit staff">
                          <Link to={`/staff/${member.id}/edit`} aria-label={`Edit ${member.fullName}`}>
                            <Pencil className="h-4 w-4" />
                          </Link>
                        </Button>
                      )}
                      {allowAccess && (
                        <Button
                          asChild
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-primary"
                          title="Access & permissions"
                        >
                          <Link
                            to={`/staff/${member.id}/access`}
                            aria-label={`Manage access for ${member.fullName}`}
                          >
                            <KeyRound className="h-4 w-4" />
                          </Link>
                        </Button>
                      )}
                      {allowEdit && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className={cn(
                            'h-8 w-8',
                            member.status === 'Active'
                              ? 'text-amber-600 hover:bg-amber-50'
                              : 'text-emerald-600 hover:bg-emerald-50',
                          )}
                          onClick={() => onToggleStatus(member)}
                          title={member.status === 'Active' ? 'Deactivate account' : 'Activate account'}
                          aria-label={
                            member.status === 'Active'
                              ? `Deactivate ${member.fullName}`
                              : `Activate ${member.fullName}`
                          }
                        >
                          <Power className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="divide-y divide-border md:hidden">
        {staff.map((member) => {
          const role = roleMap[member.roleId];
          return (
            <article key={member.id} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-mint text-xs font-bold text-primary">
                    {getStaffInitials(member.fullName)}
                  </span>
                  <div>
                    <p className="text-xs font-bold text-primary">{member.staffId}</p>
                    <Link to={`/staff/${member.id}`} className="font-semibold text-foreground">
                      {member.fullName}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      {member.designation} · {member.department}
                    </p>
                  </div>
                </div>
                <span
                  className={cn(
                    'rounded-full px-2.5 py-0.5 text-[10px] font-semibold',
                    member.status === 'Active'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-red-50 text-danger',
                  )}
                >
                  {member.status}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                <span>{role?.name || member.roleId}</span>
                <span>{member.mobile}</span>
              </div>
              <div className="mt-3 flex gap-2">
                <Button asChild variant="outline" size="sm" className="flex-1">
                  <Link to={`/staff/${member.id}`}>View</Link>
                </Button>
                {allowAccess && (
                  <Button asChild variant="outline" size="sm" className="flex-1">
                    <Link to={`/staff/${member.id}/access`}>Permissions</Link>
                  </Button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
