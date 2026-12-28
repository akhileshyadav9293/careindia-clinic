export function getStaffInitials(name = '') {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!parts.length) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function filterStaff(staffList, filters = {}) {
  const q = String(filters.query || '').trim().toLowerCase();
  return staffList.filter((item) => {
    const matchesQuery =
      !q ||
      [item.fullName, item.staffId, item.email, item.loginEmail, item.mobile, item.designation].some(
        (val) => String(val || '').toLowerCase().includes(q),
      );
    const matchesDept = !filters.department || item.department === filters.department;
    const matchesDesig = !filters.designation || item.designation === filters.designation;
    const matchesRole = !filters.roleId || item.roleId === filters.roleId;
    const matchesStatus = !filters.status || item.status === filters.status;
    return matchesQuery && matchesDept && matchesDesig && matchesRole && matchesStatus;
  });
}
