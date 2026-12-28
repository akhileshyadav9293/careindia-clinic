import { z } from 'zod';

export const expenseSchema = z.object({
  title: z.string().trim().min(2, 'Expense title is required'),
  category: z.string().min(1, 'Category is required'),
  description: z.string().optional().default(''),
  amount: z.coerce.number().positive('Amount must be greater than zero'),
  expenseDate: z.string().min(1, 'Expense date is required'),
  dueDate: z.string().min(1, 'Due date is required'),
  paymentMethod: z.string().min(1, 'Payment method is required'),
  vendorName: z.string().trim().min(2, 'Vendor / Payee name is required'),
  referenceNumber: z.string().optional().default(''),
  attachmentName: z.string().optional().default(''),
  notes: z.string().optional().default(''),
  status: z.enum(['Draft', 'Pending Approval']).default('Pending Approval'),
});
