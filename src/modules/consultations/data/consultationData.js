const diagnoses = [
  ['Upper respiratory symptoms', 'Fictional sample: mild upper respiratory complaint', 'J06.9'],
  ['Seasonal allergy symptoms', 'Fictional sample: recurring seasonal symptoms', 'J30.4'],
  ['Hypertension review', 'Fictional sample: routine blood pressure follow-up', 'I10'],
  ['Musculoskeletal strain', 'Fictional sample: non-specific strain after activity', 'M79.1'],
  ['Dyspepsia', 'Fictional sample: intermittent digestive discomfort', 'R10.1'],
  ['General wellness review', 'Fictional sample: routine preventive consultation', 'Z00.0'],
];

export const demoDiagnoses = diagnoses.map(([name, description, code]) => ({ name, description, code }));

export function createConsultationSeedData(appointments, patients, doctors) {
  const selected = appointments
    .filter((appointment) => !['Cancelled', 'Confirmed', 'Checked-in'].includes(appointment.status))
    .slice(0, 18);
  return selected.map((appointment, index) => {
    const patient = patients.find((item) => item.id === appointment.patientId);
    const doctor = doctors.find((item) => item.id === appointment.doctorId);
    const status = ['Completed', 'Completed', 'Draft', 'In Progress', 'Pending'][index % 5];
    const diagnosis = diagnoses[index % diagnoses.length];
    const now = appointment.date === new Date().toISOString().slice(0, 10)
      ? new Date().toISOString()
      : `${appointment.date}T${appointment.startTime}:00`;
    const record = {
      id: String(1001 + index),
      consultationId: `CI-CON-${1001 + index}`,
      appointmentId: appointment.id,
      appointmentCode: appointment.appointmentId,
      patientId: patient?.id || appointment.patientId,
      patientCode: patient?.patientId || appointment.patientCode,
      patientName: patient?.fullName || appointment.patientName,
      doctorId: doctor?.id || appointment.doctorId,
      doctorCode: doctor?.doctorId || appointment.doctorCode,
      doctorName: doctor?.fullName || appointment.doctorName,
      specialization: doctor?.specialization || appointment.specialization,
      date: appointment.date,
      startTime: appointment.startTime,
      endTime: status === 'Completed' ? appointment.endTime : '',
      status,
      vitals: {
        systolic: String(112 + (index % 5) * 3),
        diastolic: String(72 + (index % 4) * 2),
        pulse: String(72 + index % 9),
        temperature: String((36.4 + (index % 4) * 0.2).toFixed(1)),
        respiratoryRate: String(16 + index % 4),
        oxygenSaturation: String(97 + index % 3),
        height: String(160 + index % 14),
        weight: String(55 + index % 18),
        glucose: index % 3 === 0 ? String(92 + index) : '',
        recordedAt: now,
      },
      chiefComplaint: ['Mild throat discomfort', 'Routine follow-up review', 'Intermittent fatigue', 'Knee discomfort after walking'][index % 4],
      symptoms: [{
        name: ['Throat irritation', 'Headache', 'Mild fatigue', 'Knee discomfort'][index % 4],
        duration: ['2 days', '3 days', '1 week', '4 days'][index % 4],
        severity: ['Mild', 'Mild', 'Moderate', 'Moderate'][index % 4],
        onset: ['Gradual', 'Sudden', 'Gradual', 'Chronic'][index % 4],
        notes: 'Fictional consultation sample.',
      }],
      medicalHistoryNotes: index % 2 === 0 ? 'No new changes reported during this consultation.' : '',
      examination: {
        generalAppearance: 'Alert and cooperative.',
        systemicExamination: 'No acute distress noted in this demo record.',
        physicalExamination: 'Routine fictional examination documented.',
        observations: 'Sample findings for UI demonstration only.',
        categories: {
          general: 'Within expected demo range.',
          cardiovascular: 'Regular rhythm in this fictional record.',
          respiratory: 'Clear sample observation.',
          gastrointestinal: 'No concern documented.',
          neurological: 'Grossly intact sample finding.',
          musculoskeletal: index % 4 === 3 ? 'Mild localized discomfort sample.' : 'No limitation noted.',
          skin: 'No notable sample finding.',
        },
      },
      primaryDiagnosis: diagnosis[0],
      secondaryDiagnoses: index % 3 === 0 ? [{ name: 'Dehydration review', description: 'Fictional secondary sample', code: 'E86.0' }] : [],
      diagnosisDescription: diagnosis[1],
      clinicalImpression: 'Fictional assessment for CareIndia demo data.',
      clinicalNotes: {
        subjective: 'Patient reported the fictional concern above.',
        objective: 'Vitals and examination recorded for demonstration.',
        assessment: diagnosis[1],
        plan: 'Maintain routine precautions and schedule a demo follow-up if needed.',
        additionalNotes: 'This is not medical advice or a real clinical record.',
      },
      diagnosisNotes: 'Demo diagnosis reference only.',
      createdAt: now,
      updatedAt: now,
      timeline: [
        { id: `${index}-created`, type: 'created', description: 'Consultation started from appointment', timestamp: now },
        ...(status === 'Draft' || status === 'Completed' ? [{ id: `${index}-draft`, type: 'draft', description: 'Draft saved', timestamp: now }] : []),
        ...(status === 'Completed' ? [{ id: `${index}-complete`, type: 'completed', description: 'Consultation completed and finalized', timestamp: now }] : []),
      ],
    };
    return record;
  });
}
