import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { StaffForm } from '@/modules/staff/components/StaffForm';
import { useStaffStore } from '@/store/staffStore';

export default function EditStaffPage() {
  const { id } = useParams();
  const staff = useStaffStore((state) => state.getStaffById(id));
  const updateStaff = useStaffStore((state) => state.updateStaff);

  if (!staff) {
    return (
      <Card className="page-enter flex min-h-80 flex-col items-center justify-center p-8 text-center">
        <h1 className="text-xl font-bold">Staff member not found</h1>
        <Button asChild className="mt-4">
          <Link to="/staff">Back to staff</Link>
        </Button>
      </Card>
    );
  }

  return (
    <section className="page-enter space-y-6">
      <div className="flex items-start gap-3">
        <Button asChild variant="outline" size="icon">
          <Link to={`/staff/${staff.id}`} aria-label="Back to staff profile">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Edit {staff.fullName}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {staff.staffId} · Update personal, professional, or role assignment details.
          </p>
        </div>
      </div>

      <StaffForm staff={staff} onSubmit={(data) => updateStaff(staff.id, data)} />
    </section>
  );
}
