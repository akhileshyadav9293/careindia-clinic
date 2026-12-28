import { Button } from '@/components/ui/Button';

export function DeactivateStaffDialog({ staff, onClose, onConfirm }) {
  if (!staff) return null;
  const willDeactivate = staff.status === 'Active';

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 bg-slate-950/45"
        onClick={onClose}
        aria-label="Close confirmation dialog"
      />
      <section
        role="alertdialog"
        aria-modal="true"
        className="relative w-full max-w-md rounded-2xl bg-card p-6 shadow-2xl"
      >
        <h2 className="text-lg font-bold text-foreground">
          {willDeactivate ? 'Deactivate staff account?' : 'Activate staff account?'}
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {willDeactivate
            ? `${staff.fullName} (${staff.staffId}) will no longer be able to log in until reactivated.`
            : `${staff.fullName} (${staff.staffId}) will regain access according to their assigned role and permissions.`}
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant={willDeactivate ? 'destructive' : 'default'}
            onClick={() => onConfirm(staff)}
          >
            {willDeactivate ? 'Deactivate' : 'Activate'}
          </Button>
        </div>
      </section>
    </div>
  );
}
