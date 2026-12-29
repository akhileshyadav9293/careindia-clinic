import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, HeartPulse, LoaderCircle, LockKeyhole, Mail, ShieldCheck } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { BrandLogo } from '@/components/branding/BrandLogo';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { APP_NAME, APP_TAGLINE, DEMO_CREDENTIALS, DEMO_OPERATOR_CREDENTIALS } from '@/constants/app';
import { loginSchema } from '@/modules/auth/validations/loginSchema';
import { useAuthStore } from '@/store/authStore';
import { usePermissionStore } from '@/store/permissionStore';
import { hasPermission } from '@/modules/staff/utils/permissionHelpers';

const staffQuickLogins = [
  ['reception', 'Receptionist', 'reception@careindia.com', 'reception123'],
  ['accountant', 'Accountant', 'accounts@careindia.com', 'accounts123'],
];

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [accountType, setAccountType] = useState('admin');
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, login } = useAuthStore();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
    setValue,
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  const onSubmit = async (credentials) => {
    const result = await login(credentials);

    if (!result.success) {
      setError('root', { message: result.message });
      return;
    }

    toast.success(`Welcome back to ${APP_NAME}`);
    const loggedUser = useAuthStore.getState().user;
    const roleCode = loggedUser?.roleCode || loggedUser?.role || 'operator';
    if (roleCode === 'admin' || roleCode === 'super_admin') {
      navigate(location.state?.from?.pathname || '/dashboard', { replace: true });
      return;
    }
    const effective = usePermissionStore.getState().getEffectiveForUser(loggedUser);
    const firstAllowed = [
      ['dashboard.view', '/dashboard'],
      ['patients.view', '/patients'],
      ['appointments.view', '/appointments'],
      ['consultations.view', '/consultations'],
      ['doctors.view', '/doctors'],
      ['billing.view', '/billing'],
      ['expenses.view', '/expenses'],
      ['staff.view', '/staff'],
      ['reports.view', '/reports'],
      ['notifications.view', '/notifications'],
    ].find(([perm]) => hasPermission(effective, perm, roleCode))?.[1] || '/access-denied';
    navigate(firstAllowed, { replace: true });
  };

  const chooseAccount = (type) => {
    setAccountType(type);
    const quick = staffQuickLogins.find(([key]) => key === type);
    if (quick) {
      setValue('email', quick[2], { shouldValidate: true });
      setValue('password', quick[3], { shouldValidate: true });
      return;
    }
    const credentials = type === 'admin' ? DEMO_CREDENTIALS : DEMO_OPERATOR_CREDENTIALS;
    setValue('email', credentials.email, { shouldValidate: true });
    setValue('password', credentials.password, { shouldValidate: true });
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 py-10 sm:px-6">
      <ThemeToggle className="absolute right-4 top-4 z-20 bg-white/10 text-white hover:bg-white/20 hover:text-white sm:right-6 sm:top-6" />
      <div className="absolute inset-x-0 top-0 h-[44%] bg-gradient-to-br from-dark-green via-primary to-healthcare" />
      <div className="absolute left-[8%] top-[11%] h-36 w-36 rounded-full border border-white/15 bg-white/5" />
      <div className="absolute right-[5%] top-[8%] h-64 w-64 rounded-full border border-white/10 bg-white/5 blur-sm" />
      <div className="absolute bottom-0 left-0 h-56 w-56 -translate-x-1/2 rounded-full bg-mint" />

      <section className="page-enter relative z-10 w-full max-w-[460px]">
        <div className="mb-7 text-center text-white">
          <div className="mx-auto mb-5 flex w-fit items-center rounded-2xl bg-white p-2 shadow-lg shadow-dark-green/20">
            <BrandLogo variant="icon" priority className="h-14 w-14" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{APP_NAME}</h1>
          <p className="mt-2 text-sm font-medium text-cyan-50/90">{APP_TAGLINE}</p>
        </div>

        <div className="rounded-2xl border border-white/60 bg-white p-6 shadow-[0_24px_70px_rgba(19,78,74,0.18)] dark:border-primary/25 dark:shadow-[0_24px_70px_rgba(0,0,0,0.45)] sm:p-8">
          <div className="mb-7">
            <h2 className="text-2xl font-bold tracking-tight text-foreground">Welcome back</h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Sign in to manage your clinic workspace.
            </p>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-2 rounded-xl bg-muted p-1">
                {[
                  ['admin', 'Admin', 'Full access'],
                  ['operator', 'Operator', 'Assigned access'],
                ].map(([value, label, helper]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => chooseAccount(value)}
                    aria-pressed={accountType === value}
                    className={`rounded-lg px-3 py-2.5 text-left transition ${accountType === value ? 'bg-card text-primary shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
                  >
                    <span className="block text-sm font-semibold">{label}</span>
                    <span className="block text-[10px]">{helper}</span>
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="text-muted-foreground">Staff demo:</span>
                {staffQuickLogins.map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => chooseAccount(key)}
                    className={`rounded-full px-2.5 py-0.5 font-semibold transition ${
                      accountType === key
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-medium text-foreground">
                Email address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="admin@careindia.com"
                  className="pl-10"
                  aria-invalid={Boolean(errors.email)}
                  {...register('email')}
                />
              </div>
              {errors.email && <p className="mt-1.5 text-xs font-medium text-red-600">{errors.email.message}</p>}
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <label htmlFor="password" className="text-sm font-medium text-foreground">
                  Password
                </label>
              </div>
              <div className="relative">
                <LockKeyhole className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  className="px-10"
                  aria-invalid={Boolean(errors.password)}
                  {...register('password')}
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 transition-colors hover:text-primary"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1.5 text-xs font-medium text-red-600">{errors.password.message}</p>
              )}
            </div>

            {errors.root && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700" role="alert">
                {errors.root.message}
              </div>
            )}

            <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                'Sign in'
              )}
            </Button>
          </form>

          <div className="mt-6 rounded-xl border border-primary/15 bg-mint p-4">
            <div className="flex gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-primary shadow-sm">
                <ShieldCheck className="h-[18px] w-[18px]" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-wider text-primary">
                  {accountType === 'admin'
                    ? 'Admin'
                    : accountType === 'operator'
                      ? 'Operator'
                      : staffQuickLogins.find(([k]) => k === accountType)?.[1] || 'Staff'}{' '}
                  demo credentials
                </p>
                <p className="mt-1 break-all text-sm text-slate-600">
                  <span className="font-medium text-foreground">
                    {staffQuickLogins.find(([k]) => k === accountType)?.[2] ||
                      (accountType === 'admin' ? DEMO_CREDENTIALS : DEMO_OPERATOR_CREDENTIALS).email}
                  </span>
                  <span className="mx-2 text-slate-300">/</span>
                  <span className="font-mono font-semibold text-foreground">
                    {staffQuickLogins.find(([k]) => k === accountType)?.[3] ||
                      (accountType === 'admin' ? DEMO_CREDENTIALS : DEMO_OPERATOR_CREDENTIALS).password}
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-center gap-2 text-xs font-medium text-slate-500">
          <HeartPulse className="h-4 w-4 text-primary" />
          <span>Secure care, thoughtfully connected.</span>
        </div>
      </section>
    </main>
  );
}
