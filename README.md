# CareIndia Clinic

> Your Health, Our Priority

Step 01 frontend foundation for a premium single-clinic management application. The project uses React, Vite, JavaScript (JSX), Tailwind CSS, and a JavaScript-compatible Shadcn UI architecture with a green, teal, and white healthcare identity.

## Start the project

```bash
npm install
npm run dev
```

Create a local `.env` from `.env.example` if needed:

```env
VITE_APP_NAME=CareIndia Clinic
```

Production checks:

```bash
npm run lint
npm run build
npm run preview
```

## Demo authentication

- Email: `admin@careindia.com`
- Password: `admin123`

Authentication is intentionally frontend-only for demonstration. The persisted session is stored through the centralized [storage service](src/services/storageService.js); this is not production authentication.

## Included routes

| Route | Purpose |
| --- | --- |
| `/login` | Validated demo sign-in |
| `/dashboard` | Foundation dashboard |
| `/patients` | Patient module placeholder |
| `/patients/new` | New patient placeholder |
| `/patients/:id` | Patient details placeholder |
| `/doctors` | Doctors module placeholder |
| `/appointments` | Appointments module placeholder |
| `/appointments/new` | New appointment placeholder |
| `/consultations` | Consultations module placeholder |
| `/billing` | Billing module placeholder |
| `/reports` | Reports module placeholder |
| `/notifications` | Notifications module placeholder |
| `/settings` | Settings module placeholder |

All application routes except `/login` are protected and redirect unauthenticated users to sign in.

## Architecture

```text
src/
├── assets/images/branding/   # Original CareIndia SVG identity
├── components/
│   ├── branding/
│   ├── layout/               # Header, sidebars, breadcrumbs, app shell
│   ├── pages/
│   └── ui/                   # Shadcn-compatible primitives
├── constants/
├── data/
├── hooks/
├── modules/                  # Feature-owned pages, services, validation, hooks
├── routes/
├── services/                 # Browser persistence abstraction
├── store/                    # Zustand authentication and UI state
├── styles/
└── utils/
```

The `@` alias resolves to `src`.

## Dashboard experience

The completed Step 02 dashboard includes:

- Time-aware welcome and daily clinic summary
- Mock-data statistics with Indian currency formatting
- Filterable appointment and revenue Recharts analytics
- Appointment status donut with counts and percentages
- Status-filtered upcoming appointments
- Recent patient records, quick actions, and activity feed
- Reusable dashboard skeletons and responsive empty states

Dashboard-only data lives in `src/modules/dashboard/data/dashboardData.js` and is selected through `useDashboard`; it does not add unnecessary global store state.

## Patient management

Step 03 provides a storage-backed patient workflow with:

- Searchable, filterable, sortable, paginated responsive patient directory
- CSV export and protected confirmation-based deletion
- Reusable React Hook Form and Zod add/edit form
- Monotonic `CI-PT-1001` patient IDs that remain unique after refresh or deletion
- Profile overview, medical history, appointment history, and demo payment history
- Dashboard statistics and recent-patient synchronization
- 22 fictional Indian patient records for demonstration

Patient changes are persisted through `storageService` and the patient Zustand store. No real patient or payment information is included.

## Doctor management

Step 04 includes:

- Searchable, filterable, sortable, paginated doctor directory
- Persisted doctor CRUD and monotonic `CI-DR-1001` identifiers
- Reusable add/edit form with fees, qualifications, custom specializations, and image previews
- Per-day working hours, break validation, and copy-schedule controls
- Doctor profile overview, availability, demo appointment history, and demo reviews
- Week-by-week availability calendar with demonstration schedule blocks
- Dashboard total, active, and available-today synchronization

Doctor data and specializations are stored through the centralized `storageService`. Appointment and review content is fictional and does not implement booking or real clinical records.

## Appointment management

Step 05 includes:

- Persisted appointment CRUD with monotonic `CI-APT-1001` identifiers
- Patient and doctor selection from the existing module stores
- Doctor-hours, break, and duration-aware slot generation
- Interval-based double-booking prevention and patient overlap warnings
- Searchable, filterable, sortable appointment directory with CSV export
- Status transitions, rescheduling, cancellation, and activity history
- Month, week, and day calendar views with filters and navigation
- Live dashboard appointment totals, status distribution, and upcoming visits

Appointments store demo fee information only. No real payment collection, consultation, prescription, notification, or video-call workflow is implemented.

## Consultation management

Step 06 includes:

- Persisted consultation CRUD with monotonic `CI-CON-1001` identifiers
- Eligible confirmed/checked-in appointment selection and duplicate prevention
- Clinical workspace with vitals, BMI, repeatable symptoms/diagnoses, examination, history, and SOAP notes
- Draft, resume, completion, and finalized administrator-override workflows
- Automatic linked appointment completion
- Patient and doctor consultation history integration
- Print-friendly fictional consultation summaries and activity timelines

All clinical values and diagnosis references are fictional demo data and must not be treated as medical advice or real patient records.

## Role-based demo access

The login page provides two demo accounts:

- Admin: `admin@careindia.com` / `admin123`
- Operator: `operator@careindia.com` / `operator123`

Admin can configure Operator permissions from Settings. The default Operator access includes dashboard, patient view/add/edit, and appointment view/book/edit. Routes, sidebar items, and destructive/write actions are guarded independently.

## Billing and payments

Billing uses separate invoice, payment, and receipt collections in localStorage. The UPI QR experience is explicitly demo-only and never verifies a real UPI transaction. Only the **Simulate successful payment** action can record a demo QR success.

Successful payments are the sole source of recorded revenue; invoice balances are reconciled from payment records. PDF downloads are generated client-side with `jsPDF`, and QR codes are rendered with `qrcode.react`.

## Foundation notes

- Responsive collapsible desktop sidebar and mobile drawer
- Central CSS-variable theme using the CareIndia teal and healthcare green palette
- Reusable form, card, and button primitives with accessible focus states
- Original heart-and-cross SVG brand variations, including the favicon
- React Hook Form and Zod validation
- Sonner feedback notifications
- Ready for Step 02 dashboard development without adding complete operational modules early
