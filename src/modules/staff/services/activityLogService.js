import { STORAGE_KEYS } from '@/constants/app';
import { storageService } from '@/services/storageService';

const storageKey = STORAGE_KEYS.activityLogs || 'careindia.activity.logs';

function seedLogs() {
  const now = Date.now();
  const h = (hrs) => new Date(now - hrs * 3600000).toISOString();
  return [
    { id: 'act-1', staffId: '1002', staffCode: 'CI-STF-1002', staffName: 'Rahul Kulkarni', action: 'Logged in', detail: 'Signed into Clinic Operator workspace', category: 'auth', timestamp: h(1) },
    { id: 'act-2', staffId: '1002', staffCode: 'CI-STF-1002', staffName: 'Rahul Kulkarni', action: 'Updated appointment', detail: 'Confirmed slot for CI-PT-1002', category: 'appointment', timestamp: h(3) },
    { id: 'act-3', staffId: '1003', staffCode: 'CI-STF-1003', staffName: 'Sneha Joshi', action: 'Created patient', detail: 'Registered new patient record', category: 'patient', timestamp: h(5) },
    { id: 'act-4', staffId: '1004', staffCode: 'CI-STF-1004', staffName: 'Vikramaditya Patil', action: 'Added expense', detail: 'Submitted monthly electricity bill CI-EXP-1004', category: 'expense', timestamp: h(8) },
    { id: 'act-5', staffId: '1001', staffCode: 'CI-STF-1001', staffName: 'Ananya Deshmukh', action: 'Permission updated by Admin', detail: 'Updated Operator billing & notification permissions', category: 'permission', timestamp: h(12) },
    { id: 'act-6', staffId: '1004', staffCode: 'CI-STF-1004', staffName: 'Vikramaditya Patil', action: 'Created invoice', detail: 'Recorded clinic billing settlement', category: 'billing', timestamp: h(18) },
  ];
}

function loadLogs() {
  const stored = storageService.getItem(storageKey);
  if (!Array.isArray(stored)) {
    const initial = seedLogs();
    storageService.setItem(storageKey, initial);
    return initial;
  }
  return stored;
}

function logActivity({ staffId = '', staffCode = '', staffName = 'System', action, detail = '', category = 'general' }) {
  const logs = loadLogs();
  const entry = {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    staffId: String(staffId || ''),
    staffCode,
    staffName,
    action,
    detail,
    category,
    timestamp: new Date().toISOString(),
  };
  const next = [entry, ...logs].slice(0, 250);
  storageService.setItem(storageKey, next);
  return entry;
}

function getStaffLogs(staffId, staffCode) {
  return loadLogs().filter(
    (item) => item.staffId === String(staffId) || (staffCode && item.staffCode === staffCode),
  );
}

export const activityLogService = {
  getLogs: loadLogs,
  getStaffLogs,
  logActivity,
};
