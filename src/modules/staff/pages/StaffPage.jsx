import { useEffect, useMemo, useState } from 'react';
import { Download, Plus, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PaginatedSlide } from '@/components/ui/PaginatedSlide';
import { PatientPagination } from '@/modules/patients/components/PatientPagination';
import { DeactivateStaffDialog } from '@/modules/staff/components/DeactivateStaffDialog';
import { StaffFilters } from '@/modules/staff/components/StaffFilters';
import { StaffStats } from '@/modules/staff/components/StaffStats';
import { StaffTable } from '@/modules/staff/components/StaffTable';
import { usePermissions } from '@/modules/staff/hooks/usePermissions';
import { useStaff } from '@/modules/staff/hooks/useStaff';
import { filterStaff } from '@/modules/staff/utils/staffHelpers';
import { useStaffStore } from '@/store/staffStore';

const initialFilters = { query: '', department: '', designation: '', roleId: '', status: '' };

function exportCsv(items, roleMap) {
  const headers = ['Staff ID', 'Name', 'Email', 'Login Email', 'Mobile', 'Designation', 'Role', 'Department', 'Joining Date', 'Status'];
  const rows = items.map((s) => [
    s.staffId,
    s.fullName,
    s.email,
    s.loginEmail,
    s.mobile,
    s.designation,
    roleMap[s.roleId]?.name || s.roleId,
    s.department,
    s.joiningDate,
    s.status,
  ]);
  const esc = (v) => `"${String(v ?? '').replaceAll('"', '""')}"`;
  const csv = [headers, ...rows].map((r) => r.map(esc).join(',')).join('\n');
  const link = document.createElement('a');
  link.href = `data:text/csv;charset=utf-8,${encodeURIComponent(`\uFEFF${csv}`)}`;
  link.download = 'careindia-staff.csv';
  document.body.append(link);
  link.click();
  link.remove();
}

export default function StaffPage() {
  const { staff, stats, roles, roleMap } = useStaff();
  const toggleStaffStatus = useStaffStore((state) => state.toggleStaffStatus);
  const { canCreate, canExport, canView } = usePermissions();

  const [filters, setFilters] = useState(initialFilters);
  const [sort, setSort] = useState({ key: 'staffId', direction: 'asc' });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [statusTarget, setStatusTarget] = useState(null);

  const designations = useMemo(
    () => [...new Set(staff.map((item) => item.designation).filter(Boolean))],
    [staff],
  );

  const filtered = useMemo(
    () =>
      filterStaff(staff, filters).sort((a, b) => {
        const res = String(a[sort.key] ?? '').localeCompare(String(b[sort.key] ?? ''), undefined, {
          numeric: true,
        });
        return sort.direction === 'asc' ? res : -res;
      }),
    [filters, sort, staff],
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const handleToggleConfirm = (member) => {
    try {
      const updated = toggleStaffStatus(member.id);
      toast.success(
        `${updated.fullName} account ${updated.status === 'Active' ? 'activated' : 'deactivated'}`,
      );
      setStatusTarget(null);
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <section className="page-enter space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Staff Management</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage clinic staff accounts, roles, login access, and module permissions.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {canExport('staff') && (
            <Button
              variant="outline"
              onClick={() => {
                exportCsv(filtered, roleMap);
                toast.success(`Exported ${filtered.length} staff records`);
              }}
            >
              <Download className="h-4 w-4" />
              Export CSV
            </Button>
          )}
          {canView('roles') && (
            <Button asChild variant="outline">
              <Link to="/settings/roles">
                <ShieldCheck className="h-4 w-4" />
                Manage Roles
              </Link>
            </Button>
          )}
          {canCreate('staff') && (
            <Button asChild>
              <Link to="/staff/new">
                <Plus className="h-4 w-4" />
                Add Staff
              </Link>
            </Button>
          )}
        </div>
      </div>

      <StaffStats stats={stats} />

      <Card className="overflow-hidden">
        <div className="border-b border-border p-4 sm:p-5">
          <StaffFilters
            filters={filters}
            roles={roles}
            designations={designations}
            count={filtered.length}
            onChange={(key, value) => {
              setFilters((c) => ({ ...c, [key]: value }));
              setPage(1);
            }}
            onClear={() => {
              setFilters(initialFilters);
              setPage(1);
            }}
          />
        </div>
        <PaginatedSlide page={page}>
          <StaffTable
            staff={filtered.slice((page - 1) * pageSize, page * pageSize)}
            roleMap={roleMap}
            sort={sort}
            onSort={(key) =>
              setSort((c) => ({
                key,
                direction: c.key === key && c.direction === 'asc' ? 'desc' : 'asc',
              }))
            }
            onToggleStatus={setStatusTarget}
          />
        </PaginatedSlide>
        <PatientPagination
          page={page}
          pageSize={pageSize}
          total={filtered.length}
          onPageChange={setPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setPage(1);
          }}
        />
      </Card>

      <DeactivateStaffDialog
        staff={statusTarget}
        onClose={() => setStatusTarget(null)}
        onConfirm={handleToggleConfirm}
      />
    </section>
  );
}
