import { CalendarCheck2, Clock3, MessageSquare, RefreshCw, XCircle } from 'lucide-react';
import { format } from 'date-fns';

const icons = {
  created: CalendarCheck2,
  status: Clock3,
  rescheduled: RefreshCw,
  cancelled: XCircle,
  updated: RefreshCw,
  sms: MessageSquare,
};

export function AppointmentActivityTimeline({ activities = [] }) {
  return (
    <div className="relative space-y-5 before:absolute before:bottom-3 before:left-[17px] before:top-3 before:w-px before:bg-border">
      {[...activities].reverse().map((item) => {
        const Icon = icons[item.type] || Clock3;
        return (
          <div key={item.id} className="relative flex gap-3">
            <span className="z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-mint text-primary ring-4 ring-card">
              <Icon className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold">{item.description}</p>
              <p className="mt-1 text-[11px] text-muted-foreground">
                {format(new Date(item.timestamp), 'd MMM yyyy, h:mm a')}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
