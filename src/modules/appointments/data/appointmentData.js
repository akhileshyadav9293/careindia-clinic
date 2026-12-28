import { addDays, format } from 'date-fns';
import { getEndTime } from '@/modules/appointments/utils/appointmentHelpers';

const statuses = ['Scheduled', 'Confirmed', 'Checked-in', 'In Consultation', 'Completed', 'Cancelled', 'No-show'];
const types = ['New Consultation', 'Follow-up', 'Emergency'];
const modes = ['In-person', 'Video Consultation', 'Phone Consultation'];
const payments = ['Pending', 'Paid', 'Partially Paid'];

export function createAppointmentSeedData(patients, doctors) {
  const today = new Date();
  return Array.from({ length: 30 }, (_, index) => {
    const patient = patients[index % patients.length];
    const doctor = doctors[index % doctors.length];
    const dayOffset = index < 8 ? 0 : index < 22 ? (index % 11) + 1 : -(index % 8) - 1;
    const date = format(addDays(today, dayOffset), 'yyyy-MM-dd');
    const startTime = `${String(9 + (index % 7)).padStart(2, '0')}:${index % 2 ? '30' : '00'}`;
    const duration = doctor.consultationDuration;
    const status = dayOffset < 0 ? statuses[4 + (index % 3)] : statuses[index % statuses.length];
    const fee = types[index % types.length] === 'Follow-up' ? doctor.followUpFee : doctor.consultationFee;
    const createdAt = new Date(addDays(today, -15 + (index % 10))).toISOString();
    const appointmentId = `CI-APT-${1001 + index}`;
    return {
      id: String(1001 + index),
      appointmentId,
      patientId: patient.id,
      patientCode: patient.patientId,
      patientName: patient.fullName,
      patientPhone: patient.mobile,
      doctorId: doctor.id,
      doctorCode: doctor.doctorId,
      doctorName: doctor.fullName,
      specialization: doctor.specialization,
      date,
      startTime,
      endTime: getEndTime(startTime, duration),
      duration,
      type: types[index % types.length],
      mode: modes[index % modes.length],
      reason: ['Routine consultation', 'Follow-up review', 'Symptom assessment'][index % 3],
      symptoms: index % 3 === 0 ? 'Mild symptoms reported during booking.' : '',
      instructions: index % 4 === 0 ? 'Bring previous reports if available.' : '',
      consultationFee: fee,
      discount: 0,
      finalAmount: fee,
      status,
      paymentStatus: payments[index % payments.length],
      createdAt,
      cancellation: null,
      activities: [
        { id: `${appointmentId}-created`, type: 'created', description: 'Appointment created', timestamp: createdAt },
        ...(status !== 'Scheduled' ? [{ id: `${appointmentId}-status`, type: 'status', description: `Appointment marked ${status}`, timestamp: createdAt }] : []),
      ],
    };
  });
}
