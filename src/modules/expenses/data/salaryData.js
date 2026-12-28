import { staffSeedData } from '@/modules/staff/data/staffData';

export function createSalarySeedData() {
  const month = '2026-12';
  return staffSeedData.slice(0, 12).map((staff, index) => {
    const basicSalary = staff.salary || 25000;
    const allowances = index % 3 === 0 ? 3000 : index % 2 === 0 ? 2000 : 1500;
    const deductions = index % 4 === 0 ? 1000 : 0;
    const netSalary = basicSalary + allowances - deductions;
    const isPaid = index < 8;

    return {
      id: String(1001 + index),
      salaryId: `CI-SAL-${1001 + index}`,
      staffId: staff.id,
      staffCode: staff.staffId,
      staffName: staff.fullName,
      department: staff.department,
      designation: staff.designation,
      salaryMonth: month,
      basicSalary,
      allowances,
      deductions,
      netSalary,
      paymentDate: isPaid ? '2026-12-05' : '',
      paymentMethod: isPaid ? (index % 2 === 0 ? 'Bank Transfer' : 'UPI') : 'Bank Transfer',
      reference: isPaid ? `SAL-202612-${1001 + index}` : '',
      status: isPaid ? 'Paid' : 'Pending',
      createdAt: '2026-12-01T09:00:00',
    };
  });
}
