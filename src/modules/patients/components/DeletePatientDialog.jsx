import { useEffect, useState } from 'react';
import { AlertTriangle, LoaderCircle, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export function DeletePatientDialog({ patient, open, onClose, onConfirm }) {
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isDeleting) onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isDeleting, onClose, open]);

  if (!open || !patient) return null;

  const handleConfirm = async () => {
    setIsDeleting(true);
    try {
      await onConfirm();
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 bg-slate-950/45 backdrop-blur-[2px]"
        onClick={() => !isDeleting && onClose()}
        aria-label="Close delete dialog"
      />
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-patient-title"
        aria-describedby="delete-patient-description"
        className="page-enter relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          disabled={isDeleting}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          aria-label="Close dialog"
        >
          <X className="h-4 w-4" />
        </button>
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h2 id="delete-patient-title" className="mt-5 text-xl font-bold text-foreground">Delete patient record?</h2>
        <p id="delete-patient-description" className="mt-2 text-sm leading-6 text-muted-foreground">
          You are about to permanently remove <strong className="font-semibold text-foreground">{patient.fullName}</strong>{' '}
          ({patient.patientId}) from this demo. This action cannot be undone.
        </p>
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={onClose} disabled={isDeleting}>Cancel</Button>
          <Button variant="destructive" onClick={handleConfirm} disabled={isDeleting}>
            {isDeleting && <LoaderCircle className="h-4 w-4 animate-spin" />}
            {isDeleting ? 'Deleting...' : 'Delete patient'}
          </Button>
        </div>
      </section>
    </div>
  );
}
