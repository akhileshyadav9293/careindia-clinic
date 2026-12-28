import { useEffect, useId, useState } from 'react';
import { Briefcase, Clock, Mail, Phone, RotateCcw, Save, ShieldCheck, UserCheck, UserCog } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { computeInitials } from '@/modules/auth/services/authService';
import { useAuthStore } from '@/store/authStore';
import { cn } from '@/utils/cn';

export function ProfileEditorCard({ defaultRole = 'admin', allowRoleSwitch = false }) {
  const profiles = useAuthStore((state) => state.profiles);
  const currentUser = useAuthStore((state) => state.user);
  const updateProfile = useAuthStore((state) => state.updateProfile);
  const resetProfile = useAuthStore((state) => state.resetProfile);

  const [editingRole, setEditingRole] = useState(defaultRole);
  const activeProfile = profiles[editingRole] || profiles.admin;

  const [form, setForm] = useState({
    name: activeProfile.name || '',
    email: activeProfile.email || '',
    phone: activeProfile.phone || '',
    roleLabel: activeProfile.roleLabel || '',
    department: activeProfile.department || '',
    shift: activeProfile.shift || '',
    bio: activeProfile.bio || '',
  });
  const [errors, setErrors] = useState({});

  const nameId = useId();
  const roleLabelId = useId();
  const emailId = useId();
  const phoneId = useId();
  const deptId = useId();
  const shiftId = useId();
  const bioId = useId();

  useEffect(() => {
    const profile = profiles[editingRole];
    if (!profile) return;
    setForm({
      name: profile.name || '',
      email: profile.email || '',
      phone: profile.phone || '',
      roleLabel: profile.roleLabel || '',
      department: profile.department || '',
      shift: profile.shift || '',
      bio: profile.bio || '',
    });
    setErrors({});
  }, [editingRole, profiles]);

  const handleChange = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Full name is required.';
    if (!form.email.trim() || !form.email.includes('@')) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    try {
      const updated = updateProfile(editingRole, form);
      toast.success(
        `${editingRole === 'admin' ? 'Admin' : 'Operator'} profile updated (${updated.name})`,
      );
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleReset = () => {
    try {
      const restored = resetProfile(editingRole);
      toast.info(`${editingRole === 'admin' ? 'Admin' : 'Operator'} profile restored to defaults (${restored.name})`);
    } catch (error) {
      toast.error(error.message);
    }
  };

  const previewInitials = computeInitials(form.name, editingRole === 'admin' ? 'CA' : 'CO');
  const isEditingSelf = currentUser?.role === editingRole;

  return (
    <Card className="overflow-hidden">
      <CardHeader className="border-b border-border/70 bg-muted/25">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0B5261] to-[#17A2B8] text-white shadow-lg shadow-cyan-900/20">
              {editingRole === 'admin' ? <ShieldCheck className="h-5 w-5" /> : <UserCog className="h-5 w-5" />}
            </span>
            <div>
              <h2 className="text-lg font-bold tracking-tight text-foreground">
                {allowRoleSwitch
                  ? 'Admin & Operator Profiles'
                  : editingRole === 'admin'
                    ? 'Admin Profile Details'
                    : 'Operator Profile Details'}
              </h2>
              <CardDescription>
                {allowRoleSwitch
                  ? 'Update profile details for both Clinic Administrator and Clinic Operator.'
                  : 'Update your display name, contact details, and shift information.'}
              </CardDescription>
            </div>
          </div>

          {allowRoleSwitch && (
            <div className="inline-flex rounded-xl border border-border bg-muted/60 p-1">
              {[
                { key: 'admin', label: 'Admin Profile', icon: ShieldCheck },
                { key: 'operator', label: 'Operator Profile', icon: UserCheck },
              ].map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setEditingRole(key)}
                  aria-pressed={editingRole === key}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all',
                    editingRole === key
                      ? 'bg-card text-primary shadow-sm ring-1 ring-primary/15'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent className="pt-6">
        <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-primary/15 bg-gradient-to-r from-mint/80 via-card to-card p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0B5261] to-[#17A2B8] text-lg font-extrabold text-white shadow-lg shadow-cyan-900/20">
              {previewInitials}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="truncate text-base font-bold text-foreground">
                  {form.name || activeProfile.name}
                </p>
                <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">
                  {editingRole === 'admin' ? 'Admin' : 'Operator'}
                </span>
                {isEditingSelf && (
                  <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                    Active session
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {form.roleLabel || activeProfile.roleLabel} · {form.email || activeProfile.email}
              </p>
            </div>
          </div>
          {form.department && (
            <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground sm:self-center">
              <Briefcase className="h-3.5 w-3.5 text-primary" />
              {form.department}
            </span>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor={nameId} className="mb-1.5 block text-xs font-semibold text-foreground">
                Full name <span className="text-danger">*</span>
              </label>
              <Input
                id={nameId}
                required
                value={form.name}
                aria-invalid={Boolean(errors.name)}
                onChange={(event) => handleChange('name', event.target.value)}
                placeholder="Enter full name"
              />
              {errors.name && <p className="mt-1 text-xs font-medium text-red-600">{errors.name}</p>}
            </div>

            <div>
              <label htmlFor={roleLabelId} className="mb-1.5 block text-xs font-semibold text-foreground">
                Role title / Designation
              </label>
              <Input
                id={roleLabelId}
                value={form.roleLabel}
                onChange={(event) => handleChange('roleLabel', event.target.value)}
                placeholder={editingRole === 'admin' ? 'Clinic Administrator' : 'Clinic Operator'}
              />
            </div>

            <div>
              <label htmlFor={emailId} className="mb-1.5 block text-xs font-semibold text-foreground">
                Email address <span className="text-danger">*</span>
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id={emailId}
                  type="email"
                  required
                  value={form.email}
                  aria-invalid={Boolean(errors.email)}
                  onChange={(event) => handleChange('email', event.target.value)}
                  className="pl-9"
                  placeholder="name@careindia.com"
                />
              </div>
              {errors.email && <p className="mt-1 text-xs font-medium text-red-600">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor={phoneId} className="mb-1.5 block text-xs font-semibold text-foreground">
                Phone number
              </label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id={phoneId}
                  type="tel"
                  value={form.phone}
                  onChange={(event) => handleChange('phone', event.target.value)}
                  className="pl-9"
                  placeholder="+91 98220 00000"
                />
              </div>
            </div>

            <div>
              <label htmlFor={deptId} className="mb-1.5 block text-xs font-semibold text-foreground">
                Department / Branch
              </label>
              <div className="relative">
                <Briefcase className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id={deptId}
                  value={form.department}
                  onChange={(event) => handleChange('department', event.target.value)}
                  className="pl-9"
                  placeholder="e.g. Front Desk & Billing"
                />
              </div>
            </div>

            <div>
              <label htmlFor={shiftId} className="mb-1.5 block text-xs font-semibold text-foreground">
                Shift / Working hours
              </label>
              <div className="relative">
                <Clock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id={shiftId}
                  value={form.shift}
                  onChange={(event) => handleChange('shift', event.target.value)}
                  className="pl-9"
                  placeholder="e.g. 9:00 AM – 6:00 PM"
                />
              </div>
            </div>
          </div>

          <div>
            <label htmlFor={bioId} className="mb-1.5 block text-xs font-semibold text-foreground">
              Profile bio / Responsibilities
            </label>
            <Textarea
              id={bioId}
              rows={3}
              value={form.bio}
              onChange={(event) => handleChange('bio', event.target.value)}
              placeholder="Brief summary of responsibilities..."
            />
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-foreground">
              Updates apply immediately across the header, dashboard, and future logins.
            </p>
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={handleReset}>
                <RotateCcw className="h-4 w-4" />
                Reset default
              </Button>
              <Button type="submit">
                <Save className="h-4 w-4" />
                Save {editingRole === 'admin' ? 'Admin' : 'Operator'} profile
              </Button>
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
