export function calculateNetSalary(basicSalary = 0, allowances = 0, deductions = 0) {
  return Math.max(Number(basicSalary || 0) + Number(allowances || 0) - Number(deductions || 0), 0);
}
