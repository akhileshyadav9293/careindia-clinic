import { z } from 'zod';

const mobilePattern = /^(?:\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}$/;
const optionalMobile = z
  .string()
  .trim()
  .refine((value) => !value || mobilePattern.test(value), 'Enter a valid Indian mobile number')
  .optional();

export const patientSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required'),
  dateOfBirth: z
    .string()
    .min(1, 'Date of birth is required')
    .refine((value) => new Date(value) <= new Date(), 'Date of birth cannot be in the future'),
  gender: z.enum(['Male', 'Female', 'Other'], { message: 'Select a gender' }),
  bloodGroup: z.string().min(1, 'Select a blood group'),
  profilePhoto: z.string().optional(),
  mobile: z.string().trim().regex(mobilePattern, 'Enter a valid 10-digit Indian mobile number'),
  alternateMobile: optionalMobile,
  email: z.union([z.literal(''), z.string().trim().email('Enter a valid email address')]),
  address: z.string().trim().min(5, 'Address is required'),
  city: z.string().trim().min(2, 'City is required'),
  state: z.string().trim().min(2, 'State is required'),
  pincode: z.string().regex(/^[1-9]\d{5}$/, 'Enter a valid 6-digit pincode'),
  country: z.string().trim().min(1, 'Country is required'),
  emergencyContact: z.object({
    name: z.string().trim().min(2, 'Contact person name is required'),
    relationship: z.string().trim().min(2, 'Relationship is required'),
    mobile: z.string().trim().regex(mobilePattern, 'Enter a valid emergency contact number'),
  }),
  medicalConditions: z.string().trim().optional(),
  allergies: z.string().trim().optional(),
  medications: z.string().trim().optional(),
  pastSurgeries: z.string().trim().optional(),
  familyMedicalHistory: z.string().trim().optional(),
  medicalNotes: z.string().trim().optional(),
  status: z.enum(['Active', 'Inactive']),
});

export const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
