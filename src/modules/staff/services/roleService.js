import { STORAGE_KEYS } from '@/constants/app';
import { defaultRolesSeed } from '@/modules/staff/data/roleData';
import { storageService } from '@/services/storageService';

const storageKey = STORAGE_KEYS.roles || 'careindia.roles';
const clone = (v) => structuredClone(v);

function loadRoles() {
  const stored = storageService.getItem(storageKey);
  if (!Array.isArray(stored) || stored.length === 0) {
    const initial = clone(defaultRolesSeed);
    storageService.setItem(storageKey, initial);
    return initial;
  }
  return stored;
}

function saveRoles(roles) {
  if (!storageService.setItem(storageKey, roles)) {
    throw new Error('Roles could not be saved.');
  }
  return clone(roles);
}

function createRole({ name, description }) {
  const roles = loadRoles();
  const cleanName = String(name || '').trim();
  if (!cleanName) throw new Error('Role name is required.');
  const code = cleanName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  if (!code) throw new Error('Enter a valid role name.');
  if (roles.some((r) => r.id === code || r.name.toLowerCase() === cleanName.toLowerCase())) {
    throw new Error('A role with this name already exists.');
  }
  const role = {
    id: code,
    code,
    name: cleanName,
    description: String(description || '').trim(),
    isSystem: false,
    color: 'bg-teal-50 text-primary',
    createdAt: new Date().toISOString(),
  };
  saveRoles([...roles, role]);
  return role;
}

function updateRole(id, { name, description }) {
  const roles = loadRoles();
  const index = roles.findIndex((r) => r.id === id);
  if (index === -1) throw new Error('Role not found.');
  const cleanName = String(name || '').trim();
  if (!cleanName) throw new Error('Role name is required.');
  roles[index] = {
    ...roles[index],
    name: cleanName,
    description: String(description || '').trim(),
  };
  saveRoles(roles);
  return roles[index];
}

function deleteRole(id) {
  const roles = loadRoles();
  const target = roles.find((r) => r.id === id);
  if (!target) throw new Error('Role not found.');
  if (target.isSystem) throw new Error('Default system roles cannot be deleted.');
  const next = roles.filter((r) => r.id !== id);
  saveRoles(next);
  return target;
}

export const roleService = {
  getRoles: loadRoles,
  getRoleById: (id) => loadRoles().find((r) => r.id === id || r.code === id) || null,
  createRole,
  updateRole,
  deleteRole,
};
