import { Quote, Star } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';

const reviews = [
  { name: 'A. Sharma', rating: 5, text: 'Explained everything clearly and made the consultation feel unhurried.', date: '2 weeks ago' },
  { name: 'M. Iyer', rating: 5, text: 'Professional, attentive and very practical with follow-up guidance.', date: '1 month ago' },
  { name: 'R. Mehta', rating: 4, text: 'Helpful discussion and a well-organized visit.', date: '1 month ago' },
];

export function DoctorReviews() {
  return (
    <Card>
      <CardHeader><CardTitle>Patient reviews</CardTitle><CardDescription>Fictional demonstration reviews, not real patient feedback.</CardDescription></CardHeader>
      <CardContent className="grid gap-4 md:grid-cols-3">
        {reviews.map((review) => <article key={review.name} className="relative rounded-xl border border-border bg-muted/30 p-5"><Quote className="absolute right-4 top-4 h-6 w-6 text-primary/15" /><div className="flex gap-0.5">{Array.from({ length: 5 }).map((_, index) => <Star key={index} className={`h-3.5 w-3.5 ${index < review.rating ? 'fill-warning text-warning' : 'text-slate-300'}`} />)}</div><p className="mt-4 text-sm leading-6 text-muted-foreground">&ldquo;{review.text}&rdquo;</p><div className="mt-4 border-t border-border pt-3"><p className="text-xs font-semibold text-foreground">{review.name}</p><p className="mt-0.5 text-[11px] text-slate-400">{review.date}</p></div></article>)}
      </CardContent>
    </Card>
  );
}
