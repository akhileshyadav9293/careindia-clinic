import { CalendarCheck2, CalendarDays, CircleDollarSign, FileText, UserPlus } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';

const activityTypes = {
  patient: { icon: UserPlus, tone: 'bg-mint text-primary' },
  appointment: { icon: CalendarDays, tone: 'bg-teal-50 text-primary' },
  completed: { icon: CalendarCheck2, tone: 'bg-mint text-primary' },
  invoice: { icon: FileText, tone: 'bg-amber-50 text-warning' },
  payment: { icon: CircleDollarSign, tone: 'bg-mint text-primary' },
};

export function RecentActivities({ activities }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent activity</CardTitle>
        <CardDescription>Latest updates across your clinic</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="relative space-y-5 before:absolute before:bottom-4 before:left-[17px] before:top-4 before:w-px before:bg-slate-200">
          {activities.map((activity) => {
            const activityType = activityTypes[activity.type] || activityTypes.appointment;
            const Icon = activityType.icon;

            return (
              <div key={activity.id} className="relative flex gap-3">
                <span className={`z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ring-4 ring-white ${activityType.tone}`}>
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 pt-0.5">
                  <p className="text-sm font-semibold text-foreground">{activity.title}</p>
                  <p className="mt-0.5 text-xs leading-5 text-muted-foreground">{activity.description}</p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    {formatDistanceToNow(new Date(activity.time), { addSuffix: true })}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
