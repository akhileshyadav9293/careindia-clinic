import { BellRing, CheckCircle2, FileText, QrCode, ReceiptIndianRupee } from 'lucide-react';
import { format } from 'date-fns';

const icons = {
  created: FileText,
  qr: QrCode,
  'payment-attempt': QrCode,
  payment: CheckCircle2,
  receipt: ReceiptIndianRupee,
  paid: CheckCircle2,
  issued: FileText,
  cancelled: FileText,
  notification: BellRing,
};

export function PaymentTimeline({ activities = [] }) {
  return (
    <div className="space-y-4">
      {[...activities].reverse().map((item) => {
        const Icon = icons[item.type] || FileText;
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
