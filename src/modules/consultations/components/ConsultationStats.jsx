import { CalendarDays, CheckCircle2, ClipboardList, Clock3, FilePenLine } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';

export function ConsultationStats({ stats }) {
  const cards = [
    ['Total Consultations', stats.total, ClipboardList],
    ["Today's Consultations", stats.today, CalendarDays],
    ['In Progress', stats.inProgress, Clock3],
    ['Completed', stats.completed, CheckCircle2],
    ['Pending / Draft', stats.pending, FilePenLine],
  ];
  return <div className="grid grid-cols-2 gap-3 xl:grid-cols-5">{cards.map(([label,value,Icon]) => <Card key={label}><CardContent className="flex items-center gap-3 p-4"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-mint text-primary"><Icon className="h-4 w-4" /></span><div><p className="text-[11px] text-muted-foreground">{label}</p><p className="text-xl font-bold">{value}</p></div></CardContent></Card>)}</div>;
}
