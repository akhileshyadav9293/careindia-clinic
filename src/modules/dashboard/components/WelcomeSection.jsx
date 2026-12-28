import { CalendarDays, Plus, UserPlus } from 'lucide-react';
import { format } from 'date-fns';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { usePermission } from '@/hooks/usePermission';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

export function WelcomeSection({ user }) {
  const canAddPatient = usePermission('patients.create');
  const canBookAppointment = usePermission('appointments.create');
  return (
    <section className="overflow-hidden rounded-2xl border border-primary/15 bg-gradient-to-r from-white via-white to-mint p-5 shadow-card sm:p-6">
      <div className="flex flex-col justify-between gap-5 xl:flex-row xl:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            <CalendarDays className="h-4 w-4" />
            {format(new Date(), 'EEEE, d MMMM yyyy')}
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {getGreeting()}, {user?.name || 'Admin'}!
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
            Here&apos;s what&apos;s happening at your clinic today. Your patients and team are in good hands.
          </p>
        </div>

        <div className="flex flex-col gap-2 min-[400px]:flex-row">
          {canAddPatient && <Button asChild variant="outline" className="bg-white">
            <Link to="/patients/new">
              <UserPlus className="h-4 w-4" />
              Add patient
            </Link>
          </Button>}
          {canBookAppointment && <Button asChild>
            <Link to="/appointments/new">
              <Plus className="h-4 w-4" />
              Book appointment
            </Link>
          </Button>}
        </div>
      </div>
    </section>
  );
}
