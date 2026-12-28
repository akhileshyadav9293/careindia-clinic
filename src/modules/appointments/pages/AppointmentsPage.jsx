import { CalendarDays } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PlaceholderPage } from '@/components/pages/PlaceholderPage';
import { Button } from '@/components/ui/Button';

export default function AppointmentsPage() {
  return (
    <PlaceholderPage title="Appointments" description="Plan every visit with clarity and care." icon={CalendarDays}>
      <Button asChild size="sm" className="mt-6">
        <Link to="/appointments/new">New appointment demo</Link>
      </Button>
    </PlaceholderPage>
  );
}
