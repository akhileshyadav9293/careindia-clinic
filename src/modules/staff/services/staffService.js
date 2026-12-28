import { STORAGE_KEYS } from '@/constants/app';
import { staffSeedData } from '@/modules/staff/data/staffData';
import { storageService } from '@/services/storageService';

const storageKey = STORAGE_KEYS.staff || 'careindia.staff';
const clone = (v) => structuredClone(v);

function loadSnapshot() {
  const stored = storageService.getItem(storageKey);
  if (!stored || !Array.isArray(stored.staff)) {
    const initial = {
      staff: clone(staffSeedData),
      nextSequence: 1001 + staffSeedData.length,
    };
    storageService.setItem(storageKey, initial);
    return initial;
  }
  return {
    staff: stored.staff,
    nextSequence: Math.max(
      Number(stored.nextSequence) || 1001,
      ...stored.staff.map((s) => Number(s.staffId?.split('-').at(-1)) + 1 || 1001),
      1001 + staffSeedData.length,
    ),
  };
}

function saveSnapshot(snapshot) {
  if (!storageService.setItem(storageKey, snapshot)) {
    throw new Error('Staff data could not be saved.');
  }
  return clone(snapshot);
}

function addStaff(input) {
  const snapshot = loadSnapshot();
  const cleanLogin = String(input.loginEmail || '').trim().toLowerCase();
  if (snapshot.staff.some((s) => s.loginEmail.toLowerCase() === cleanLogin)) {
    throw new Error('A staff account with this login email already exists.');
  }
  let sequence = snapshot.nextSequence;
  while (snapshot.staff.some((s) => s.staffId === `CI-STF-${sequence}`)) sequence += 1;

  const record = {
    ...input,
    id: String(sequence),
    staffId: `CI-STF-${sequence}`,
    loginEmail: cleanLogin,
    email: String(input.email || '').trim().toLowerCase(),
    createdAt: new Date().toISOString(),
  };
  const saved = saveSnapshot({
    staff: [record, ...snapshot.staff],
    nextSequence: sequence + 1,
  });
  return { staff: record, snapshot: saved };
}

function updateStaff(id, updates) {
  const snapshot = loadSnapshot();
  const index = snapshot.staff.findIndex((s) => s.id === String(id) || s.staffId === String(id));
  if (index === -1) throw new Error('Staff member not found.');

  const cleanLogin = String(updates.loginEmail || snapshot.staff[index].loginEmail)
    .trim()
    .toLowerCase();
  const duplicate = snapshot.staff.some(
    (s, idx) => idx !== index && s.loginEmail.toLowerCase() === cleanLogin,
  );
  if (duplicate) throw new Error('Another staff member already uses this login email.');

  const updated = {
    ...snapshot.staff[index],
    ...updates,
    loginEmail: cleanLogin,
  };
  snapshot.staff[index] = updated;
  saveSnapshot(snapshot);
  return updated;
}

function toggleStaffStatus(id) {
  const snapshot = loadSnapshot();
  const index = snapshot.staff.findIndex((s) => s.id === String(id) || s.staffId === String(id));
  if (index === -1) throw new Error('Staff member not found.');
  const current = snapshot.staff[index];
  const nextStatus = current.status === 'Active' ? 'Inactive' : 'Active';
  snapshot.staff[index] = { ...current, status: nextStatus };
  saveSnapshot(snapshot);
  return snapshot.staff[index];
}

export const staffService = {
  getSnapshot: loadSnapshot,
  getStaffList: () => loadSnapshot().staff,
  getStaffById: (id) =>
    loadSnapshot().staff.find((s) => s.id === String(id) || s.staffId === String(id)) || null,
  getStaffByLoginEmail: (email) =>
    loadSnapshot().staff.find(
      (s) => s.loginEmail.toLowerCase() === String(email || '').trim().toLowerCase(),
    ) || null,
  addStaff,
  updateStaff,
  toggleStaffStatus,
};
