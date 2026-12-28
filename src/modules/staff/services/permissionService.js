import { STORAGE_KEYS } from '@/constants/app';
import {
  ALL_PERMISSION_KEYS,
  DEFAULT_ROLE_PERMISSIONS,
} from '@/modules/staff/data/permissionData';
import { resolveEffectivePermissions } from '@/modules/staff/utils/permissionHelpers';
import { storageService } from '@/services/storageService';

const rolePermKey = STORAGE_KEYS.rolePermissions || 'careindia.role.permissions';
const staffOverrideKey = STORAGE_KEYS.staffOverrides || 'careindia.staff.overrides';
const validKeys = new Set(ALL_PERMISSION_KEYS);

function sanitizeList(list = []) {
  if (!Array.isArray(list)) return [];
  return [...new Set(list.filter((k) => validKeys.has(k)))];
}

function loadRolePermissions() {
  const stored = storageService.getItem(rolePermKey);
  if (!stored || typeof stored !== 'object') {
    const initial = structuredClone(DEFAULT_ROLE_PERMISSIONS);
    storageService.setItem(rolePermKey, initial);
    return initial;
  }
  const merged = { ...structuredClone(DEFAULT_ROLE_PERMISSIONS), ...stored };
  Object.keys(merged).forEach((roleId) => {
    merged[roleId] = sanitizeList(merged[roleId]);
  });
  return merged;
}

function saveRolePermissions(map) {
  if (!storageService.setItem(rolePermKey, map)) {
    throw new Error('Role permissions could not be saved.');
  }
  return map;
}

function setRolePermissions(roleId, permissions) {
  const map = loadRolePermissions();
  map[roleId] = roleId === 'super_admin' ? [...ALL_PERMISSION_KEYS] : sanitizeList(permissions);
  saveRolePermissions(map);
  if (roleId === 'operator') {
    storageService.setItem(STORAGE_KEYS.operatorPermissions, map.operator);
  }
  return map[roleId];
}

function resetRolePermissions(roleId) {
  const defaults = DEFAULT_ROLE_PERMISSIONS[roleId] || [];
  return setRolePermissions(roleId, defaults);
}

function loadStaffOverrides() {
  const stored = storageService.getItem(staffOverrideKey);
  if (!stored || typeof stored !== 'object') {
    storageService.setItem(staffOverrideKey, {});
    return {};
  }
  return stored;
}

function setStaffOverrides(staffId, overrides) {
  const map = loadStaffOverrides();
  const clean = {
    granted: sanitizeList(overrides?.granted || []),
    denied: sanitizeList(overrides?.denied || []),
  };
  if (!clean.granted.length && !clean.denied.length) {
    delete map[String(staffId)];
  } else {
    map[String(staffId)] = clean;
  }
  if (!storageService.setItem(staffOverrideKey, map)) {
    throw new Error('Staff permission overrides could not be saved.');
  }
  return clean;
}

function getEffectivePermissionsForUser(user) {
  if (!user) return [];
  const roleCode = user.roleCode || user.role || 'operator';
  const roleMap = loadRolePermissions();
  const rolePerms = roleMap[roleCode] || [];
  const overrideMap = loadStaffOverrides();
  const staffOverride = user.staffId ? overrideMap[String(user.staffId)] || overrideMap[String(user.id)] : null;
  return resolveEffectivePermissions(rolePerms, staffOverride, roleCode);
}

export const permissionService = {
  getRolePermissionsMap: loadRolePermissions,
  getRolePermissions: (roleId) => loadRolePermissions()[roleId] || [],
  setRolePermissions,
  resetRolePermissions,
  getStaffOverridesMap: loadStaffOverrides,
  getStaffOverrides: (staffId) => loadStaffOverrides()[String(staffId)] || { granted: [], denied: [] },
  setStaffOverrides,
  getEffectivePermissionsForUser,
};
