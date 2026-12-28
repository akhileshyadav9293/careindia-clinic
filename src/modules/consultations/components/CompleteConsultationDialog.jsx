import { Button } from '@/components/ui/Button';

export function CompleteConsultationDialog({open,onClose,onConfirm}) {
  if(!open)return null;
  return <div className="fixed inset-0 z-[80] flex items-center justify-center p-4"><button className="absolute inset-0 bg-slate-950/45" onClick={onClose} aria-label="Close completion dialog"/><section role="alertdialog" aria-modal="true" className="relative w-full max-w-md rounded-2xl bg-card p-6 shadow-2xl"><h2 className="text-lg font-bold">Complete consultation?</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">Completion finalizes this record and updates the linked appointment. Make sure all required clinical sections are reviewed.</p><div className="mt-6 flex justify-end gap-2"><Button variant="outline" onClick={onClose}>Continue editing</Button><Button onClick={onConfirm}>Complete consultation</Button></div></section></div>;
}
