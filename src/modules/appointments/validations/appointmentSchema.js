import { z } from 'zod';
import { appointmentTypes, consultationModes } from '@/modules/appointments/utils/appointmentHelpers';

export const appointmentSchema = z.object({
  patientId: z.string().min(1, 'Select a patient'),
  doctorId: z.string().min(1, 'Select a doctor'),
  date: z.string().min(1, 'Select an appointment date'),
  startTime: z.string().min(1, 'Select an available time slot'),
  type: z.enum(appointmentTypes, { message: 'Select an appointment type' }),
  mode: z.enum(consultationModes, { message: 'Select a consultation mode' }),
  reason: z.string().trim().min(3, 'Reason for visit is required'),
  symptoms: z.string().trim().optional(),
  instructions: z.string().trim().optional(),
  consultationFee: z.coerce.number().min(0, 'Fee cannot be negative'),
  discount: z.coerce.number().min(0, 'Discount cannot be negative'),
  finalAmount: z.coerce.number().min(0, 'Final amount cannot be negative'),
});
