import { ALL_PERMISSION_KEYS } from '@/modules/staff/data/permissionData';

export function resolveEffectivePermissions(rolePermissions = [], overrides = { granted: [], denied: [] }, roleCode = '') {
  if (roleCode === 'super_admin') {
    return [...ALL_PERMISSION_KEYS];
  }
  const base = new Set(Array.isArray(rolePermissions) ? rolePermissions : []);
  const granted = Array.isArray(overrides?.granted) ? overrides.granted : [];
  const denied = new Set(Array.isArray(overrides?.denied) ? overrides.denied : []);

  granted.forEach((key) => base.add(key));
  denied.forEach((key) => base.delete(key));
  return [...base];
}

export function getPermissionSource(permissionKey, rolePermissions = [], overrides = { granted: [], denied: [] }, roleCode = '') {
  if (roleCode === 'super_admin') {
    return { status: 'granted', source: 'inherited', label: 'Inherited from Super Admin' };
  }
  const inRole = rolePermissions.includes(permissionKey);
  const inGranted = (overrides?.granted || []).includes(permissionKey);
  const inDenied = (overrides?.denied || []).includes(permissionKey);

  if (inDenied) {
    return { status: 'denied', source: 'override', label: 'Custom Override (Denied)' };
  }
  if (inGranted && !inRole) {
    return { status: 'granted', source: 'override', label: 'Custom Override (Granted)' };
  }
  if (inRole) {
    return { status: 'granted', source: 'inherited', label: 'Inherited from Role' };
  }
  return { status: 'denied', source: 'inherited', label: 'Denied' };
}

export function hasPermission(effectivePermissions = [], permissionKey, roleCode = '') {
  if (roleCode === 'super_admin') return true;
  if (!permissionKey) return true;
  if (Array.isArray(effectivePermissions)) {
    return effectivePermissions.includes(permissionKey);
  }
  return false;
}

export function hasModuleAccess(effectivePermissions = [], moduleKey, roleCode = '') {
  if (roleCode === 'super_admin') return true;
  return effectivePermissions.some((key) => key.startsWith(`${moduleKey}.`));
}

export function canView(effectivePermissions, moduleKey, roleCode = '') {
  return hasPermission(effectivePermissions, `${moduleKey}.view`, roleCode);
}

export function canCreate(effectivePermissions, moduleKey, roleCode = '') {
  return hasPermission(effectivePermissions, `${moduleKey}.create`, roleCode);
}

export function canEdit(effectivePermissions, moduleKey, roleCode = '') {
  return hasPermission(effectivePermissions, `${moduleKey}.edit`, roleCode);
}

export function canDelete(effectivePermissions, moduleKey, roleCode = '') {
  return hasPermission(effectivePermissions, `${moduleKey}.delete`, roleCode);
}

export function canExport(effectivePermissions, moduleKey, roleCode = '') {
  return hasPermission(effectivePermissions, `${moduleKey}.export`, roleCode);
}

export function canPrint(effectivePermissions, moduleKey, roleCode = '') {
  return hasPermission(effectivePermissions, `${moduleKey}.print`, roleCode);
}

export function canApprove(effectivePermissions, moduleKey, roleCode = '') {
  return hasPermission(effectivePermissions, `${moduleKey}.approve`, roleCode);
}

export function canManage(effectivePermissions, moduleKey, roleCode = '') {
  return hasPermission(effectivePermissions, `${moduleKey}.manage`, roleCode);
}
