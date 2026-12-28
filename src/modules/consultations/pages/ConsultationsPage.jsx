import { useEffect,useMemo,useState } from 'react';
import { Plus } from 'lucide-react';
import { Link,useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useShallow } from 'zustand/react/shallow';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PaginatedSlide } from '@/components/ui/PaginatedSlide';
import { ConsultationFilters } from '@/modules/consultations/components/ConsultationFilters';
import { ConsultationStats } from '@/modules/consultations/components/ConsultationStats';
import { ConsultationTable } from '@/modules/consultations/components/ConsultationTable';
import { PatientPagination } from '@/modules/patients/components/PatientPagination';
import { usePatientStore } from '@/modules/patients/store/patientStore';
import { selectConsultationStats,useConsultationStore } from '@/store/consultationStore';
import { useDoctorStore } from '@/store/doctorStore';
import { useIsAdmin } from '@/hooks/usePermission';

const initial={query:'',date:'',fromDate:'',toDate:'',doctorId:'',patientId:'',status:'',specialization:''};

export default function ConsultationsPage(){
  const consultations=useConsultationStore((s)=>s.consultations);const stats=useConsultationStore(useShallow(selectConsultationStats));const continueConsultation=useConsultationStore((s)=>s.continueConsultation);const complete=useConsultationStore((s)=>s.completeConsultation);const patients=usePatientStore((s)=>s.patients);const doctors=useDoctorStore((s)=>s.doctors);const navigate=useNavigate();
  const isAdmin=useIsAdmin();
  const [filters,setFilters]=useState(initial);const [sort,setSort]=useState({key:'date',direction:'desc'});const [page,setPage]=useState(1);const [pageSize,setPageSize]=useState(10);
  const filtered=useMemo(()=>consultations.filter((item)=>{const q=filters.query.toLowerCase();return(!q||[item.consultationId,item.appointmentCode,item.patientName,item.patientCode,item.doctorName].some(v=>v.toLowerCase().includes(q)))&&(!filters.date||item.date===filters.date)&&(!filters.fromDate||item.date>=filters.fromDate)&&(!filters.toDate||item.date<=filters.toDate)&&(!filters.doctorId||item.doctorId===filters.doctorId)&&(!filters.patientId||item.patientId===filters.patientId)&&(!filters.status||item.status===filters.status)&&(!filters.specialization||item.specialization===filters.specialization);}).sort((a,b)=>{const r=String(a[sort.key]).localeCompare(String(b[sort.key]),undefined,{numeric:true});return sort.direction==='asc'?r:-r;}),[consultations,filters,sort]);
  const pages=Math.max(1,Math.ceil(filtered.length/pageSize));useEffect(()=>{if(page>pages)setPage(pages);},[page,pages]);
  return <section className="page-enter space-y-6"><div className="flex flex-col justify-between gap-4 sm:flex-row"><div><h1 className="text-2xl font-bold sm:text-3xl">Consultations</h1><p className="mt-1 text-sm text-muted-foreground">Document patient visits and manage clinical workflows.</p></div>{isAdmin&&<Button asChild><Link to="/consultations/new"><Plus className="h-4 w-4"/>Start consultation</Link></Button>}</div><ConsultationStats stats={stats}/><Card className="overflow-hidden"><div className="border-b border-border p-4 sm:p-5"><ConsultationFilters filters={filters} doctors={doctors} patients={patients} specializations={[...new Set(doctors.map(d=>d.specialization))]} count={filtered.length} onChange={(key,value)=>{setFilters(c=>({...c,[key]:value}));setPage(1);}} onClear={()=>{setFilters(initial);setPage(1);}}/></div><PaginatedSlide page={page}><ConsultationTable consultations={filtered.slice((page-1)*pageSize,page*pageSize)} sort={sort} onSort={(key)=>setSort(c=>({key,direction:c.key===key&&c.direction==='asc'?'desc':'asc'}))} onContinue={(item)=>{try{continueConsultation(item.id);navigate(`/consultations/${item.id}/edit`);}catch(error){toast.error(error.message);}}} onComplete={(item)=>{try{complete(item.id,item);toast.success('Consultation completed');}catch(error){toast.error(error.message);}}}/></PaginatedSlide><PatientPagination page={page} pageSize={pageSize} total={filtered.length} onPageChange={setPage} onPageSizeChange={(size)=>{setPageSize(size);setPage(1);}}/></Card></section>;
}
