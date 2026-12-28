export const dashboardStats = [
  {
    id: 'patients',
    label: 'Total Patients',
    value: 2486,
    comparison: 8.2,
    comparisonLabel: 'vs last month',
    icon: 'patients',
  },
  {
    id: 'appointments',
    label: "Today's Appointments",
    value: 32,
    comparison: 5.4,
    comparisonLabel: 'vs yesterday',
    icon: 'appointments',
  },
  {
    id: 'doctors',
    label: 'Total Doctors',
    value: 12,
    comparison: 2,
    comparisonLabel: 'active this month',
    icon: 'doctors',
  },
  {
    id: 'collection',
    label: "Today's Collection",
    value: 48500,
    comparison: 12.6,
    comparisonLabel: 'vs yesterday',
    icon: 'collection',
    currency: true,
  },
];

export const appointmentTrends = {
  Today: [
    { label: '8 AM', confirmed: 3, completed: 1, pending: 2 },
    { label: '9 AM', confirmed: 4, completed: 2, pending: 2 },
    { label: '10 AM', confirmed: 5, completed: 4, pending: 1 },
    { label: '11 AM', confirmed: 4, completed: 4, pending: 2 },
    { label: '12 PM', confirmed: 3, completed: 3, pending: 1 },
    { label: '2 PM', confirmed: 6, completed: 1, pending: 3 },
    { label: '3 PM', confirmed: 5, completed: 0, pending: 2 },
  ],
  'This Week': [
    { label: 'Mon', confirmed: 22, completed: 18, pending: 7 },
    { label: 'Tue', confirmed: 27, completed: 21, pending: 6 },
    { label: 'Wed', confirmed: 24, completed: 20, pending: 8 },
    { label: 'Thu', confirmed: 31, completed: 25, pending: 5 },
    { label: 'Fri', confirmed: 29, completed: 23, pending: 9 },
    { label: 'Sat', confirmed: 26, completed: 22, pending: 6 },
    { label: 'Sun', confirmed: 14, completed: 11, pending: 4 },
  ],
  'This Month': [
    { label: 'Week 1', confirmed: 118, completed: 96, pending: 31 },
    { label: 'Week 2', confirmed: 132, completed: 108, pending: 28 },
    { label: 'Week 3', confirmed: 146, completed: 121, pending: 34 },
    { label: 'Week 4', confirmed: 159, completed: 137, pending: 25 },
  ],
  'This Year': [
    { label: 'Jan', confirmed: 486, completed: 410, pending: 91 },
    { label: 'Feb', confirmed: 512, completed: 438, pending: 84 },
    { label: 'Mar', confirmed: 548, completed: 472, pending: 88 },
    { label: 'Apr', confirmed: 526, completed: 459, pending: 72 },
    { label: 'May', confirmed: 584, completed: 501, pending: 79 },
    { label: 'Jun', confirmed: 602, completed: 532, pending: 86 },
    { label: 'Jul', confirmed: 621, completed: 548, pending: 92 },
    { label: 'Aug', confirmed: 590, completed: 516, pending: 81 },
    { label: 'Sep', confirmed: 648, completed: 574, pending: 76 },
    { label: 'Oct', confirmed: 681, completed: 603, pending: 89 },
    { label: 'Nov', confirmed: 704, completed: 631, pending: 73 },
    { label: 'Dec', confirmed: 735, completed: 644, pending: 95 },
  ],
};

export const revenueTrends = {
  Daily: [
    { label: 'Mon', revenue: 32400, collection: 29600 },
    { label: 'Tue', revenue: 38100, collection: 35400 },
    { label: 'Wed', revenue: 35200, collection: 33100 },
    { label: 'Thu', revenue: 44600, collection: 41200 },
    { label: 'Fri', revenue: 41800, collection: 38700 },
    { label: 'Sat', revenue: 52700, collection: 48500 },
    { label: 'Sun', revenue: 28900, collection: 26100 },
  ],
  Weekly: [
    { label: 'Week 1', revenue: 242000, collection: 224000 },
    { label: 'Week 2', revenue: 268000, collection: 247000 },
    { label: 'Week 3', revenue: 291000, collection: 276000 },
    { label: 'Week 4', revenue: 318000, collection: 301000 },
  ],
  Monthly: [
    { label: 'Jul', revenue: 812000, collection: 764000 },
    { label: 'Aug', revenue: 864000, collection: 821000 },
    { label: 'Sep', revenue: 918000, collection: 856000 },
    { label: 'Oct', revenue: 972000, collection: 921000 },
    { label: 'Nov', revenue: 1036000, collection: 987000 },
    { label: 'Dec', revenue: 1124000, collection: 1072000 },
  ],
};

export const appointmentStatusCounts = [
  { name: 'Confirmed', value: 18, color: 'hsl(var(--primary))' },
  { name: 'Pending', value: 8, color: 'hsl(var(--warning))' },
  { name: 'Completed', value: 42, color: 'hsl(var(--success))' },
  { name: 'Cancelled', value: 4, color: 'hsl(var(--danger))' },
];

export const patients = [
  { id: 'CI-1048', name: 'Aarav Sharma', age: 34, gender: 'Male', phone: '+91 98765 43210', registeredAt: '2026-12-28T09:42:00', avatarColor: 'emerald' },
  { id: 'CI-1047', name: 'Meera Iyer', age: 29, gender: 'Female', phone: '+91 98234 67190', registeredAt: '2026-12-28T09:05:00', avatarColor: 'teal' },
  { id: 'CI-1046', name: 'Rohan Mehta', age: 42, gender: 'Male', phone: '+91 97654 32108', registeredAt: '2026-12-27T16:20:00', avatarColor: 'amber' },
  { id: 'CI-1045', name: 'Kavya Nair', age: 25, gender: 'Female', phone: '+91 99123 45670', registeredAt: '2026-12-27T14:35:00', avatarColor: 'rose' },
  { id: 'CI-1044', name: 'Vikram Singh', age: 51, gender: 'Male', phone: '+91 98987 65432', registeredAt: '2026-12-27T11:15:00', avatarColor: 'cyan' },
  { id: 'CI-1043', name: 'Ananya Rao', age: 37, gender: 'Female', phone: '+91 98456 78901', registeredAt: '2026-12-26T17:10:00', avatarColor: 'violet' },
  { id: 'CI-1042', name: 'Kabir Malhotra', age: 8, gender: 'Male', phone: '+91 97012 34567', registeredAt: '2026-12-26T15:45:00', avatarColor: 'sky' },
  { id: 'CI-1041', name: 'Sanya Kapoor', age: 31, gender: 'Female', phone: '+91 99876 54321', registeredAt: '2026-12-26T12:30:00', avatarColor: 'orange' },
  { id: 'CI-1040', name: 'Arjun Desai', age: 46, gender: 'Male', phone: '+91 97220 18463', registeredAt: '2026-12-25T10:40:00', avatarColor: 'emerald' },
  { id: 'CI-1039', name: 'Ishita Bose', age: 63, gender: 'Female', phone: '+91 98110 27485', registeredAt: '2026-12-25T09:20:00', avatarColor: 'teal' },
  { id: 'CI-1038', name: 'Dev Patel', age: 22, gender: 'Male', phone: '+91 99001 63824', registeredAt: '2026-12-24T16:05:00', avatarColor: 'amber' },
];

export const appointments = [
  { id: 'APT-2081', patientName: 'Aarav Sharma', patientId: 'CI-PT-1001', doctor: 'Dr. Neha Verma', specialty: 'General Medicine', time: '09:30 AM', type: 'Follow-up', status: 'Confirmed' },
  { id: 'APT-2082', patientName: 'Meera Iyer', patientId: 'CI-PT-1002', doctor: 'Dr. Arjun Khanna', specialty: 'Cardiology', time: '10:00 AM', type: 'Consultation', status: 'Completed' },
  { id: 'APT-2083', patientName: 'Rohan Mehta', patientId: 'CI-PT-1003', doctor: 'Dr. Priya Shah', specialty: 'Orthopedics', time: '10:30 AM', type: 'Review', status: 'Pending' },
  { id: 'APT-2084', patientName: 'Kavya Nair', patientId: 'CI-PT-1004', doctor: 'Dr. Neha Verma', specialty: 'General Medicine', time: '11:15 AM', type: 'Consultation', status: 'Confirmed' },
  { id: 'APT-2085', patientName: 'Vikram Singh', patientId: 'CI-PT-1005', doctor: 'Dr. Sameer Joshi', specialty: 'Diabetology', time: '11:45 AM', type: 'Follow-up', status: 'Confirmed' },
  { id: 'APT-2086', patientName: 'Ananya Rao', patientId: 'CI-PT-1006', doctor: 'Dr. Arjun Khanna', specialty: 'Cardiology', time: '12:30 PM', type: 'Consultation', status: 'Pending' },
  { id: 'APT-2087', patientName: 'Kabir Malhotra', patientId: 'CI-PT-1007', doctor: 'Dr. Ritu Anand', specialty: 'Pediatrics', time: '02:00 PM', type: 'New visit', status: 'Confirmed' },
  { id: 'APT-2088', patientName: 'Sanya Kapoor', patientId: 'CI-PT-1008', doctor: 'Dr. Priya Shah', specialty: 'Orthopedics', time: '02:45 PM', type: 'Review', status: 'Cancelled' },
  { id: 'APT-2089', patientName: 'Arjun Desai', patientId: 'CI-PT-1009', doctor: 'Dr. Sameer Joshi', specialty: 'Diabetology', time: '03:15 PM', type: 'Follow-up', status: 'Confirmed' },
  { id: 'APT-2090', patientName: 'Ishita Bose', patientId: 'CI-PT-1010', doctor: 'Dr. Neha Verma', specialty: 'General Medicine', time: '04:00 PM', type: 'Consultation', status: 'Pending' },
  { id: 'APT-2091', patientName: 'Dev Patel', patientId: 'CI-PT-1011', doctor: 'Dr. Ritu Anand', specialty: 'Pediatrics', time: '04:30 PM', type: 'Follow-up', status: 'Confirmed' },
];

export const recentActivities = [
  { id: 1, type: 'patient', title: 'New patient registered', description: 'Aarav Sharma joined the patient directory', time: '2026-12-28T09:42:00' },
  { id: 2, type: 'appointment', title: 'Appointment booked', description: 'Meera Iyer with Dr. Arjun Khanna at 10:00 AM', time: '2026-12-28T09:18:00' },
  { id: 3, type: 'payment', title: 'Payment received', description: '₹2,800 received for invoice #INV-1084', time: '2026-12-28T08:56:00' },
  { id: 4, type: 'completed', title: 'Appointment completed', description: 'Ritika Gupta completed consultation with Dr. Neha Verma', time: '2026-12-28T08:32:00' },
  { id: 5, type: 'invoice', title: 'Invoice generated', description: 'Invoice #INV-1083 generated for Vikram Singh', time: '2026-12-27T17:48:00' },
  { id: 6, type: 'appointment', title: 'Appointment rescheduled', description: 'Kavya Nair moved to 11:15 AM', time: '2026-12-27T16:24:00' },
];

export const dashboardPeriods = ['Today', 'This Week', 'This Month', 'This Year'];
export const revenuePeriods = ['Daily', 'Weekly', 'Monthly'];
