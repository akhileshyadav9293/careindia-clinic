export const STAFF_DEPARTMENTS = [
  'Administration',
  'Reception',
  'Nursing',
  'Accounts',
  'Operations',
  'Other',
];

export const EMPLOYMENT_TYPES = [
  'Full Time',
  'Part Time',
  'Contract',
  'Temporary',
];

const rawStaff = [
  ['Ananya Deshmukh', 'Female', '1988-05-14', '+91 98220 11001', '', 'ananya.admin@careindia.com', 'Clinic Administrator', 'Administration', '2023-03-01', 'Full Time', 'MBA Healthcare', 9, 68000, 'admin@careindia.com', 'admin123', 'admin', 'Active', true, 'Primary clinic administrator account.'],
  ['Rahul Kulkarni', 'Male', '1993-09-22', '+91 98220 11002', '+91 98220 21002', 'operator@careindia.com', 'Front Desk Operator', 'Reception', '2024-01-15', 'Full Time', 'B.Com, Healthcare Ops', 5, 32000, 'operator@careindia.com', 'operator123', 'operator', 'Active', true, 'Handles front-desk registration and QR payment desk.'],
  ['Sneha Joshi', 'Female', '1996-02-11', '+91 98230 11003', '', 'sneha.reception@careindia.com', 'Senior Receptionist', 'Reception', '2024-04-10', 'Full Time', 'BBA', 4, 28000, 'reception@careindia.com', 'reception123', 'receptionist', 'Active', true, 'Morning shift patient desk & appointment scheduling.'],
  ['VikramadityaPatil', 'Male', '1989-11-30', '+91 98230 11004', '', 'vikram.accounts@careindia.com', 'Clinic Accountant', 'Accounts', '2023-08-01', 'Full Time', 'M.Com, Tally', 8, 45000, 'accounts@careindia.com', 'accounts123', 'accountant', 'Active', true, 'Manages clinic expenses, vendor bills, and salary records.'],
  ['Pooja Nair', 'Female', '1995-07-19', '+91 98230 11005', '', 'pooja.nair@careindia.com', 'Head Nurse', 'Nursing', '2023-11-12', 'Full Time', 'B.Sc Nursing', 6, 36000, 'pooja.nurse@careindia.com', 'nurse123', 'operator', 'Active', true, 'Coordinates triage and consultation room prep.'],
  ['Rohan Verma', 'Male', '1991-03-25', '+91 98230 11006', '', 'rohan.ops@careindia.com', 'Operations Coordinator', 'Operations', '2024-02-20', 'Full Time', 'B.Sc, PGDM', 6, 38000, 'rohan.ops@careindia.com', 'ops123', 'operator', 'Active', true, 'Facility upkeep, vendor coordination, and supplies.'],
  ['Dr. Neha Verma', 'Female', '1982-06-14', '+91 98765 12001', '', 'neha.verma@careindia.com', 'Consultant Physician', 'Other', '2023-01-10', 'Full Time', 'MBBS, MD (Medicine)', 14, 125000, 'doctor@careindia.com', 'doctor123', 'doctor', 'Active', true, 'Lead general physician.'],
  ['Kiran Sharma', 'Male', '1998-01-08', '+91 98230 11008', '', 'kiran.sharma@careindia.com', 'Billing Assistant', 'Accounts', '2025-02-01', 'Part Time', 'B.Com', 2, 20000, 'kiran.billing@careindia.com', 'billing123', 'accountant', 'Active', true, 'Afternoon billing & outstanding follow-ups.'],
  ['Meenakshi Iyer', 'Female', '1994-12-03', '+91 98230 11009', '', 'meenakshi.iyer@careindia.com', 'Staff Nurse', 'Nursing', '2024-07-01', 'Full Time', 'GNM Nursing', 4, 29000, 'meenakshi.nurse@careindia.com', 'nurse123', 'operator', 'Active', false, 'Clinical support without portal login.'],
  ['Arvind Mehta', 'Male', '1986-04-17', '+91 98230 11010', '', 'arvind.mehta@careindia.com', 'Super Admin', 'Administration', '2022-09-01', 'Full Time', 'MHA', 12, 85000, 'superadmin@careindia.com', 'super123', 'super_admin', 'Active', true, 'Clinic director & system owner.'],
  ['Divya Singh', 'Female', '1997-08-29', '+91 98230 11011', '', 'divya.singh@careindia.com', 'Evening Receptionist', 'Reception', '2025-05-15', 'Contract', 'B.A.', 2, 22000, 'divya.desk@careindia.com', 'desk123', 'receptionist', 'Inactive', false, 'Contract ended; account deactivated.'],
  ['Suresh Rathore', 'Male', '1990-10-05', '+91 98230 11012', '', 'suresh.rathore@careindia.com', 'Inventory & Maintenance', 'Operations', '2024-09-01', 'Temporary', 'Diploma', 5, 24000, 'suresh.ops@careindia.com', 'ops123', 'operator', 'Active', false, 'Equipment and clinic maintenance support.'],
];

export const staffSeedData = rawStaff.map((row, index) => {
  const [
    fullName,
    gender,
    dateOfBirth,
    mobile,
    alternateMobile,
    email,
    designation,
    department,
    joiningDate,
    employmentType,
    qualification,
    experience,
    salary,
    loginEmail,
    demoPassword,
    roleId,
    status,
    loginAccess,
    notes,
  ] = row;

  const cleanName = fullName === 'VikramadityaPatil' ? 'Vikramaditya Patil' : fullName;

  return {
    id: String(1001 + index),
    staffId: `CI-STF-${1001 + index}`,
    fullName: cleanName,
    profilePhoto: '',
    dateOfBirth,
    gender,
    mobile,
    alternateMobile,
    email,
    address: `${12 + index * 3} CareIndia Enclave, Pune, Maharashtra`,
    designation,
    department,
    joiningDate,
    employmentType,
    qualification,
    experience,
    salary,
    notes,
    loginEmail,
    demoPassword,
    roleId,
    status,
    loginAccess,
    createdAt: `${joiningDate}T09:00:00`,
  };
});
