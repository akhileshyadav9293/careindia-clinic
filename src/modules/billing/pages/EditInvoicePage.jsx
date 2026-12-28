import { ArrowLeft } from 'lucide-react';
import { Link,useNavigate,useParams } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { InvoiceForm } from '@/modules/billing/components/InvoiceForm';
import { useBillingStore } from '@/store/billingStore';
export default function EditInvoicePage(){const {id}=useParams();const invoice=useBillingStore(s=>s.getInvoiceById(id));const update=useBillingStore(s=>s.updateInvoice);const navigate=useNavigate();if(!invoice||invoice.status!=='Draft')return <Card className="page-enter min-h-96 p-8 text-center"><h1 className="text-xl font-bold">Only draft invoices can be edited</h1><Button asChild className="mt-5"><Link to={`/billing/invoices/${id}`}>View invoice</Link></Button></Card>;return <section className="page-enter space-y-6"><div className="flex items-start gap-3"><Button asChild variant="outline" size="icon"><Link to={`/billing/invoices/${invoice.id}`}><ArrowLeft className="h-4 w-4"/></Link></Button><div><h1 className="text-2xl font-bold sm:text-3xl">Edit draft invoice</h1><p className="mt-1 text-sm text-muted-foreground">{invoice.invoiceId}</p></div></div><InvoiceForm invoice={invoice} onSubmit={data=>{update(invoice.id,data);navigate(`/billing/invoices/${invoice.id}`);}}/></section>;}
