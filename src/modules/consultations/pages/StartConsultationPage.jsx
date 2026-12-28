import { useEffect,useState } from 'react';
import { ArrowLeft,CalendarClock,Play } from 'lucide-react';
import { format } from 'date-fns';
import { Link,useNavigate,useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card,CardContent,CardHeader,CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { consultationService } from '@/modules/consultations/services/consultationService';
import { useConsultationStore } from '@/store/consultationStore';

export default function StartConsultationPage(){
  const [query,setQuery]=useState('');const [params]=useSearchParams();const [selected,setSelected]=useState(params.get('appointmentId')||'');const navigate=useNavigate();const start=useConsultationStore(s=>s.startConsultation);
  const eligible=consultationService.getEligibleAppointments();const filtered=eligible.filter(a=>!query||[a.appointmentId,a.patientName,a.patientCode,a.doctorName].some(v=>v.toLowerCase().includes(query.toLowerCase())));
  useEffect(()=>{if(params.get('appointmentId')&&!eligible.some(a=>a.id===params.get('appointmentId')))setSelected('');},[eligible,params]);
  const begin=()=>{try{const record=start(selected);toast.success('Consultation started');navigate(`/consultations/${record.id}/edit`);}catch(error){toast.error(error.message);}};
  return <section className="page-enter space-y-6"><div className="flex items-start gap-3"><Button asChild variant="outline" size="icon"><Link to="/consultations"><ArrowLeft className="h-4 w-4"/></Link></Button><div><h1 className="text-2xl font-bold sm:text-3xl">Start consultation</h1><p className="mt-1 text-sm text-muted-foreground">Choose a confirmed or checked-in appointment. Duplicate active consultations are blocked.</p></div></div><Card><CardHeader><CardTitle className="text-base">Eligible appointments</CardTitle></CardHeader><CardContent><Input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search appointment, patient or doctor"/><div className="mt-4 grid gap-3 lg:grid-cols-2">{filtered.length?filtered.map(a=><button key={a.id} type="button" onClick={()=>setSelected(a.id)} className={`rounded-xl border p-4 text-left transition ${selected===a.id?'border-primary bg-mint':'border-border hover:border-primary/30'}`}><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-bold text-primary">{a.appointmentId}</p><p className="mt-1 font-semibold">{a.patientName}</p><p className="text-xs text-muted-foreground">{a.patientCode} · {a.doctorName}</p></div><span className="rounded-full bg-mint px-2 py-1 text-[10px] font-semibold text-primary">{a.status}</span></div><p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground"><CalendarClock className="h-3.5 w-3.5"/>{format(new Date(`${a.date}T00:00:00`),'d MMM yyyy')} · {a.startTime}</p></button>):<div className="col-span-full py-12 text-center text-sm text-muted-foreground">No eligible appointments are available.</div>}</div><div className="mt-6 flex justify-end"><Button disabled={!selected} onClick={begin}><Play className="h-4 w-4"/>Start selected consultation</Button></div></CardContent></Card></section>;
}
