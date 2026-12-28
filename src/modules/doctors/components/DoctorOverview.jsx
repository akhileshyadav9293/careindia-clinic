import { BadgeCheck, BriefcaseMedical, Languages, MapPin, UserRound } from 'lucide-react';
import { format } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';

function Detail({ label, value }) {
  return <div><dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{label}</dt><dd className="mt-1 text-sm leading-6 text-foreground">{value || 'Not recorded'}</dd></div>;
}

function InfoCard({ title, icon: Icon, children }) {
  return <Card><CardHeader className="pb-4"><div className="flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-mint text-primary"><Icon className="h-4 w-4" /></span><CardTitle className="text-base">{title}</CardTitle></div></CardHeader><CardContent>{children}</CardContent></Card>;
}

export function DoctorOverview({ doctor }) {
  return (
    <div className="grid gap-5 xl:grid-cols-3">
      <InfoCard title="Professional information" icon={BriefcaseMedical}><dl className="grid grid-cols-2 gap-5"><Detail label="Specialization" value={doctor.specialization} /><Detail label="Experience" value={`${doctor.experience} years`} /><Detail label="Qualification" value={doctor.qualification} /><Detail label="Previous clinic" value={doctor.previousClinic} /><Detail label="Consultation duration" value={`${doctor.consultationDuration} minutes`} /></dl></InfoCard>
      <InfoCard title="Personal information" icon={UserRound}><dl className="space-y-5"><Detail label="Date of birth" value={format(new Date(`${doctor.dateOfBirth}T00:00:00`), 'd MMM yyyy')} /><Detail label="Gender" value={doctor.gender} /><Detail label="Joined clinic" value={format(new Date(doctor.joinedAt), 'd MMM yyyy')} /></dl></InfoCard>
      <InfoCard title="Contact details" icon={MapPin}><dl className="space-y-5"><Detail label="Mobile" value={doctor.mobile} /><Detail label="Email" value={doctor.email} /><Detail label="Address" value={`${doctor.address}, ${doctor.city}, ${doctor.state} ${doctor.pincode}`} /></dl></InfoCard>
      <InfoCard title="Registration" icon={BadgeCheck}><dl className="space-y-5"><Detail label="Registration number" value={doctor.registrationNumber} /><Detail label="Registration council" value={doctor.registrationCouncil} /></dl></InfoCard>
      <Card className="xl:col-span-2"><CardHeader><div className="flex items-center gap-2"><Languages className="h-5 w-5 text-primary" /><CardTitle className="text-base">Professional bio & languages</CardTitle></div></CardHeader><CardContent><p className="text-sm leading-7 text-muted-foreground">{doctor.bio || 'No professional bio has been added.'}</p><p className="mt-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Languages</p><div className="mt-2 flex flex-wrap gap-2">{doctor.languages.split(',').map((language) => <span key={language.trim()} className="rounded-full bg-mint px-3 py-1 text-xs font-medium text-primary">{language.trim()}</span>)}</div></CardContent></Card>
    </div>
  );
}
