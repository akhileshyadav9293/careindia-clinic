import { useMemo,useState } from 'react';
import { addDays,addMonths,addWeeks,format,subDays,subMonths,subWeeks } from 'date-fns';
import { ArrowLeft,ChevronLeft,ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Card,CardContent } from '@/components/ui/Card';
import { Select } from '@/components/ui/Select';
import { AppointmentCalendar } from '@/modules/appointments/components/AppointmentCalendar';
import { useAppointmentStore } from '@/store/appointmentStore';
import { useDoctorStore } from '@/store/doctorStore';
import { usePermission } from '@/hooks/usePermission';

export default function AppointmentCalendarPage(){
  const [view,setView]=useState('Month'); const [date,setDate]=useState(new Date()); const appointments=useAppointmentStore((state)=>state.appointments); const filters=useAppointmentStore((state)=>state.calendarFilters); const setFilter=useAppointmentStore((state)=>state.setCalendarFilter); const doctors=useDoctorStore((state)=>state.doctors);
  const specializations=[...new Set(doctors.map((item)=>item.specialization))];
  const canCreate = usePermission('appointments.create');
  const filtered=useMemo(()=>appointments.filter((item)=>(!filters.doctorId||item.doctorId===filters.doctorId)&&(!filters.specialization||item.specialization===filters.specialization)&&(!filters.status||item.status===filters.status)),[appointments,filters]);
  const move=(direction)=>{if(view==='Month')setDate(direction>0?addMonths(date,1):subMonths(date,1));else if(view==='Week')setDate(direction>0?addWeeks(date,1):subWeeks(date,1));else setDate(direction>0?addDays(date,1):subDays(date,1));};
  return <section className="page-enter space-y-6"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start"><div className="flex items-start gap-3"><Button asChild variant="outline" size="icon"><Link to="/appointments"><ArrowLeft className="h-4 w-4"/></Link></Button><div><h1 className="text-2xl font-bold sm:text-3xl">Appointment calendar</h1><p className="mt-1 text-sm text-muted-foreground">Coordinate clinic visits across month, week and day views.</p></div></div>{canCreate && <Button asChild><Link to="/appointments/new">Book appointment</Link></Button>}</div>
    <Card><CardContent className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between"><div className="flex items-center gap-2"><Button variant="outline" size="icon" onClick={()=>move(-1)} aria-label="Previous period"><ChevronLeft className="h-4 w-4"/></Button><Button variant="outline" size="sm" onClick={()=>setDate(new Date())}>Today</Button><Button variant="outline" size="icon" onClick={()=>move(1)} aria-label="Next period"><ChevronRight className="h-4 w-4"/></Button><p className="ml-2 min-w-40 text-sm font-bold">{format(date,view==='Month'?'MMMM yyyy':'d MMM yyyy')}</p></div><div className="flex flex-wrap gap-2">{['Month','Week','Day'].map((item)=><Button key={item} size="sm" variant={view===item?'default':'outline'} onClick={()=>setView(item)}>{item}</Button>)}</div><div className="grid gap-2 sm:grid-cols-3"><Select value={filters.doctorId} onChange={(event)=>setFilter('doctorId',event.target.value)} aria-label="Calendar doctor"><option value="">All doctors</option>{doctors.map((doctor)=><option key={doctor.id} value={doctor.id}>{doctor.fullName}</option>)}</Select><Select value={filters.specialization} onChange={(event)=>setFilter('specialization',event.target.value)} aria-label="Calendar specialization"><option value="">All specializations</option>{specializations.map((item)=><option key={item}>{item}</option>)}</Select><Select value={filters.status} onChange={(event)=>setFilter('status',event.target.value)} aria-label="Calendar status"><option value="">All statuses</option>{['Scheduled','Confirmed','Checked-in','In Consultation','Completed','Cancelled','No-show'].map((item)=><option key={item}>{item}</option>)}</Select></div></CardContent></Card>
    <div className="overflow-x-auto"><AppointmentCalendar view={view} date={date} appointments={filtered}/></div>
  </section>;
}
