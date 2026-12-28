import { ChevronRight, UserRoundSearch } from 'lucide-react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';

const avatarColors = [
  'bg-mint text-primary',
  'bg-teal-100 text-teal-700',
  'bg-amber-100 text-amber-700',
  'bg-mint text-primary',
  'bg-light-green text-primary',
];

function initials(name) {
  return name.split(' ').map((part) => part[0]).slice(0, 2).join('');
}

export function RecentPatients({ patients }) {
  return (
    <Card className="min-w-0">
      <CardHeader className="gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <CardTitle>Recent patients</CardTitle>
          <CardDescription>Newest registrations at your clinic</CardDescription>
        </div>
        <Link
          to="/patients"
          className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-primary hover:text-primary/80"
        >
          View all <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </CardHeader>
      <CardContent className="p-0">
        {patients.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-y border-slate-100 bg-slate-50/70 text-[11px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-5 py-3 font-semibold">Patient</th>
                  <th className="px-4 py-3 font-semibold">Age / Gender</th>
                  <th className="px-4 py-3 font-semibold">Contact</th>
                  <th className="px-4 py-3 font-semibold">Registered</th>
                  <th className="px-5 py-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {patients.map((patient, index) => (
                  <tr key={patient.id} className="transition-colors hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${avatarColors[index % avatarColors.length]}`}>
                          {initials(patient.name)}
                        </span>
                        <div>
                          <p className="font-semibold text-foreground">{patient.name}</p>
                          <p className="mt-0.5 text-[11px] text-slate-400">{patient.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      {patient.age} yrs · {patient.gender}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">{patient.phone}</td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">
                      {format(new Date(patient.registeredAt), 'd MMM, h:mm a')}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Button asChild variant="ghost" size="sm">
                        <Link to={`/patients/${patient.id}`}>View profile</Link>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex min-h-56 flex-col items-center justify-center px-6 text-center">
            <UserRoundSearch className="h-8 w-8 text-primary/40" />
            <p className="mt-3 text-sm font-semibold text-foreground">No recent patients</p>
            <p className="mt-1 text-xs text-muted-foreground">New registrations will appear here.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
