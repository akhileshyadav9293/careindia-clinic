import { CalendarDays, Mail, Pencil, Phone, Stethoscope, UserCheck, UserX } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { DoctorAvatar } from './DoctorAvatar';
import { DoctorStatusBadge } from './DoctorStatusBadge';
import { useIsAdmin } from '@/hooks/usePermission';

const rupee = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

export function DoctorProfileHeader({ doctor, onStatusChange }) {
  const isAdmin = useIsAdmin();
  return (
    <Card className="overflow-hidden">
      <div className="bg-gradient-to-r from-dark-green via-primary to-teal p-5 text-white sm:p-7">
        <div className="flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <DoctorAvatar doctor={doctor} size="lg" className="ring-4 ring-white/20" />
            <div>
              <div className="flex flex-wrap items-center gap-2"><h1 className="text-2xl font-bold sm:text-3xl">{doctor.fullName}</h1><DoctorStatusBadge status={doctor.status} /></div>
              <p className="mt-1 text-sm font-medium text-cyan-100">{doctor.doctorId}</p>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-cyan-50/90"><span className="inline-flex items-center gap-1.5"><Stethoscope className="h-3.5 w-3.5" />{doctor.specialization}</span><span>{doctor.qualification}</span><span>{doctor.experience} years experience</span></div>
            </div>
          </div>
          <div className="flex flex-col gap-2 min-[420px]:flex-row">
            {isAdmin && <Button asChild variant="outline" className="border-white/30 bg-white/10 text-white hover:bg-white/20"><Link to={`/doctors/${doctor.id}/edit`}><Pencil className="h-4 w-4" />Edit profile</Link></Button>}
            <Button asChild className="bg-white text-primary hover:bg-mint"><Link to={`/doctors/${doctor.id}/schedule`}><CalendarDays className="h-4 w-4" />View schedule</Link></Button>
          </div>
        </div>
      </div>
      <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground"><a href={`tel:${doctor.mobile.replace(/\s/g, '')}`} className="flex items-center gap-2 hover:text-primary"><Phone className="h-4 w-4" />{doctor.mobile}</a>{doctor.email && <a href={`mailto:${doctor.email}`} className="flex items-center gap-2 hover:text-primary"><Mail className="h-4 w-4" />{doctor.email}</a>}<span className="font-semibold text-foreground">{rupee.format(doctor.consultationFee)} consultation</span></div>
        {isAdmin && <Button variant="outline" size="sm" onClick={() => onStatusChange(doctor.status === 'Active' ? 'Inactive' : 'Active')}>{doctor.status === 'Active' ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}Mark {doctor.status === 'Active' ? 'inactive' : 'active'}</Button>}
      </CardContent>
    </Card>
  );
}
