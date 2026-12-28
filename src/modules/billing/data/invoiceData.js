import { addDays, format, subDays } from 'date-fns';
import { billingConfig } from '@/modules/billing/constants/billingConfig';
import { calculateInvoiceTotals } from '@/modules/billing/utils/billingHelpers';

export function createInvoiceSeedData(patients, doctors, appointments, consultations) {
  const today = new Date();
  return Array.from({ length: 28 }, (_, index) => {
    const patient = patients[index % patients.length];
    const doctor = doctors[index % doctors.length];
    const appointment = appointments[index % appointments.length];
    const consultation = consultations.find((item) => item.appointmentId === appointment.id);
    const invoiceDate = subDays(today, index + 2);
    const items = [
      {
        id: `item-${index}-1`,
        name: appointment?.type === 'Follow-up' ? 'Follow-up consultation' : 'Doctor consultation',
        description: `${doctor.specialization} consultation`,
        quantity: 1,
        unitPrice: appointment?.type === 'Follow-up' ? doctor.followUpFee : doctor.consultationFee,
      },
      ...(index % 4 === 0 ? [{
        id: `item-${index}-2`,
        name: 'Clinic service charge',
        description: 'Demonstration clinic service',
        quantity: 1,
        unitPrice: 150,
      }] : []),
    ];
    const totals = calculateInvoiceTotals(items, index % 5 === 0 ? 100 : 0, index % 6 === 0 ? 5 : billingConfig.defaultTaxRate);
    return {
      id: String(1001 + index),
      invoiceId: `CI-INV-${1001 + index}`,
      invoiceDate: format(invoiceDate, 'yyyy-MM-dd'),
      dueDate: format(addDays(invoiceDate, 7), 'yyyy-MM-dd'),
      patientId: patient.id,
      patientCode: patient.patientId,
      patientName: patient.fullName,
      patientPhone: patient.mobile,
      doctorId: doctor.id,
      doctorCode: doctor.doctorId,
      doctorName: doctor.fullName,
      specialization: doctor.specialization,
      appointmentId: appointment.id,
      appointmentCode: appointment.appointmentId,
      consultationId: consultation?.id || '',
      consultationCode: consultation?.consultationId || '',
      prescriptionId: '',
      items,
      ...totals,
      paidAmount: 0,
      outstanding: totals.total,
      status: index % 13 === 0 ? 'Draft' : 'Unpaid',
      notes: 'Fictional invoice generated for frontend demonstration.',
      createdAt: invoiceDate.toISOString?.() || `${format(invoiceDate, 'yyyy-MM-dd')}T09:00:00`,
      activities: [{
        id: `INV-${1001 + index}-created`,
        type: 'created',
        description: 'Invoice created',
        timestamp: `${format(invoiceDate, 'yyyy-MM-dd')}T09:00:00`,
      }],
    };
  });
}
