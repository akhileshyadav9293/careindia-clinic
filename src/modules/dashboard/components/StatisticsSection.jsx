import { StatCard } from './StatCard';
import { usePermission } from '@/hooks/usePermission';

export function StatisticsSection({ stats }) {
  const canViewBilling = usePermission('billing.view');
  const visibleStats = canViewBilling
    ? stats
    : stats.filter((stat) => stat.id !== 'collection');

  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Clinic statistics">
      {visibleStats.map((stat) => (
        <StatCard key={stat.id} stat={stat} />
      ))}
    </section>
  );
}
