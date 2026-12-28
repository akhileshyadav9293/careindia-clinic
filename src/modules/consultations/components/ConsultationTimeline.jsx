import { CheckCircle2, FilePenLine, Play } from 'lucide-react';
import { format } from 'date-fns';

export function ConsultationTimeline({ timeline = [] }) {
  return (
    <div className="space-y-4">
      {[...timeline].reverse().map((item) => {
        const Icon = item.type === 'completed' ? CheckCircle2 : item.type === 'draft' ? FilePenLine : Play;
        return (
          <div key={item.id} className="flex gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-mint text-primary">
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
