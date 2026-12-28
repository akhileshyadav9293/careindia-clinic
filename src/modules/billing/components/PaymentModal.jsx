import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { paymentMethods } from '@/modules/billing/constants/paymentMethods';
import { rupee } from '@/modules/billing/utils/billingHelpers';
import { useBillingStore } from '@/store/billingStore';

export function PaymentModal({invoice,onClose,onSuccess}){
  const [amount,setAmount]=useState(invoice?.outstanding||0);const [method,setMethod]=useState('Cash');const [reference,setReference]=useState('');const [notes,setNotes]=useState('');const record=useBillingStore(s=>s.recordPayment);
  useEffect(()=>{if(invoice){setAmount(invoice.outstanding);setMethod('Cash');setReference('');setNotes('');}},[invoice]);
  if(!invoice)return null;
  const submit=()=>{try{const result=record({invoiceId:invoice.id,amount,method,reference,notes,status:'Successful',source:'Manual'});toast.success('Payment recorded and receipt generated');onSuccess?.(result);onClose();}catch(error){toast.error(error.message);}};
  return <div className="fixed inset-0 z-[90] flex items-center justify-center p-4"><button className="absolute inset-0 bg-slate-950/45" onClick={onClose} aria-label="Close payment form"/><section role="dialog" aria-modal="true" className="relative w-full max-w-md rounded-2xl bg-card p-6 shadow-2xl"><button onClick={onClose} className="absolute right-4 top-4 rounded-lg p-1.5 text-muted-foreground hover:bg-muted"><X className="h-4 w-4"/></button><h2 className="text-lg font-bold">Collect payment</h2><p className="mt-1 text-sm text-muted-foreground">{invoice.invoiceId} · Outstanding {rupee.format(invoice.outstanding)}</p><div className="mt-5 space-y-4"><label><span className="text-xs font-semibold">Amount</span><Input type="number" min="1" max={invoice.outstanding} step="0.01" value={amount} onChange={e=>setAmount(Number(e.target.value))}/></label><label><span className="text-xs font-semibold">Payment method</span><Select value={method} onChange={e=>setMethod(e.target.value)}>{paymentMethods.filter(x=>x!=='UPI QR').map(x=><option key={x}>{x}</option>)}</Select></label><label><span className="text-xs font-semibold">Transaction reference</span><Input value={reference} onChange={e=>setReference(e.target.value)} placeholder="Optional unique reference"/></label><Textarea value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Payment notes (optional)"/></div><div className="mt-6 flex justify-end gap-2"><Button variant="outline" onClick={onClose}>Cancel</Button><Button onClick={submit} disabled={amount<=0||amount>invoice.outstanding}>Record payment</Button></div></section></div>;
}
