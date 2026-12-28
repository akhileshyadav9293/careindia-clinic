import { STORAGE_KEYS } from '@/constants/app';
import { createSalarySeedData } from '@/modules/expenses/data/salaryData';
import { calculateNetSalary } from '@/modules/expenses/utils/salaryHelpers';
import { storageService } from '@/services/storageService';

const storageKey = STORAGE_KEYS.salaries || 'careindia.salaries';

function loadSnapshot() {
  const stored = storageService.getItem(storageKey);
  if (!stored || !Array.isArray(stored.salaries)) {
    const seed = createSalarySeedData();
    const initial = { salaries: seed, nextSequence: 1001 + seed.length };
    storageService.setItem(storageKey, initial);
    return initial;
  }
  return {
    salaries: stored.salaries,
    nextSequence: Math.max(
      Number(stored.nextSequence) || 1001,
      ...stored.salaries.map((s) => Number(s.salaryId?.split('-').at(-1)) + 1 || 1001),
    ),
  };
}

function createSalaryRecord(input) {
  const snap = loadSnapshot();
  let seq = snap.nextSequence;
  while (snap.salaries.some((s) => s.salaryId === `CI-SAL-${seq}`)) seq += 1;

  const netSalary = calculateNetSalary(input.basicSalary, input.allowances, input.deductions);
  const record = {
    ...input,
    id: String(seq),
    salaryId: `CI-SAL-${seq}`,
    basicSalary: Number(input.basicSalary || 0),
    allowances: Number(input.allowances || 0),
    deductions: Number(input.deductions || 0),
    netSalary,
    status: input.status || 'Pending',
    paymentDate: input.status === 'Paid' ? input.paymentDate || new Date().toISOString().slice(0, 10) : '',
    createdAt: new Date().toISOString(),
  };

  const next = {
    salaries: [record, ...snap.salaries],
    nextSequence: seq + 1,
  };
  storageService.setItem(storageKey, next);
  return record;
}

function markSalaryPaid(id, { paymentDate, paymentMethod, reference }) {
  const snap = loadSnapshot();
  const index = snap.salaries.findIndex((s) => s.id === String(id) || s.salaryId === String(id));
  if (index === -1) throw new Error('Salary record not found.');
  snap.salaries[index] = {
    ...snap.salaries[index],
    status: 'Paid',
    paymentDate: paymentDate || new Date().toISOString().slice(0, 10),
    paymentMethod: paymentMethod || snap.salaries[index].paymentMethod || 'Bank Transfer',
    reference: String(reference || '').trim() || `SAL-PAY-${snap.salaries[index].salaryId}`,
  };
  storageService.setItem(storageKey, snap);
  return snap.salaries[index];
}

export const salaryService = {
  getSalaries: () => loadSnapshot().salaries,
  createSalaryRecord,
  markSalaryPaid,
};
