import { z } from 'zod';

const optionalNumber = z.union([z.literal(''), z.coerce.number().min(0, 'Enter a positive value')]);
const symptomSchema = z.object({
  name: z.string().trim().min(1, 'Symptom name is required'),
  duration: z.string().trim().min(1, 'Duration is required'),
  severity: z.enum(['Mild', 'Moderate', 'Severe']),
  onset: z.enum(['Sudden', 'Gradual', 'Chronic']),
  notes: z.string().optional(),
});
const diagnosisSchema = z.object({
  name: z.string().trim().min(1, 'Diagnosis name is required'),
  description: z.string().optional(),
  code: z.string().optional(),
});

export const consultationSchema = z.object({
  appointmentId: z.string().min(1),
  patientId: z.string().min(1),
  doctorId: z.string().min(1),
  vitals: z.object({
    systolic: optionalNumber,
    diastolic: optionalNumber,
    pulse: optionalNumber,
    temperature: optionalNumber,
    respiratoryRate: optionalNumber,
    oxygenSaturation: optionalNumber,
    height: optionalNumber,
    weight: optionalNumber,
    glucose: optionalNumber,
    recordedAt: z.string().optional(),
  }),
  chiefComplaint: z.string().optional(),
  symptoms: z.array(symptomSchema),
  medicalHistoryNotes: z.string().optional(),
  examination: z.object({
    generalAppearance: z.string().optional(),
    systemicExamination: z.string().optional(),
    physicalExamination: z.string().optional(),
    observations: z.string().optional(),
    categories: z.record(z.string(), z.string().optional()),
  }),
  primaryDiagnosis: z.string().optional(),
  secondaryDiagnoses: z.array(diagnosisSchema),
  diagnosisDescription: z.string().optional(),
  clinicalImpression: z.string().optional(),
  diagnosisNotes: z.string().optional(),
  clinicalNotes: z.object({
    subjective: z.string().optional(),
    objective: z.string().optional(),
    assessment: z.string().optional(),
    plan: z.string().optional(),
    additionalNotes: z.string().optional(),
  }),
});
