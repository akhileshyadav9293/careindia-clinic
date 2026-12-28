import { ChevronRight, Home } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const labels = {
  dashboard: 'Dashboard',
  patients: 'Patients',
  doctors: 'Doctors',
  appointments: 'Appointments',
  consultations: 'Consultations',
  billing: 'Billing',
  reports: 'Reports',
  notifications: 'Message Center',
  permissions: 'Permissions',
  settings: 'Settings',
  profile: 'My Profile',
  staff: 'Staff',
  roles: 'Roles',
  access: 'Access & Permissions',
  expenses: 'Expenses',
  list: 'All Expenses',
  categories: 'Categories',
  salaries: 'Salaries',
  edit: 'Edit',
  new: 'New',
};

export function Breadcrumbs() {
  const { pathname } = useLocation();
  const segments = pathname.split('/').filter(Boolean);

  if (segments.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb" className="mb-5">
      <ol className="flex min-w-0 items-center gap-1.5 text-xs font-medium text-slate-500 sm:text-sm">
        <li>
          <Link to="/dashboard" className="flex items-center rounded p-1 hover:text-primary" aria-label="Home">
            <Home className="h-3.5 w-3.5" />
          </Link>
        </li>
        {segments.map((segment, index) => {
          const isLast = index === segments.length - 1;
          const path = `/${segments.slice(0, index + 1).join('/')}`;
          const label = labels[segment] || 'Details';

          return (
            <li key={path} className="flex min-w-0 items-center gap-1.5">
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-300" />
              {isLast ? (
                <span className="truncate font-semibold text-foreground" aria-current="page">{label}</span>
              ) : (
                <Link to={path} className="truncate rounded p-1 hover:text-primary">{label}</Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
