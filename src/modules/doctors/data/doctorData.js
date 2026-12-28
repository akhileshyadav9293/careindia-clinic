import { createDefaultAvailability } from '@/modules/doctors/utils/doctorHelpers';

const records = [
  ['Neha Verma', '1982-06-14', 'Female', '98765 12001', 'neha.verma@example.com', '24 Green Avenue', 'Pune', 'Maharashtra', '411001', 'General Physician', 'MBBS, MD (Medicine)', 'MCI/REG/11021', 'Maharashtra Medical Council', 14, 850, 600, 1800, 20, 'Apollo Care Demo', 'Patient-first general medicine with a focus on preventive care and long-term wellness.', 'English, Hindi, Marathi', 'Active'],
  ['Arjun Khanna', '1978-09-03', 'Male', '98220 12002', 'arjun.khanna@example.com', '7 Lake Residency', 'Mumbai', 'Maharashtra', '400050', 'Cardiologist', 'MBBS, MD, DM (Cardiology)', 'MCI/REG/11842', 'Maharashtra Medical Council', 18, 1200, 850, 2500, 30, 'City Heart Demo Centre', 'Cardiac consultation, risk assessment and lifestyle guidance for comprehensive heart care.', 'English, Hindi', 'Active'],
  ['Priya Shah', '1985-01-27', 'Female', '99100 12003', 'priya.shah@example.com', '19 Park View', 'Ahmedabad', 'Gujarat', '380009', 'Orthopedic', 'MBBS, MS (Orthopedics)', 'GMC/REG/20418', 'Gujarat Medical Council', 12, 1000, 700, 2100, 30, 'Unity Bone Demo Hospital', 'Orthopedic care focused on mobility, rehabilitation and minimally disruptive treatment plans.', 'English, Hindi, Gujarati', 'Active'],
  ['Sameer Joshi', '1979-11-12', 'Male', '98450 12004', 'sameer.joshi@example.com', '63 Palm Grove', 'Bengaluru', 'Karnataka', '560001', 'Endocrinologist', 'MBBS, MD, DM (Endocrinology)', 'KMC/REG/42176', 'Karnataka Medical Council', 17, 1100, 800, 2300, 30, 'Metro Wellness Demo Clinic', 'Diabetes and endocrine care with practical plans built around each patient’s routine.', 'English, Hindi, Kannada', 'Active'],
  ['Ritu Anand', '1987-04-22', 'Female', '98120 12005', 'ritu.anand@example.com', '31 Garden Colony', 'New Delhi', 'Delhi', '110016', 'Pediatrician', 'MBBS, MD (Pediatrics)', 'DMC/REG/31820', 'Delhi Medical Council', 10, 750, 500, 1600, 20, 'Little Steps Demo Hospital', 'Friendly pediatric consultations for children, families and developmental wellbeing.', 'English, Hindi, Punjabi', 'Active'],
  ['Karan Malhotra', '1983-08-08', 'Male', '99880 12006', 'karan.malhotra@example.com', '8 Rose Society', 'Chandigarh', 'Punjab', '160022', 'Dermatologist', 'MBBS, MD (Dermatology)', 'PMC/REG/55219', 'Punjab Medical Council', 13, 900, 650, 1900, 20, 'Skin & Care Demo Institute', 'Evidence-informed dermatology with a calm, educational consultation approach.', 'English, Hindi, Punjabi', 'Inactive'],
  ['Anjali Menon', '1988-02-17', 'Female', '94470 12007', 'anjali.menon@example.com', '45 Marine Heights', 'Kochi', 'Kerala', '682016', 'Gynecologist', 'MBBS, MS (Obstetrics & Gynecology)', 'TCMC/REG/62731', 'Travancore Medical Council', 11, 950, 700, 2000, 30, 'Women’s Care Demo Centre', 'Compassionate women’s health consultations across different life stages.', 'English, Malayalam, Hindi', 'Active'],
  ['Vivek Rao', '1980-12-05', 'Male', '98850 12008', 'vivek.rao@example.com', '92 Lotus Towers', 'Hyderabad', 'Telangana', '500033', 'Gastroenterologist', 'MBBS, MD, DM (Gastroenterology)', 'TSMC/REG/73108', 'Telangana State Medical Council', 16, 1150, 800, 2400, 30, 'Digestive Health Demo Centre', 'Digestive and liver care with clear guidance and careful follow-up.', 'English, Hindi, Telugu', 'Active'],
  ['Shreya Kulkarni', '1986-07-19', 'Female', '97660 12009', 'shreya.k@example.com', '12 Shivaji Nagar', 'Pune', 'Maharashtra', '411005', 'ENT Specialist', 'MBBS, MS (ENT)', 'MCI/REG/81204', 'Maharashtra Medical Council', 12, 800, 550, 1700, 20, 'Hearing Care Demo Hospital', 'Comprehensive ear, nose and throat consultations for adults and children.', 'English, Hindi, Marathi', 'Active'],
  ['Raghav Sethi', '1976-05-30', 'Male', '98110 12010', 'raghav.sethi@example.com', '5 Cedar Avenue', 'Gurugram', 'Haryana', '122002', 'Neurologist', 'MBBS, MD, DM (Neurology)', 'HMC/REG/90218', 'Haryana Medical Council', 21, 1400, 950, 2800, 45, 'Neuro Health Demo Centre', 'Neurological assessment and continuity of care for complex, long-term conditions.', 'English, Hindi', 'Active'],
  ['Maya Desai', '1989-10-11', 'Female', '98204 12011', 'maya.desai@example.com', '40 Hill Road', 'Surat', 'Gujarat', '395007', 'Ophthalmologist', 'MBBS, MS (Ophthalmology)', 'GMC/REG/10342', 'Gujarat Medical Council', 9, 850, 600, 1800, 20, 'Vision Care Demo Clinic', 'Eye care with practical screening, treatment planning and preventive advice.', 'English, Hindi, Gujarati', 'Inactive'],
  ['Irfan Qureshi', '1984-03-25', 'Male', '98910 12012', 'irfan.q@example.com', '27 Civil Lines', 'Jaipur', 'Rajasthan', '302006', 'Dentist', 'BDS, MDS (Prosthodontics)', 'RDC/REG/11428', 'Rajasthan Dental Council', 14, 700, 450, 1500, 30, 'Smile Demo Dental Studio', 'Restorative and preventive dental care with a patient-friendly consultation style.', 'English, Hindi, Urdu', 'Active'],
];

export const doctorSeedData = records.map((record, index) => {
  const [
    fullName, dateOfBirth, gender, mobile, email, address, city, state, pincode,
    specialization, qualification, registrationNumber, registrationCouncil,
    experience, consultationFee, followUpFee, emergencyFee, duration, previousClinic,
    bio, languages, status,
  ] = record;
  const availability = createDefaultAvailability({
    Sunday: { available: false },
    ...(index % 4 === 1 ? { Saturday: { available: false } } : {}),
    ...(index % 5 === 2 ? { Wednesday: { startTime: '10:00', endTime: '18:00' } } : {}),
  });

  return {
    id: String(1001 + index),
    doctorId: `CI-DR-${1001 + index}`,
    fullName: `Dr. ${fullName}`,
    profilePhoto: '',
    dateOfBirth,
    gender,
    mobile: `+91 ${mobile}`,
    alternateMobile: '',
    email,
    address,
    city,
    state,
    pincode,
    specialization,
    qualification,
    registrationNumber,
    registrationCouncil,
    experience,
    previousClinic,
    bio,
    languages,
    consultationFee,
    followUpFee,
    emergencyFee,
    consultationDuration: duration,
    status,
    availability,
    joinedAt: `2025-${String((index % 9) + 1).padStart(2, '0')}-${String((index % 22) + 1).padStart(2, '0')}T09:00:00`,
  };
});
