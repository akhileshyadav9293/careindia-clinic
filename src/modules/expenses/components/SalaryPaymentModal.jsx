import { useEffect, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { EXPENSE_PAYMENT_METHODS } from '@/modules/expenses/data/expenseData';
import { rupee } from '@/modules/expenses/utils/expenseHelpers';
import { calculateNetSalary } from '@/modules/expenses/utils/salaryHelpers';
import { useSalaryStore } from '@/store/salaryStore';
import { useStaffStore } from '@/store/staffStore';

export function SalaryPaymentModal({ open, existingRecord, onClose }) {
  const staffList = useStaffStore((state) => state.staff);
  const createSalary = useSalaryStore((state) => state.createSalary);
  const markPaid = useSalaryStore((state) => state.markPaid);

  const [staffId, setStaffId] = useState(staffList[0]?.id || '');
  const [salaryMonth, setSalaryMonth] = useState(new Date().toISOString().slice(0, 7));
  const [basicSalary, setBasicSalary] = useState(25000);
  const [allowances, setAllowances] = useState(2000);
  const [deductions, setDeductions] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('Bank Transfer');
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().slice(0, 10));
  const [reference, setReference] = useState('');
  const [status, setStatus] = useState('Paid');

  useEffect(() => {
    if (existingRecord) {
      setPaymentMethod(existingRecord.paymentMethod || 'Bank Transfer');
      setPaymentDate(new Date().toISOString().slice(0, 10));
      setReference('');
    } else if (open) {
      const first = staffList[0];
      setStaffId(first?.id || '');
      setBasicSalary(first?.salary || 25000);
      setAllowances(2000);
      setDeductions(0);
      setStatus('Paid');
    }
  }, [existingRecord, open, staffList]);

  if (!open && !existingRecord) return null;

  const netSalary = calculateNetSalary(basicSalary, allowances, deductions);

  const handleStaffChange = (id) => {
    setStaffId(id);
    const member = staffList.find((s) => s.id === id);
    if (member) setBasicSalary(member.salary || 25000);
  };

  const submit = (event) => {
    event.preventDefault();
    try {
      if (existingRecord) {
        markPaid(existingRecord.id, { paymentDate, paymentMethod, reference });
        toast.success(`Salary paid to ${existingRecord.staffName}`);
      } else {
        const member = staffList.find((s) => s.id === staffId);
        if (!member) throw new Error('Select a staff member.');
        createSalary({
          staffId: member.id,
          staffCode: member.staffId,
          staffName: member.fullName,
          department: member.department,
          designation: member.designation,
          salaryMonth,
          basicSalary,
          allowances,
          deductions,
          paymentMethod,
          paymentDate,
          reference,
          status,
        });
        toast.success(`Salary record created for ${member.fullName}`);
      }
      onClose();
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 bg-slate-950/45"
        onClick={onClose}
        aria-label="Close salary modal"
      />
      <section
        role="dialog"
        aria-modal="true"
        className="relative w-full max-w-md rounded-2xl bg-card p-6 shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-muted-foreground hover:bg-muted"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>

        <h2 className="text-lg font-bold">
          {existingRecord ? `Pay Salary · ${existingRecord.staffName}` : 'Add Staff Salary Record'}
        </h2>
        <p className="mt-1 text-xs text-muted-foreground">
          {existingRecord
            ? `${existingRecord.salaryId} · Net Salary: ${rupee.format(existingRecord.netSalary)}`
            : 'Demo salary calculation: Net Salary = Basic + Allowances − Deductions.'}
        </p>

        <form onSubmit={submit} className="mt-5 space-y-4">
          {!existingRecord && (
            <>
              <div>
                <label htmlFor="sal-staff" className="mb-1.5 block text-xs font-semibold">
                  Staff Member
                </label>
                <Select
                  id="sal-staff"
                  value={staffId}
                  onChange={(e) => handleStaffChange(e.target.value)}
                >
                  {staffList.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.fullName} ({s.staffId})
                    </option>
                  ))}
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="sal-month" className="mb-1.5 block text-xs font-semibold">
                    Salary Month
                  </label>
                  <Input
                    id="sal-month"
                    type="month"
                    value={salaryMonth}
                    onChange={(e) => setSalaryMonth(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="sal-status" className="mb-1.5 block text-xs font-semibold">
                    Status
                  </label>
                  <Select id="sal-status" value={status} onChange={(e) => setStatus(e.target.value)}>
                    <option value="Paid">Paid</option>
                    <option value="Pending">Pending</option>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label htmlFor="sal-basic" className="mb-1 block text-[11px] font-semibold">
                    Basic (₹)
                  </label>
                  <Input
                    id="sal-basic"
                    type="number"
                    min="0"
                    value={basicSalary}
                    onChange={(e) => setBasicSalary(Number(e.target.value))}
                  />
                </div>
                <div>
                  <label htmlFor="sal-allow" className="mb-1 block text-[11px] font-semibold">
                    Allowances
                  </label>
                  <Input
                    id="sal-allow"
                    type="number"
                    min="0"
                    value={allowances}
                    onChange={(e) => setAllowances(Number(e.target.value))}
                  />
                </div>
                <div>
                  <label htmlFor="sal-ded" className="mb-1 block text-[11px] font-semibold">
                    Deductions
                  </label>
                  <Input
                    id="sal-ded"
                    type="number"
                    min="0"
                    value={deductions}
                    onChange={(e) => setDeductions(Number(e.target.value))}
                  />
                </div>
              </div>
              <div className="rounded-xl bg-mint/60 p-3 text-sm font-bold text-primary">
                Net Salary: {rupee.format(netSalary)}
              </div>
            </>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="sal-method" className="mb-1.5 block text-xs font-semibold">
                Payment Method
              </label>
              <Select
                id="sal-method"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                {EXPENSE_PAYMENT_METHODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label htmlFor="sal-date" className="mb-1.5 block text-xs font-semibold">
                Payment Date
              </label>
              <Input
                id="sal-date"
                type="date"
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label htmlFor="sal-ref" className="mb-1.5 block text-xs font-semibold">
              Reference Number
            </label>
            <Input
              id="sal-ref"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="Optional UTR / reference"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">
              <CheckCircle2 className="h-4 w-4" />
              {existingRecord ? 'Confirm Payment' : 'Save Salary Record'}
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}
