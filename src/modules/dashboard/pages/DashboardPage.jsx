import { useAuthStore } from '@/store/authStore';
import { AppointmentChart } from '@/modules/dashboard/components/AppointmentChart';
import { AppointmentStatusChart } from '@/modules/dashboard/components/AppointmentStatusChart';
import { DashboardSkeleton } from '@/modules/dashboard/components/DashboardSkeleton';
import { QuickActions } from '@/modules/dashboard/components/QuickActions';
import { RecentActivities } from '@/modules/dashboard/components/RecentActivities';
import { RecentPatients } from '@/modules/dashboard/components/RecentPatients';
import { RevenueChart } from '@/modules/dashboard/components/RevenueChart';
import { StatisticsSection } from '@/modules/dashboard/components/StatisticsSection';
import { UpcomingAppointments } from '@/modules/dashboard/components/UpcomingAppointments';
import { WelcomeSection } from '@/modules/dashboard/components/WelcomeSection';
import { useDashboard } from '@/modules/dashboard/hooks/useDashboard';

export default function DashboardPage() {
  const user = useAuthStore((state) => state.user);
  const dashboard = useDashboard();

  if (dashboard.isLoading) return <DashboardSkeleton />;

  return (
    <div className="page-enter space-y-6">
      <WelcomeSection user={user} />
      <StatisticsSection stats={dashboard.stats} />

      <section className="grid min-w-0 gap-6 xl:grid-cols-2" aria-label="Clinic analytics">
        <AppointmentChart
          data={dashboard.appointmentData}
          period={dashboard.appointmentPeriod}
          onPeriodChange={dashboard.setAppointmentPeriod}
        />
        <RevenueChart
          data={dashboard.revenueData}
          period={dashboard.revenuePeriod}
          onPeriodChange={dashboard.setRevenuePeriod}
        />
      </section>

      <section className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(300px,0.8fr)]" aria-label="Appointment planning">
        <UpcomingAppointments appointments={dashboard.upcomingAppointments} />
        <AppointmentStatusChart data={dashboard.statusData} />
      </section>

      <section className="grid min-w-0 gap-6 2xl:grid-cols-[minmax(0,1.55fr)_minmax(320px,0.65fr)]" aria-label="Patient and activity overview">
        <div className="min-w-0 space-y-6">
          <RecentPatients patients={dashboard.recentPatients} />
          <QuickActions />
        </div>
        <RecentActivities activities={dashboard.activities} />
      </section>
    </div>
  );
}
