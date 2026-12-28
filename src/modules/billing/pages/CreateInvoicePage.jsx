import { ArrowLeft } from 'lucide-react';
import { Link,useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { InvoiceForm } from '@/modules/billing/components/InvoiceForm';
import { useBillingStore } from '@/store/billingStore';
export default function CreateInvoicePage(){const create=useBillingStore(s=>s.createInvoice);const navigate=useNavigate();return <section className="page-enter space-y-6"><div className="flex items-start gap-3"><Button asChild variant="outline" size="icon"><Link to="/billing/invoices"><ArrowLeft className="h-4 w-4"/></Link></Button><div><h1 className="text-2xl font-bold sm:text-3xl">Create invoice</h1><p className="mt-1 text-sm text-muted-foreground">Generate a patient invoice from existing clinic records.</p></div></div><InvoiceForm onSubmit={async data=>{const item=create(data);navigate(`/billing/invoices/${item.id}`);}}/></section>;}
