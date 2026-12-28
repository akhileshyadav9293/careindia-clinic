import { ArrowLeft,FileSearch } from 'lucide-react';
import { format } from 'date-fns';
import { Link,useParams } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Card,CardContent } from '@/components/ui/Card';
import { ConsultationStatusBadge } from '@/modules/consultations/components/ConsultationStatusBadge';
import { useConsultationStore } from '@/store/consultationStore';
import { usePatientStore } from '@/modules/patients/store/patientStore';

export default function PatientConsultationHistoryPage(){
  const {patientId}=useParams();const patient=usePatientStore(s=>s.getPatientById(patientId));const allConsultations=useConsultationStore(s=>s.consultations);const consultations=allConsultations.filter(item=>item.patientId===patient?.id);
  return <section className="page-enter space-y-6"><div className="flex items-start gap-3"><Button asChild variant="outline" size="icon"><Link to={patient?`/patients/${patient.id}`:'/patients'}><ArrowLeft className="h-4 w-4"/></Link></Button><div><h1 className="text-2xl font-bold sm:text-3xl">{patient?.fullName||'Patient'} consultation history</h1><p className="mt-1 text-sm text-muted-foreground">Fictional clinical demonstration records linked to this patient.</p></div></div><Card><CardContent className="p-0">{consultations.length?<div className="divide-y divide-border">{[...consultations].sort((a,b)=>b.date.localeCompare(a.date)).map(item=><Link key={item.id} to={`/consultations/${item.id}`} className="grid gap-3 p-5 transition hover:bg-muted/40 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-center"><div><p className="font-semibold text-primary">{item.consultationId}</p><p className="text-xs text-muted-foreground">{format(new Date(`${item.date}T00:00:00`),'d MMM yyyy')}</p></div><p className="text-sm">{item.doctorName}</p><p className="text-sm text-muted-foreground">{item.primaryDiagnosis||'Draft clinical record'}</p><ConsultationStatusBadge status={item.status}/></Link>)}</div>:<div className="flex min-h-72 flex-col items-center justify-center text-center"><FileSearch className="h-9 w-9 text-primary/40"/><p className="mt-3 font-semibold">No consultation history</p></div>}</CardContent></Card></section>;
}
