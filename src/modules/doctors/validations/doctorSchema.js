import { z } from 'zod';
import { weekDays } from '@/modules/doctors/utils/doctorHelpers';

const mobilePattern = /^(?:\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}$/;
const optionalString = z.string().trim().optional();
const availabilitySchema = z.object({
  available: z.boolean(),
  startTime: z.string(),
  endTime: z.string(),
  breakStart: z.string().optional(),
  breakEnd: z.string().optional(),
}).superRefine((day, ctx) => {
  if (!day.available) return;
  if (!day.startTime) ctx.addIssue({ code: 'custom', path: ['startTime'], message: 'Start time is required' });
  if (!day.endTime) ctx.addIssue({ code: 'custom', path: ['endTime'], message: 'End time is required' });
  if (day.startTime && day.endTime && day.endTime <= day.startTime) {
    ctx.addIssue({ code: 'custom', path: ['endTime'], message: 'End time must be later than start time' });
  }
  if (Boolean(day.breakStart) !== Boolean(day.breakEnd)) {
    ctx.addIssue({ code: 'custom', path: ['breakEnd'], message: 'Add both break start and end times' });
  }
  if (day.breakStart && day.breakEnd) {
    if (day.breakEnd <= day.breakStart) {
      ctx.addIssue({ code: 'custom', path: ['breakEnd'], message: 'Break end must be later than break start' });
    }
    if (day.breakStart < day.startTime || day.breakEnd > day.endTime) {
      ctx.addIssue({ code: 'custom', path: ['breakStart'], message: 'Break must fall within working hours' });
    }
  }
});

export const doctorSchema = z.object({
  fullName: z.string().trim().min(3, 'Full name is required'),
  profilePhoto: z.string().optional(),
  dateOfBirth: z.string().min(1, 'Date of birth is required').refine(
    (value) => new Date(value) <= new Date(),
    'Date of birth cannot be in the future',
  ),
  gender: z.enum(['Male', 'Female', 'Other'], { message: 'Select a gender' }),
  mobile: z.string().trim().regex(mobilePattern, 'Enter a valid Indian mobile number'),
  alternateMobile: z.string().trim().refine(
    (value) => !value || mobilePattern.test(value),
    'Enter a valid alternate mobile number',
  ).optional(),
  email: z.union([z.literal(''), z.string().trim().email('Enter a valid email address')]),
  address: z.string().trim().min(5, 'Address is required'),
  city: z.string().trim().min(2, 'City is required'),
  state: z.string().trim().min(2, 'State is required'),
  pincode: z.string().regex(/^[1-9]\d{5}$/, 'Enter a valid 6-digit PIN code'),
  specialization: z.string().trim().min(2, 'Specialization is required'),
  qualification: z.string().trim().min(2, 'Qualification is required'),
  registrationNumber: z.string().trim().min(3, 'Registration number is required'),
  registrationCouncil: z.string().trim().min(2, 'Registration council is required'),
  experience: z.coerce.number().min(0, 'Experience cannot be negative').max(60, 'Enter a valid experience'),
  previousClinic: optionalString,
  bio: optionalString,
  languages: z.string().trim().min(2, 'Enter at least one language'),
  consultationFee: z.coerce.number().min(0, 'Consultation fee cannot be negative'),
  followUpFee: z.coerce.number().min(0, 'Follow-up fee cannot be negative'),
  emergencyFee: z.coerce.number().min(0, 'Emergency fee cannot be negative'),
  consultationDuration: z.coerce.number(),
  status: z.enum(['Active', 'Inactive']),
  availability: z.object(Object.fromEntries(weekDays.map((day) => [day, availabilitySchema]))),
});
