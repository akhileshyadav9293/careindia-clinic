export const consultationStatuses = ['Pending', 'In Progress', 'Draft', 'Completed'];

export function calculateBmi(heightCm, weightKg) {
  const height = Number(heightCm);
  const weight = Number(weightKg);
  if (!height || !weight || height <= 0 || weight <= 0) return '';
  return (weight / ((height / 100) ** 2)).toFixed(1);
}

export function bmiCategory(bmi) {
  const value = Number(bmi);
  if (!value) return '';
  if (value < 18.5) return 'Underweight demo range';
  if (value < 25) return 'Within demo reference';
  if (value < 30) return 'Overweight demo range';
  return 'High demo range';
}

export function appendTimeline(consultation, type, description) {
  return [...(consultation.timeline || []), {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type,
    description,
    timestamp: new Date().toISOString(),
  }];
}

export function isConsultationCompleteEnough(data) {
  return Boolean(
    data.chiefComplaint?.trim() &&
    data.vitals?.systolic &&
    data.vitals?.diastolic &&
    data.vitals?.pulse &&
    data.primaryDiagnosis?.trim() &&
    data.clinicalNotes?.assessment?.trim() &&
    data.clinicalNotes?.plan?.trim(),
  );
}
