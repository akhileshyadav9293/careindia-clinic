import { useState } from 'react';
import { AlertTriangle, LoaderCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export function DeleteDoctorDialog({ doctor, open, onClose, onConfirm }) {
  const [isDeleting, setIsDeleting] = useState(false);
  if (!open || !doctor) return null;
  const confirm = async () => {
    setIsDeleting(true);
    try { await onConfirm(); } finally { setIsDeleting(false); }
  };
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <button type="button" className="absolute inset-0 bg-slate-950/45 backdrop-blur-[2px]" onClick={() => !isDeleting && onClose()} aria-label="Close delete dialog" />
      <section role="alertdialog" aria-modal="true" aria-labelledby="delete-doctor-title" className="page-enter relative w-full max-w-md rounded-2xl bg-card p-6 shadow-2xl">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600"><AlertTriangle className="h-6 w-6" /></div>
        <h2 id="delete-doctor-title" className="mt-5 text-xl font-bold text-foreground">Delete doctor record?</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Permanently remove <strong className="text-foreground">{doctor.fullName}</strong> ({doctor.doctorId}) from this demo? This cannot be undone.</p>
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end"><Button variant="outline" onClick={onClose} disabled={isDeleting}>Cancel</Button><Button variant="destructive" onClick={confirm} disabled={isDeleting}>{isDeleting && <LoaderCircle className="h-4 w-4 animate-spin" />}{isDeleting ? 'Deleting...' : 'Delete doctor'}</Button></div>
      </section>
    </div>
  );
}
