import { ArrowLeft,Printer,UserRound,FilePenLine } from 'lucide-react';
import { Link,useParams } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Card,CardContent,CardHeader,CardTitle } from '@/components/ui/Card';
import { ConsultationStatusBadge } from '@/modules/consultations/components/ConsultationStatusBadge';
import { ConsultationSummary } from '@/modules/consultations/components/ConsultationSummary';
import { ConsultationTimeline } from '@/modules/consultations/components/ConsultationTimeline';
import { useConsultationStore } from '@/store/consultationStore';
import { usePatientStore } from '@/modules/patients/store/patientStore';
import { useDoctorStore } from '@/store/doctorStore';
import { useIsAdmin } from '@/hooks/usePermission';

export default function ConsultationDetailsPage(){
  const {id}=useParams();const consultation=useConsultationStore(s=>s.getConsultationById(id));const patient=usePatientStore(s=>consultation?s.getPatientById(consultation.patientId):null);const doctor=useDoctorStore(s=>consultation?s.getDoctorById(consultation.doctorId):null);
  const isAdmin=useIsAdmin();
  if(!consultation)return <Card className="page-enter flex min-h-96 flex-col items-center justify-center"><h1 className="text-xl font-bold">Consultation not found</h1><Button asChild className="mt-5"><Link to="/consultations">Back to consultations</Link></Button></Card>;
  return <section className="page-enter space-y-6"><div className="print:hidden"><div className="flex flex-col justify-between gap-4 sm:flex-row"><div className="flex items-start gap-3"><Button asChild variant="outline" size="icon"><Link to="/consultations"><ArrowLeft className="h-4 w-4"/></Link></Button><div><div className="flex flex-wrap items-center gap-2"><h1 className="text-2xl font-bold sm:text-3xl">{consultation.consultationId}</h1><ConsultationStatusBadge status={consultation.status}/></div><p className="mt-1 text-sm text-muted-foreground">{consultation.patientName} · {consultation.doctorName}</p></div></div><div className="flex flex-wrap gap-2">{consultation.status==='Completed'&&<span className="inline-flex items-center rounded-full bg-mint px-3 py-2 text-xs font-semibold text-primary">Finalized demo record</span>}<Button variant="outline" onClick={()=>window.print()}><Printer className="h-4 w-4"/>Print summary</Button><Button asChild variant="outline"><Link to={`/patients/${consultation.patientId}`}><UserRound className="h-4 w-4"/>Patient profile</Link></Button>{isAdmin&&<Button asChild><Link to={`/consultations/${consultation.id}/edit`}><FilePenLine className="h-4 w-4"/>{consultation.status==='Completed'?'Admin edit':'Edit consultation'}</Link></Button>}</div></div></div><p className="rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground print:hidden">Fictional clinical demonstration record. This summary is not medical advice or an authoritative patient record.</p><div className="print:hidden"><Card><CardHeader><CardTitle className="text-base">Consultation timeline</CardTitle></CardHeader><CardContent><ConsultationTimeline timeline={consultation.timeline}/></CardContent></Card></div><ConsultationSummary consultation={consultation} patient={patient} doctor={doctor}/></section>;
}
