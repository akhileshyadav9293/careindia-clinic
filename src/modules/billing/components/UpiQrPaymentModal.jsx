import { useEffect,useMemo,useRef,useState } from 'react';
import { CheckCircle2, Copy, LoaderCircle, QrCode, ShieldAlert, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { billingConfig } from '@/modules/billing/constants/billingConfig';
import { qrPaymentService } from '@/modules/billing/services/qrPaymentService';
import { rupee } from '@/modules/billing/utils/billingHelpers';
import { useBillingStore } from '@/store/billingStore';
import { invoiceService } from '@/modules/billing/services/invoiceService';

export function UpiQrPaymentModal({invoice,onClose,onSuccess}){
  const [amount,setAmount]=useState(invoice?.outstanding||0);const [status,setStatus]=useState('Awaiting Payment');const [busy,setBusy]=useState(false);const record=useBillingStore(s=>s.recordDemoQrPayment);
  const refreshBilling = useBillingStore((state) => state.refreshBilling);
  const openedInvoiceId = useRef(null);
  useEffect(()=>{
    if(!invoice){openedInvoiceId.current=null;return;}
    if(openedInvoiceId.current===invoice.id)return;
    openedInvoiceId.current=invoice.id;
    setAmount(invoice.outstanding);
    setStatus('Awaiting Payment');
    invoiceService.addActivity(invoice.id,'qr',`${invoice.invoiceId} UPI QR generated`);
    refreshBilling();
  },[invoice,refreshBilling]);
  const attempt=useMemo(()=>{
    if(!invoice)return null;
    const selectedAmount=Math.min(Number(amount),Number(invoice.outstanding));
    return selectedAmount>0?qrPaymentService.createQrPaymentAttempt(invoice,selectedAmount):null;
  },[amount,invoice]);
  useEffect(()=>{
    if(!attempt)return undefined;
    const expiresIn=Math.max(new Date(attempt.expiresAt).getTime()-Date.now(),0);
    const timer=window.setTimeout(()=>setStatus('Payment Expired'),expiresIn);
    return()=>window.clearTimeout(timer);
  },[attempt]);
  if(!invoice)return null;
  const copy=async(value,label)=>{try{await navigator.clipboard.writeText(value);toast.success(`${label} copied`);}catch{toast.error('Clipboard access is unavailable.');}};
  const simulate=async()=>{if(!attempt)return;setBusy(true);setStatus('Payment Processing');invoiceService.addActivity(invoice.id,'payment-attempt',`Demo UPI payment attempt initiated: ${attempt.reference}`);refreshBilling();await new Promise(resolve=>setTimeout(resolve,700));try{const result=record(invoice.id,{...attempt,explicitlySimulated:true});setStatus('Payment Successful');toast.success('Demo UPI payment recorded automatically');await new Promise(resolve=>setTimeout(resolve,500));onSuccess?.(result);onClose();}catch(error){setStatus('Payment Failed');toast.error(error.message);}finally{setBusy(false);}};
  return <div className="fixed inset-0 z-[90] flex items-center justify-center overflow-y-auto p-4"><button className="absolute inset-0 bg-slate-950/55 backdrop-blur-sm" onClick={onClose} aria-label="Close payment modal"/><section className="relative w-full max-w-lg rounded-2xl bg-card p-6 shadow-2xl" role="dialog" aria-modal="true"><button onClick={onClose} className="absolute right-4 top-4 rounded-lg p-1.5 text-muted-foreground hover:bg-muted" aria-label="Close QR payment"><X className="h-4 w-4"/></button><div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-mint text-primary"><QrCode className="h-5 w-5"/></span><div><h2 className="text-lg font-bold">Pay via UPI QR</h2><p className="text-xs text-muted-foreground">Frontend demo · No real UPI transaction is verified</p></div></div><div className="mt-5 grid gap-4 sm:grid-cols-[220px_1fr]"><div className="flex min-h-[220px] items-center justify-center rounded-xl border border-border bg-white p-4">{attempt&&<QRCodeSVG value={attempt.upiUri} size={184} fgColor="#0B5261" level="M" includeMargin/>}</div><div className="space-y-3 text-sm"><div><p className="text-[11px] uppercase text-muted-foreground">Invoice</p><p className="font-semibold">{invoice.invoiceId}</p></div><div><p className="text-[11px] uppercase text-muted-foreground">Patient</p><p className="font-semibold">{invoice.patientName}</p></div><div><p className="text-[11px] uppercase text-muted-foreground">Outstanding</p><p className="font-bold text-primary">{rupee.format(invoice.outstanding)}</p></div><div>  <label htmlFor="qr-amount" className="text-[11px] font-semibold uppercase text-muted-foreground">Amount to pay</label><Input id="qr-amount" type="number" min="1" max={invoice.outstanding} step="0.01" value={amount} onChange={e=>setAmount(Number(e.target.value))}/></div></div></div><div className="mt-4 space-y-2 rounded-xl bg-muted/50 p-3 text-xs"><button type="button" onClick={()=>copy(billingConfig.demoUpiId,'UPI ID')} className="flex w-full items-center justify-between gap-2 text-left"><span><span className="block text-[10px] uppercase text-muted-foreground">Demo UPI ID</span>{billingConfig.demoUpiId}</span><Copy className="h-3.5 w-3.5 text-primary"/></button><button type="button" onClick={()=>attempt&&copy(attempt.reference,'Payment reference')} className="flex w-full items-center justify-between gap-2 text-left"><span className="truncate"><span className="block text-[10px] uppercase text-muted-foreground">Payment reference</span>{attempt?.reference}</span><Copy className="h-3.5 w-3.5 shrink-0 text-primary"/></button></div>  <div className="mt-4 flex items-center gap-2 rounded-lg border border-primary/15 bg-mint p-3 text-xs">{busy?<LoaderCircle className="h-4 w-4 animate-spin text-primary"/>:status==='Payment Successful'?<CheckCircle2 className="h-4 w-4 text-primary"/>:<ShieldAlert className="h-4 w-4 text-primary"/>}<span><strong>{status}</strong> · Closing this modal does not confirm a payment.</span></div><div className="mt-3 flex flex-wrap gap-1.5">{['Awaiting Payment','Payment Processing','Payment Successful','Payment Failed','Payment Expired'].map(item=><span key={item} className={`rounded-full px-2 py-1 text-[9px] font-semibold ${status===item?'bg-primary text-primary-foreground':'bg-muted text-muted-foreground'}`}>{item.replace('Payment ','')}</span>)}</div><p className="mt-3 text-[11px] leading-5 text-muted-foreground">Scan using a UPI app for visual testing, then explicitly use the simulation below. Real verification requires a trusted server-side gateway webhook; this frontend cannot verify a real payment.</p><Button className="mt-5 w-full" onClick={simulate} disabled={busy||amount<=0||amount>invoice.outstanding||status==='Payment Successful'||status==='Payment Expired'}>{busy?<LoaderCircle className="h-4 w-4 animate-spin"/>:<CheckCircle2 className="h-4 w-4"/>}Simulate successful payment</Button></section></div>;
}
