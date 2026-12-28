import { zodResolver } from '@hookform/resolvers/zod';
import { LoaderCircle, Save } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { FormField } from '@/modules/patients/components/FormField';
import { EMPLOYMENT_TYPES, STAFF_DEPARTMENTS } from '@/modules/staff/data/staffData';
import { staffSchema } from '@/modules/staff/validations/staffSchema';
import { useRoleStore } from '@/store/roleStore';

function SectionCard({ number, title, description, children }) {
  return (
    <Card>
      <CardHeader className="border-b border-border bg-muted/30">
        <div className="flex gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-mint text-xs font-bold text-primary">
            {number}
          </span>
          <div>
            <CardTitle className="text-base">{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-6">{children}</CardContent>
    </Card>
  );
}

export function StaffForm({ staff, onSubmit }) {
  const navigate = useNavigate();
  const roles = useRoleStore((state) => state.roles);

  const form = useForm({
    resolver: zodResolver(staffSchema),
    defaultValues: staff || {
      fullName: '',
      profilePhoto: '',
      dateOfBirth: '',
      gender: 'Female',
      mobile: '',
      alternateMobile: '',
      email: '',
      address: '',
      designation: '',
      department: 'Reception',
      joiningDate: new Date().toISOString().slice(0, 10),
      employmentType: 'Full Time',
      qualification: '',
      experience: 1,
      salary: 25000,
      notes: '',
      loginEmail: '',
      demoPassword: '',
      roleId: 'operator',
      status: 'Active',
      loginAccess: true,
    },
    mode: 'onBlur',
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;

  const submit = handleSubmit(async (data) => {
    try {
      const saved = await onSubmit(data);
      toast.success(staff ? 'Staff profile updated' : `Staff account ${saved.staffId} created`);
      navigate(`/staff/${saved.id}`);
    } catch (error) {
      toast.error(error.message || 'Could not save staff record.');
    }
  });

  return (
    <form onSubmit={submit} className="space-y-6" noValidate>
      <SectionCard
        number="01"
        title="Personal Information"
        description="Basic identity and contact details for the clinic staff directory."
      >
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <FormField label="Full Name" htmlFor="fullName" error={errors.fullName} required>
            <Input placeholder="e.g. Priya Kulkarni" {...register('fullName')} />
          </FormField>
          <FormField label="Date of Birth" htmlFor="dateOfBirth" error={errors.dateOfBirth} required>
            <Input type="date" {...register('dateOfBirth')} />
          </FormField>
          <FormField label="Gender" htmlFor="gender" error={errors.gender} required>
            <Select {...register('gender')}>
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Other">Other</option>
            </Select>
          </FormField>
          <FormField label="Mobile Number" htmlFor="mobile" error={errors.mobile} required>
            <Input placeholder="+91 98220 00000" {...register('mobile')} />
          </FormField>
          <FormField label="Alternate Mobile" htmlFor="alternateMobile" error={errors.alternateMobile}>
            <Input placeholder="Optional" {...register('alternateMobile')} />
          </FormField>
          <FormField label="Email Address" htmlFor="email" error={errors.email} required>
            <Input type="email" placeholder="staff@careindia.com" {...register('email')} />
          </FormField>
          <FormField label="Profile Photo URL" htmlFor="profilePhoto" error={errors.profilePhoto}>
            <Input placeholder="Optional image URL" {...register('profilePhoto')} />
          </FormField>
          <FormField label="Address" htmlFor="address" error={errors.address} required className="sm:col-span-2">
            <Input placeholder="Residential address" {...register('address')} />
          </FormField>
        </div>
      </SectionCard>

      <SectionCard
        number="02"
        title="Professional Information"
        description="Department, role title, compensation, and employment details."
      >
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <FormField label="Designation" htmlFor="designation" error={errors.designation} required>
            <Input placeholder="e.g. Front Desk Operator" {...register('designation')} />
          </FormField>
          <FormField label="Department" htmlFor="department" error={errors.department} required>
            <Select {...register('department')}>
              {STAFF_DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Joining Date" htmlFor="joiningDate" error={errors.joiningDate} required>
            <Input type="date" {...register('joiningDate')} />
          </FormField>
          <FormField label="Employment Type" htmlFor="employmentType" error={errors.employmentType} required>
            <Select {...register('employmentType')}>
              {EMPLOYMENT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Qualification" htmlFor="qualification" error={errors.qualification} required>
            <Input placeholder="e.g. B.Com, BBA, B.Sc Nursing" {...register('qualification')} />
          </FormField>
          <FormField label="Experience (Years)" htmlFor="experience" error={errors.experience}>
            <Input type="number" min="0" {...register('experience')} />
          </FormField>
          <FormField label="Monthly Basic Salary (₹)" htmlFor="salary" error={errors.salary}>
            <Input type="number" min="0" {...register('salary')} />
          </FormField>
          <FormField label="Notes" htmlFor="notes" error={errors.notes} className="sm:col-span-2">
            <Textarea rows={2} placeholder="Optional staff notes or responsibilities" {...register('notes')} />
          </FormField>
        </div>
      </SectionCard>

      <SectionCard
        number="03"
        title="Account & Role Information"
        description="Demo login credentials, assigned RBAC role, and account activation."
      >
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <FormField label="Login Email" htmlFor="loginEmail" error={errors.loginEmail} required>
            <Input type="email" placeholder="login@careindia.com" {...register('loginEmail')} />
          </FormField>
          <FormField
            label="Demo Password"
            htmlFor="demoPassword"
            error={errors.demoPassword}
            hint="Demo only. Never store real production passwords."
            required
          >
            <Input type="text" placeholder="e.g. demo123" {...register('demoPassword')} />
          </FormField>
          <FormField label="Assigned Role" htmlFor="roleId" error={errors.roleId} required>
            <Select {...register('roleId')}>
              {roles.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.name}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Account Status" htmlFor="status" error={errors.status} required>
            <Select {...register('status')}>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </Select>
          </FormField>
          <div className="flex items-end pb-2 sm:col-span-2">
            <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-border bg-muted/30 px-4 py-3 text-sm font-medium">
              <input type="checkbox" {...register('loginAccess')} className="h-4 w-4 accent-primary" />
              Enable portal login access for this staff member
            </label>
          </div>
        </div>
      </SectionCard>

      <div className="flex flex-wrap justify-end gap-3">
        <Button type="button" variant="outline" onClick={() => navigate(staff ? `/staff/${staff.id}` : '/staff')}>
          Cancel
        </Button>
        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {staff ? 'Save staff changes' : 'Create staff account'}
        </Button>
      </div>
    </form>
  );
}
