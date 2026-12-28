import { Banknote, CircleDollarSign, FileCheck2, FileClock, Files, IndianRupee, Landmark, QrCode, ReceiptIndianRupee, WalletCards } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { rupee } from '@/modules/billing/utils/billingHelpers';

export function BillingStats({ stats }) {
  const cards = [
    ['Total Revenue', rupee.format(stats.revenue), IndianRupee],
    ["Today's Collection", rupee.format(stats.todayCollection), Banknote],
    ['Total Invoices', stats.totalInvoices, Files],
    ['Paid Invoices', stats.paidInvoices, FileCheck2],
    ['Partially Paid', stats.partialInvoices, FileClock],
    ['Unpaid / Overdue', stats.unpaidInvoices, WalletCards],
    ['Outstanding Dues', rupee.format(stats.outstanding), ReceiptIndianRupee],
    ['UPI QR Received', rupee.format(stats.qrPayments), QrCode],
    ['Cash Received', rupee.format(stats.cashPayments), CircleDollarSign],
    ['Online Received', rupee.format(stats.onlinePayments), Landmark],
  ];
  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-5">
      {cards.map(([label, value, Icon]) => (
        <Card key={label} className="transition-all hover:-translate-y-0.5 hover:border-primary/20">
          <CardContent className="p-4">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-mint text-primary"><Icon className="h-4 w-4" /></span>
            <p className="mt-3 text-[11px] text-muted-foreground">{label}</p>
            <p className="mt-1 truncate text-lg font-bold text-foreground">{value}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
