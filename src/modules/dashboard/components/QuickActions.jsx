import { CalendarPlus, ChevronRight, FilePlus2, Stethoscope, UserPlus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { useIsAdmin, usePermission } from '@/hooks/usePermission';

const actions = [
  { label: 'Add New Patient', description: 'Register a new patient', to: '/patients/new', icon: UserPlus, tone: 'bg-mint text-primary' },
  { label: 'Book Appointment', description: 'Schedule a patient visit', to: '/appointments/new', icon: CalendarPlus, tone: 'bg-teal-50 text-primary' },
  { label: 'Add Doctor', description: 'Create a doctor profile', to: '/doctors/new', icon: Stethoscope, tone: 'bg-mint text-primary' },
  { label: 'Generate Invoice', description: 'Open billing workspace', to: '/billing', icon: FilePlus2, tone: 'bg-amber-50 text-warning', notice: 'Billing workflows open in a future step.' },
];

export function QuickActions() {
  const canAddPatient = usePermission('patients.create');
  const canBookAppointment = usePermission('appointments.create');
  const isAdmin = useIsAdmin();
  const allowedLabels = new Set([
    ...(canAddPatient ? ['Add New Patient'] : []),
    ...(canBookAppointment ? ['Book Appointment'] : []),
    ...(isAdmin ? ['Add Doctor', 'Generate Invoice'] : []),
  ]);
  const visibleActions = actions.filter((action) => allowedLabels.has(action.label));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick actions</CardTitle>
        <CardDescription>Frequent clinic tasks, one click away</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-1">
        {visibleActions.map(({ label, description, to, icon: Icon, tone, notice }) => (
          <Link
            key={label}
            to={to}
            onClick={() => notice && toast.info(notice)}
            className="group flex items-center gap-3 rounded-xl border border-slate-100 p-3 transition-all hover:border-primary/20 hover:bg-mint/60"
          >
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${tone}`}>
              <Icon className="h-[18px] w-[18px]" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-foreground group-hover:text-primary">{label}</span>
              <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">{description}</span>
            </span>
            <ChevronRight className="h-4 w-4 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}
