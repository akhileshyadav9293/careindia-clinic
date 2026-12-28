import { Activity, Stethoscope, UserCheck, UserX } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';

export function DoctorStats({ stats }) {
  const cards = [
    { label: 'Total Doctors', value: stats.total, icon: Stethoscope, tone: 'bg-mint text-primary' },
    { label: 'Active Doctors', value: stats.active, icon: UserCheck, tone: 'bg-mint text-primary' },
    { label: 'Inactive Doctors', value: stats.inactive, icon: UserX, tone: 'bg-muted text-muted-foreground' },
    { label: 'Available Today', value: stats.availableToday, icon: Activity, tone: 'bg-teal-50 text-primary' },
  ];
  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {cards.map(({ label, value, icon: Icon, tone }) => (
        <Card key={label} className="transition-all hover:-translate-y-0.5 hover:border-primary/20">
          <CardContent className="flex items-center gap-3 p-4 sm:p-5">
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tone}`}><Icon className="h-[18px] w-[18px]" /></span>
            <div className="min-w-0"><p className="truncate text-[11px] font-medium text-muted-foreground sm:text-xs">{label}</p><p className="mt-0.5 text-xl font-bold text-foreground sm:text-2xl">{value}</p></div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
