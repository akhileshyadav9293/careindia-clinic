import {
  Banknote,
  CircleDollarSign,
  FileCheck2,
  FileClock,
  Files,
  IndianRupee,
  Landmark,
  QrCode,
  ReceiptIndianRupee,
  WalletCards,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { rupee } from '@/modules/billing/utils/billingHelpers';
import { cn } from '@/utils/cn';

export function BillingStats({ stats }) {
  const cards = [
    ['Total Revenue', rupee.format(stats.revenue), IndianRupee, 'bg-gradient-to-br from-[#0B5261] to-[#17A2B8] text-white shadow-lg shadow-cyan-900/20', 'from-cyan-500/15 to-transparent'],
    ["Today's Collection", rupee.format(stats.todayCollection), Banknote, 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25', 'from-emerald-500/15 to-transparent'],
    ['Total Invoices', stats.totalInvoices, Files, 'bg-gradient-to-br from-sky-500 to-cyan-500 text-white shadow-lg shadow-sky-500/25', 'from-sky-500/15 to-transparent'],
    ['Paid Invoices', stats.paidInvoices, FileCheck2, 'bg-gradient-to-br from-teal-500 to-emerald-500 text-white shadow-lg shadow-teal-500/25', 'from-teal-500/15 to-transparent'],
    ['Partially Paid', stats.partialInvoices, FileClock, 'bg-gradient-to-br from-amber-500 to-yellow-500 text-white shadow-lg shadow-amber-500/25', 'from-amber-500/15 to-transparent'],
    ['Unpaid / Overdue', stats.unpaidInvoices, WalletCards, 'bg-gradient-to-br from-rose-500 to-red-500 text-white shadow-lg shadow-rose-500/25', 'from-rose-500/15 to-transparent'],
    ['Outstanding Dues', rupee.format(stats.outstanding), ReceiptIndianRupee, 'bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-lg shadow-orange-500/25', 'from-orange-500/15 to-transparent'],
    ['UPI QR Received', rupee.format(stats.qrPayments), QrCode, 'bg-gradient-to-br from-cyan-600 to-sky-500 text-white shadow-lg shadow-cyan-500/25', 'from-cyan-500/15 to-transparent'],
    ['Cash Received', rupee.format(stats.cashPayments), CircleDollarSign, 'bg-gradient-to-br from-emerald-600 to-green-500 text-white shadow-lg shadow-emerald-500/25', 'from-emerald-500/15 to-transparent'],
    ['Online Received', rupee.format(stats.onlinePayments), Landmark, 'bg-gradient-to-br from-indigo-500 to-sky-500 text-white shadow-lg shadow-indigo-500/25', 'from-indigo-500/15 to-transparent'],
  ];

  return (
    <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-5">
      {cards.map(([label, value, Icon, squircle, aura]) => (
        <Card key={label} variant="interactive" className="group">
          <div
            className={cn(
              'pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-gradient-to-br opacity-75 blur-2xl transition-transform duration-500 group-hover:scale-125',
              aura,
            )}
            aria-hidden="true"
          />
          <CardContent className="relative p-4">
            <span
              className={cn(
                'flex h-10 w-10 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3',
                squircle,
              )}
            >
              <Icon className="h-[18px] w-[18px]" />
            </span>
            <p className="mt-3.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/85">
              {label}
            </p>
            <p className="mt-1 truncate text-lg font-extrabold tracking-tight text-foreground tabular-nums">
              {value}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
