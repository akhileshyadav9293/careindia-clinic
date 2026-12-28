import { useState } from 'react';
import { ArrowLeft,LockKeyhole } from 'lucide-react';
import { Link,useParams } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConsultationWorkspace } from '@/modules/consultations/components/ConsultationWorkspace';
import { useConsultationStore } from '@/store/consultationStore';

export default function EditConsultationPage(){
  const {id}=useParams();const consultation=useConsultationStore(s=>s.getConsultationById(id));const store=useConsultationStore();const [override,setOverride]=useState(false);
  if(!consultation)return <Card className="page-enter flex min-h-96 flex-col items-center justify-center"><h1 className="text-xl font-bold">Consultation not found</h1><Button asChild className="mt-5"><Link to="/consultations">Back</Link></Button></Card>;
  if(consultation.status==='Completed'&&!override)return <Card className="page-enter flex min-h-96 flex-col items-center justify-center text-center"><LockKeyhole className="h-10 w-10 text-primary/40"/><h1 className="mt-4 text-xl font-bold">Finalized consultation</h1><p className="mt-2 max-w-md text-sm text-muted-foreground">Completed clinical records are read-only. Administrator override will add an audit entry.</p><div className="mt-5 flex gap-2"><Button asChild variant="outline"><Link to={`/consultations/${consultation.id}`}>View record</Link></Button><Button onClick={()=>{if(window.confirm('Authorize demo administrator override and create an audit entry?'))setOverride(true);}}>Authorize demo edit</Button></div></Card>;
  return <section className="page-enter space-y-6"><div className="flex items-start gap-3"><Button asChild variant="outline" size="icon"><Link to={`/consultations/${consultation.id}`}><ArrowLeft className="h-4 w-4"/></Link></Button><div><h1 className="text-2xl font-bold sm:text-3xl">Consultation workspace</h1><p className="mt-1 text-sm text-muted-foreground">{consultation.consultationId} · {consultation.patientName}{override?' · Authorized demo override':''}</p></div></div>{override&&<p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-700">Administrative demo override is active. Changes will be audited.</p>}<ConsultationWorkspace consultation={consultation} onDraft={(data)=>store.saveDraft(consultation.id,data)} onComplete={(data)=>store.completeConsultation(consultation.id,{...data},override)}/></section>;
}
