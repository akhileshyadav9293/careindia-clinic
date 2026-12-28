import { z } from 'zod';

export const invoiceItemSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1, 'Item name is required'),
  description: z.string().optional(),
  quantity: z.coerce.number().positive('Quantity must be greater than zero'),
  unitPrice: z.coerce.number().min(0, 'Unit price cannot be negative'),
});

export const invoiceSchema = z.object({
  patientId: z.string().min(1, 'Select a patient'),
  doctorId: z.string().min(1, 'Select a doctor'),
  appointmentId: z.string().optional(),
  consultationId: z.string().optional(),
  prescriptionId: z.string().optional(),
  invoiceDate: z.string().min(1, 'Invoice date is required'),
  dueDate: z.string().min(1, 'Due date is required'),
  items: z.array(invoiceItemSchema).min(1, 'Add at least one invoice item'),
  discount: z.coerce.number().min(0, 'Discount cannot be negative'),
  taxRate: z.coerce.number().min(0, 'Tax rate cannot be negative').max(100, 'Tax rate cannot exceed 100%'),
  notes: z.string().optional(),
}).refine((value) => value.dueDate >= value.invoiceDate, {
  path: ['dueDate'],
  message: 'Due date cannot be before invoice date',
});
