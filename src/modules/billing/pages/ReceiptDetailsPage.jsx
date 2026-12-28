import { ArrowLeft,Download,Printer } from 'lucide-react';
import { Link,useParams } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ReceiptTemplate } from '@/modules/billing/components/ReceiptTemplate';
import { downloadReceiptPdf } from '@/modules/billing/services/billingPdfService';
import { useBillingStore } from '@/store/billingStore';
export default function ReceiptDetailsPage(){const {id}=useParams();const receipt=useBillingStore(s=>s.receipts.find(x=>x.id===id||x.receiptId===id));if(!receipt)return <Card className="min-h-96 p-8 text-center"><h1 className="text-xl font-bold">Receipt not found</h1></Card>;return <section className="page-enter space-y-5"><div className="flex justify-between gap-3 print:hidden"><Button asChild variant="outline"><Link to={`/billing/invoices/${receipt.invoiceId}`}><ArrowLeft className="h-4 w-4"/>Invoice</Link></Button><div className="flex gap-2"><Button variant="outline" onClick={()=>window.print()}><Printer className="h-4 w-4"/>Print</Button><Button onClick={()=>downloadReceiptPdf(receipt)}><Download className="h-4 w-4"/>Download PDF</Button></div></div><ReceiptTemplate receipt={receipt}/></section>;}
