import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Textarea';

export function CancelInvoiceDialog({invoice,onClose,onConfirm}){
  const [reason,setReason]=useState('');
  if(!invoice)return null;
  return <div className="fixed inset-0 z-[80] flex items-center justify-center p-4"><button className="absolute inset-0 bg-slate-950/45" onClick={onClose} aria-label="Close invoice cancellation"/><section role="alertdialog" aria-modal="true" className="relative w-full max-w-md rounded-2xl bg-card p-6 shadow-2xl"><h2 className="text-lg font-bold">Cancel invoice?</h2><p className="mt-1 text-sm text-muted-foreground">{invoice.invoiceId} · {invoice.patientName}. Successful payment history will remain intact.</p><Textarea className="mt-4" value={reason} onChange={e=>setReason(e.target.value)} placeholder="Cancellation reason"/><div className="mt-6 flex justify-end gap-2"><Button variant="outline" onClick={onClose}>Keep invoice</Button><Button variant="destructive" disabled={!reason.trim()} onClick={()=>onConfirm(reason)}>Cancel invoice</Button></div></section></div>;
}
