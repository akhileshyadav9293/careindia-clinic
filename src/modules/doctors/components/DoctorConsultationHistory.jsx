import { format } from 'date-fns';
import { Link } from 'react-router-dom';
import { Card,CardContent,CardDescription,CardHeader,CardTitle } from '@/components/ui/Card';
import { ConsultationStatusBadge } from '@/modules/consultations/components/ConsultationStatusBadge';
import { useConsultationStore } from '@/store/consultationStore';

export function DoctorConsultationHistory({ doctor }) {
  const allConsultations=useConsultationStore((state)=>state.consultations);
  const consultations=allConsultations.filter((item)=>item.doctorId===doctor.id);
  return <Card><CardHeader><CardTitle>Recent consultations</CardTitle><CardDescription>Fictional clinical demonstration records for this doctor.</CardDescription></CardHeader><CardContent className="p-0">{consultations.length?<div className="divide-y divide-border">{consultations.slice(0,8).map((item)=><Link key={item.id} to={`/consultations/${item.id}`} className="grid gap-3 px-5 py-4 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-center"><div><p className="text-sm font-semibold text-primary">{item.consultationId}</p><p className="text-xs text-muted-foreground">{format(new Date(`${item.date}T00:00:00`),'d MMM yyyy')}</p></div><p className="text-sm font-medium">{item.patientName}</p><p className="text-sm text-muted-foreground">{item.primaryDiagnosis||'Draft clinical record'}</p><ConsultationStatusBadge status={item.status}/></Link>)}</div>:<div className="flex min-h-48 items-center justify-center text-sm text-muted-foreground">No consultation records.</div>}</CardContent></Card>;
}
