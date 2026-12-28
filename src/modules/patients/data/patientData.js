const baseFields = {
  country: 'India',
  alternateMobile: '',
  medicalConditions: '',
  allergies: '',
  medications: '',
  pastSurgeries: '',
  familyMedicalHistory: '',
  medicalNotes: '',
};

const records = [
  ['Aarav Sharma', '1992-04-18', 'Male', 'O+', '98765 43210', 'aarav.sharma@example.com', '14 Lake View Road', 'Pune', 'Maharashtra', '411001', 'Priya Sharma', 'Spouse', '98220 15467', '2026-12-28', 'Active', 'Mild seasonal asthma', 'Penicillin', 'Inhaler as needed'],
  ['Meera Iyer', '1997-08-12', 'Female', 'A+', '98234 67190', 'meera.iyer@example.com', '28 Green Park Avenue', 'Bengaluru', 'Karnataka', '560001', 'Suresh Iyer', 'Father', '98450 12678', '2026-12-28', 'Active', '', '', ''],
  ['Rohan Mehta', '1984-01-27', 'Male', 'B+', '97654 32108', 'rohan.mehta@example.com', '9 Hill Crest Society', 'Mumbai', 'Maharashtra', '400050', 'Anita Mehta', 'Spouse', '98210 77834', '2026-12-27', 'Active', 'Knee arthritis', '', 'Physiotherapy review'],
  ['Kavya Nair', '2001-11-03', 'Female', 'AB+', '99123 45670', 'kavya.nair@example.com', '62 Palm Residency', 'Kochi', 'Kerala', '682016', 'Maya Nair', 'Mother', '94471 26543', '2026-12-27', 'Active', '', 'Dust allergy', ''],
  ['Vikram Singh', '1975-06-21', 'Male', 'O-', '98987 65432', 'vikram.singh@example.com', '41 Civil Lines', 'Jaipur', 'Rajasthan', '302006', 'Neelam Singh', 'Spouse', '98290 33211', '2026-12-27', 'Active', 'Type 2 diabetes', '', 'Metformin 500 mg'],
  ['Ananya Rao', '1989-09-09', 'Female', 'A-', '98456 78901', 'ananya.rao@example.com', '17 Jubilee Hills', 'Hyderabad', 'Telangana', '500033', 'Kiran Rao', 'Brother', '98490 21567', '2026-12-26', 'Active', 'Migraine', '', ''],
  ['Kabir Malhotra', '2018-02-14', 'Male', 'B-', '97012 34567', 'parent.malhotra@example.com', '8 Rosewood Enclave', 'New Delhi', 'Delhi', '110016', 'Nisha Malhotra', 'Mother', '98100 45782', '2026-12-26', 'Active', '', 'Peanut allergy', 'Annual wellness visit'],
  ['Sanya Kapoor', '1995-12-30', 'Female', 'AB-', '99876 54321', 'sanya.kapoor@example.com', '103 Coral Heights', 'Gurugram', 'Haryana', '122002', 'Rohit Kapoor', 'Brother', '99110 45236', '2026-12-26', 'Inactive', 'Hypothyroidism', '', 'Levothyroxine 50 mcg'],
  ['Arjun Desai', '1980-07-06', 'Male', 'O+', '97220 18463', 'arjun.desai@example.com', '23 Park Street', 'Ahmedabad', 'Gujarat', '380009', 'Pallavi Desai', 'Spouse', '98980 21764', '2026-12-25', 'Active', 'Hypertension', 'Sulfa drugs', 'Amlodipine 5 mg'],
  ['Ishita Bose', '1963-03-19', 'Female', 'B+', '98110 27485', 'ishita.bose@example.com', '5 Lake Gardens', 'Kolkata', 'West Bengal', '700045', 'Sourav Bose', 'Son', '98300 61129', '2026-12-25', 'Active', 'Osteoporosis', '', 'Calcium supplement'],
  ['Dev Patel', '2004-05-23', 'Male', 'A+', '99001 63824', 'dev.patel@example.com', '33 Riverfront Towers', 'Surat', 'Gujarat', '395007', 'Minal Patel', 'Mother', '94261 85320', '2026-12-24', 'Active', '', '', ''],
  ['Nandini Kulkarni', '1990-10-11', 'Female', 'O+', '97666 28451', 'nandini.k@example.com', '7 Shivaji Nagar', 'Pune', 'Maharashtra', '411005', 'Ajit Kulkarni', 'Spouse', '98810 36427', '2026-12-23', 'Active', 'PCOS', '', ''],
  ['Aditya Menon', '1978-08-28', 'Male', 'AB+', '94470 35182', 'aditya.menon@example.com', '18 Marine Drive', 'Thiruvananthapuram', 'Kerala', '695008', 'Lakshmi Menon', 'Spouse', '94460 72841', '2026-12-22', 'Inactive', 'High cholesterol', '', 'Atorvastatin 10 mg'],
  ['Riya Choudhary', '1999-01-16', 'Female', 'B+', '98710 62453', 'riya.ch@example.com', '26 Model Town', 'Chandigarh', 'Punjab', '160022', 'Vivek Choudhary', 'Father', '98722 14368', '2026-12-21', 'Active', '', 'Latex', ''],
  ['Harsh Vardhan', '1967-12-05', 'Male', 'A-', '98120 77416', 'harsh.v@example.com', '12 Ashoka Road', 'Lucknow', 'Uttar Pradesh', '226001', 'Rekha Vardhan', 'Spouse', '94150 28317', '2026-12-19', 'Active', 'Coronary artery disease', '', 'Cardiac follow-up', 'Heart disease'],
  ['Pooja Reddy', '1993-06-07', 'Female', 'O-', '98853 64120', 'pooja.reddy@example.com', '84 Banjara Hills', 'Hyderabad', 'Telangana', '500034', 'Anil Reddy', 'Spouse', '98480 32176', '2026-12-17', 'Active', '', '', ''],
  ['Neil Fernandes', '1987-03-25', 'Male', 'B+', '98204 53916', 'neil.f@example.com', '11 Campal Colony', 'Panaji', 'Goa', '403001', 'Maria Fernandes', 'Sister', '98231 77420', '2026-12-14', 'Inactive', 'Acid reflux', '', ''],
  ['Tara Bhat', '2000-09-14', 'Female', 'AB+', '99026 18473', 'tara.bhat@example.com', '49 Temple Road', 'Mysuru', 'Karnataka', '570004', 'Sanjay Bhat', 'Father', '98451 36289', '2026-12-12', 'Active', '', '', ''],
  ['Manish Gupta', '1972-04-01', 'Male', 'O+', '98115 26348', 'manish.g@example.com', '15 Rajpur Road', 'Dehradun', 'Uttarakhand', '248001', 'Seema Gupta', 'Spouse', '94111 52843', '2026-12-08', 'Active', 'Type 2 diabetes', 'Aspirin', 'Follow glucose trend'],
  ['Simran Kaur', '1996-07-29', 'Female', 'A+', '98786 45217', 'simran.kaur@example.com', '76 New Shastri Nagar', 'Amritsar', 'Punjab', '143001', 'Harpreet Kaur', 'Mother', '98140 75326', '2026-12-05', 'Inactive', '', '', ''],
  ['Siddharth Jain', '1985-11-18', 'Male', 'B-', '98930 76124', 'siddharth.j@example.com', '20 Vijay Nagar', 'Indore', 'Madhya Pradesh', '452010', 'Neha Jain', 'Spouse', '94250 12864', '2026-11-24', 'Active', 'Cervical spondylosis', '', ''],
  ['Dia Sethi', '2002-02-22', 'Female', 'O+', '99884 31657', 'dia.sethi@example.com', '32 Green Avenue', 'Ludhiana', 'Punjab', '141001', 'Rakesh Sethi', 'Father', '98150 42786', '2026-11-16', 'Active', '', 'Pollen', ''],
];

export const patientSeedData = records.map((record, index) => {
  const [
    fullName, dateOfBirth, gender, bloodGroup, mobile, email, address, city, state,
    pincode, emergencyName, emergencyRelationship, emergencyNumber, registrationDate,
    status, medicalConditions, allergies, medications, familyMedicalHistory = '',
  ] = record;

  return {
    ...baseFields,
    id: String(1001 + index),
    patientId: `CI-PT-${1001 + index}`,
    fullName,
    dateOfBirth,
    gender,
    bloodGroup,
    mobile: `+91 ${mobile}`,
    email,
    address,
    city,
    state,
    pincode,
    emergencyContact: {
      name: emergencyName,
      relationship: emergencyRelationship,
      mobile: `+91 ${emergencyNumber}`,
    },
    medicalConditions,
    allergies,
    medications,
    familyMedicalHistory,
    pastSurgeries: index === 2 ? 'ACL repair in 2022' : index === 9 ? 'Knee replacement in 2024' : '',
    medicalNotes: index === 0 ? 'Reviewed before seasonal change.' : '',
    registrationDate: `${registrationDate}T09:${String((index * 7) % 60).padStart(2, '0')}:00`,
    status,
  };
});

const doctors = ['Dr. Neha Verma', 'Dr. Arjun Khanna', 'Dr. Priya Shah', 'Dr. Sameer Joshi', 'Dr. Ritu Anand'];

export function createPatientAppointmentHistory(patient, index = 0) {
  return [
    { id: `APT-${2100 + index * 3}`, date: '2026-12-12', time: '10:30 AM', doctor: doctors[index % doctors.length], type: 'Consultation', status: 'Completed' },
    { id: `APT-${2101 + index * 3}`, date: '2026-12-21', time: '11:15 AM', doctor: doctors[(index + 1) % doctors.length], type: 'Follow-up', status: 'Completed' },
    { id: `APT-${2102 + index * 3}`, date: '2026-12-30', time: '09:45 AM', doctor: doctors[(index + 2) % doctors.length], type: 'Review', status: 'Confirmed' },
    { id: `APT-${2103 + index * 3}`, date: '2026-12-05', time: '03:00 PM', doctor: doctors[(index + 3) % doctors.length], type: 'Consultation', status: 'Cancelled' },
  ].map((record) => ({ ...record, patientId: patient.patientId }));
}

export function createPatientPaymentHistory(patient, index = 0) {
  return [
    { id: `INV-${3001 + index * 2}`, date: '2026-12-21', description: 'Consultation and basic examination', total: 1200, paid: 1200, pending: 0, status: 'Paid' },
    { id: `INV-${3002 + index * 2}`, date: '2026-12-12', description: 'Follow-up consultation', total: 1500, paid: 1000, pending: 500, status: 'Partially Paid' },
    { id: `INV-${3003 + index * 2}`, date: '2026-11-18', description: 'Diagnostic consultation', total: 2400, paid: 0, pending: 2400, status: 'Pending' },
  ].map((record) => ({ ...record, patientId: patient.patientId }));
}
