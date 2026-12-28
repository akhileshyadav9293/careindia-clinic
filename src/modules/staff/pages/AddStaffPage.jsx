import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { StaffForm } from '@/modules/staff/components/StaffForm';
import { useStaffStore } from '@/store/staffStore';

export default function AddStaffPage() {
  const addStaff = useStaffStore((state) => state.addStaff);

  return (
    <section className="page-enter space-y-6">
      <div className="flex items-start gap-3">
        <Button asChild variant="outline" size="icon">
          <Link to="/staff" aria-label="Back to staff">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Add staff member</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Create a clinic staff profile, assign a role, and enable demo login credentials.
          </p>
        </div>
      </div>

      <StaffForm onSubmit={addStaff} />
    </section>
  );
}
