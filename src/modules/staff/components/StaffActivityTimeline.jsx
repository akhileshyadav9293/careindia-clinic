import { Activity, CalendarDays, CreditCard, KeyRound, LogIn, ReceiptText, UserPlus } from 'lucide-react';
import { format } from 'date-fns';

const categoryIcons = {
  auth: LogIn,
  patient: UserPlus,
  appointment: CalendarDays,
  billing: CreditCard,
  expense: ReceiptText,
  permission: KeyRound,
  staff: Activity,
};

export function StaffActivityTimeline({ logs = [] }) {
  if (!logs.length) {
    return (
      <p className="py-10 text-center text-sm text-muted-foreground">
        No activity recorded for this staff member yet.
      </p>
    );
  }

  return (
    <div className="relative space-y-4 before:absolute before:bottom-3 before:left-[17px] before:top-3 before:w-px before:bg-border">
      {logs.map((item) => {
        const Icon = categoryIcons[item.category] || Activity;
        return (
          <div key={item.id} className="relative flex gap-3">
            <span className="z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-mint text-primary ring-4 ring-card">
              <Icon className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-foreground">{item.action}</p>
              {item.detail && <p className="mt-0.5 text-xs text-muted-foreground">{item.detail}</p>}
              <p className="mt-1 text-[11px] text-slate-400">
                {format(new Date(item.timestamp), 'd MMM yyyy, h:mm a')}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
