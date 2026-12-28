import { CalendarPlus } from 'lucide-react';
import { PlaceholderPage } from '@/components/pages/PlaceholderPage';

export default function NewAppointmentPage() {
  return (
    <PlaceholderPage
      title="New appointment"
      description="Schedule a future patient visit."
      icon={CalendarPlus}
    />
  );
}
