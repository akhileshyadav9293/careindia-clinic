import { addDays, format, subDays } from 'date-fns';

export const EXPENSE_PAYMENT_METHODS = [
  'Cash',
  'UPI',
  'Bank Transfer',
  'Debit Card',
  'Credit Card',
  'Cheque',
  'Other',
];

export const EXPENSE_STATUSES = [
  'Draft',
  'Pending Approval',
  'Approved',
  'Rejected',
  'Paid',
  'Partially Paid',
  'Overdue',
];

const sampleItems = [
  ['Clinic Premises Monthly Rent', 'Clinic Rent', 42000, 'Bank Transfer', 'Shree Heights Properties', 'Paid'],
  ['December Electricity Bill', 'Electricity Bill', 8650, 'UPI', 'MSEDCL Power', 'Pending Approval'],
  ['Disposable Gloves & Syringes', 'Medical Supplies', 12400, 'UPI', 'MedCare Distributors', 'Paid'],
  ['Dr. Arjun Khanna Consultation Payout', 'Doctor Payment', 32000, 'Bank Transfer', 'Dr. Arjun Khanna', 'Approved'],
  ['High-Speed Fiber & Landline', 'Internet & Telephone', 2499, 'Credit Card', 'Airtel Business', 'Paid'],
  ['Biomedical Waste & Housekeeping', 'Cleaning & Housekeeping', 5500, 'Cash', 'CleanCare Services', 'Partially Paid'],
  ['ECG Machine Annual Calibration', 'Equipment Maintenance', 7800, 'Bank Transfer', 'BioTech Solutions', 'Approved'],
  ['Prescription Pads & Stationery', 'Office Supplies', 3200, 'Cash', 'City Stationers', 'Paid'],
  ['Water Utility Bill', 'Water Bill', 1450, 'UPI', 'Pune Municipal Corp', 'Pending Approval'],
  ['Clinic Reception AC Servicing', 'Repair & Maintenance', 2800, 'Cash', 'CoolAir Technicians', 'Rejected'],
  ['Pulse Oximeters & BP Monitors', 'Equipment Purchase', 15600, 'Debit Card', 'CareEquip India', 'Paid'],
  ['Cloud Backup & Clinic Software', 'Software & Subscription', 3999, 'Credit Card', 'CloudMed SaaS', 'Paid'],
  ['Local Health Camp Flyers', 'Marketing & Advertising', 4500, 'UPI', 'PrintCraft Studio', 'Pending Approval'],
  ['Sample Courier & Errands', 'Transportation', 1200, 'Cash', 'QuickDispatch', 'Paid'],
  ['Staff Monthly Tea & Pantry', 'Other Expenses', 1850, 'Cash', 'FreshMart Store', 'Draft'],
  ['Sanitizer & Disinfectant Drums', 'Cleaning & Housekeeping', 4200, 'UPI', 'HygienePro', 'Paid'],
  ['Dr. Priya Shah Visiting Fee', 'Doctor Payment', 26000, 'Bank Transfer', 'Dr. Priya Shah', 'Paid'],
  ['Sterilization Pouches & Cotton', 'Medical Supplies', 6900, 'Bank Transfer', 'MedCare Distributors', 'Partially Paid'],
  ['Printer Toner Cartridges', 'Office Supplies', 2650, 'UPI', 'OfficeHub', 'Paid'],
  ['Generator Diesel Refill', 'Electricity Bill', 3400, 'Cash', 'Highway Fuel Station', 'Approved'],
  ['Waiting Area Chair Repair', 'Repair & Maintenance', 2100, 'Cash', 'WoodCraft Repairs', 'Pending Approval'],
  ['Diagnostic Ultrasound Gel & Rolls', 'Medical Supplies', 3800, 'UPI', 'MedCare Distributors', 'Paid'],
  ['SMS Gateway Top-up', 'Internet & Telephone', 1999, 'Credit Card', 'MsgIndia', 'Paid'],
  ['Pharmacy Shelf Signage', 'Marketing & Advertising', 3500, 'UPI', 'SignWorks', 'Rejected'],
  ['Drinking Water Can Subscription', 'Water Bill', 1600, 'Cash', 'AquaPure', 'Paid'],
  ['Dr. Sameer Joshi Consultation Payout', 'Doctor Payment', 28500, 'Bank Transfer', 'Dr. Sameer Joshi', 'Overdue'],
  ['First Aid & Emergency Kit Restock', 'Medical Supplies', 5400, 'Debit Card', 'MedCare Distributors', 'Paid'],
  ['Reception Desk Keyboard & Mouse', 'Equipment Purchase', 2200, 'UPI', 'TechZone', 'Pending Approval'],
];

export function createExpenseSeedData() {
  const today = new Date();
  const expenses = [];
  const expensePayments = [];
  let paySeq = 1001;

  sampleItems.forEach((row, index) => {
    const [title, category, amount, paymentMethod, vendorName, targetStatus] = row;
    const expDateObj = subDays(today, index === 0 ? 0 : index * 2);
    const expenseDate = format(expDateObj, 'yyyy-MM-dd');
    const dueDate = format(
      targetStatus === 'Overdue' ? subDays(today, 4) : addDays(expDateObj, 7),
      'yyyy-MM-dd',
    );
    const id = String(1001 + index);
    const expenseId = `CI-EXP-${1001 + index}`;
    const createdBy = index % 3 === 0 ? 'Vikramaditya Patil' : index % 2 === 0 ? 'Rahul Kulkarni' : 'Ananya Deshmukh';

    const approvalHistory = [
      {
        id: `app-${id}-1`,
        action: 'Created',
        by: createdBy,
        note: 'Expense record created',
        timestamp: `${expenseDate}T10:00:00`,
      },
    ];

    let paidAmount = 0;
    let approvalStatus = targetStatus;

    if (['Approved', 'Paid', 'Partially Paid', 'Overdue'].includes(targetStatus)) {
      approvalHistory.push({
        id: `app-${id}-2`,
        action: 'Approved',
        by: 'Ananya Deshmukh',
        note: 'Verified and approved for payment',
        timestamp: `${expenseDate}T14:30:00`,
      });
    } else if (targetStatus === 'Rejected') {
      approvalHistory.push({
        id: `app-${id}-2`,
        action: 'Rejected',
        by: 'Ananya Deshmukh',
        note: 'Duplicate or missing vendor quotation',
        timestamp: `${expenseDate}T15:00:00`,
      });
    }

    if (targetStatus === 'Paid') {
      paidAmount = amount;
      expensePayments.push({
        id: String(paySeq),
        paymentId: `CI-EPAY-${paySeq}`,
        expenseId: id,
        expenseCode: expenseId,
        expenseTitle: title,
        amount,
        paymentDate: `${expenseDate}T16:00:00`,
        paymentMethod,
        reference: `EXP-REF-${1001 + index}`,
        recordedBy: 'Vikramaditya Patil',
      });
      paySeq += 1;
    } else if (targetStatus === 'Partially Paid') {
      paidAmount = Math.round(amount * 0.4);
      expensePayments.push({
        id: String(paySeq),
        paymentId: `CI-EPAY-${paySeq}`,
        expenseId: id,
        expenseCode: expenseId,
        expenseTitle: title,
        amount: paidAmount,
        paymentDate: `${expenseDate}T16:15:00`,
        paymentMethod,
        reference: `EXP-PART-${1001 + index}`,
        recordedBy: 'Vikramaditya Patil',
      });
      paySeq += 1;
    }

    expenses.push({
      id,
      expenseId,
      title,
      category,
      description: `${title} — ${vendorName}`,
      amount,
      paidAmount,
      remainingAmount: Math.max(amount - paidAmount, 0),
      expenseDate,
      dueDate,
      paymentMethod,
      vendorName,
      referenceNumber: `INV-VND-${2001 + index}`,
      attachmentName: index % 2 === 0 ? `bill_${expenseId.toLowerCase()}.pdf` : '',
      notes: targetStatus === 'Rejected' ? 'Rejected by Admin: Missing vendor quotation.' : 'Clinic operational expense',
      createdBy,
      status: approvalStatus,
      rejectionReason: targetStatus === 'Rejected' ? 'Missing vendor quotation' : '',
      approvalHistory,
      createdAt: `${expenseDate}T10:00:00`,
    });
  });

  return {
    expenses,
    expensePayments,
    nextExpenseSeq: 1001 + sampleItems.length,
    nextPaymentSeq: paySeq,
  };
}
