import { useMemo, useRef, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { ImagePlus, LoaderCircle, Save } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { FormField } from './FormField';
import { PatientAvatar } from './PatientAvatar';
import { bloodGroups, patientSchema } from '@/modules/patients/validations/patientSchema';
import { calculateAge } from '@/modules/patients/utils/patientUtils';

const defaultValues = {
  fullName: '',
  dateOfBirth: '',
  gender: '',
  bloodGroup: '',
  profilePhoto: '',
  mobile: '',
  alternateMobile: '',
  email: '',
  address: '',
  city: '',
  state: '',
  pincode: '',
  country: 'India',
  emergencyContact: { name: '', relationship: '', mobile: '' },
  medicalConditions: '',
  allergies: '',
  medications: '',
  pastSurgeries: '',
  familyMedicalHistory: '',
  medicalNotes: '',
  status: 'Active',
};

function Section({ number, title, description, children }) {
  return (
    <Card>
      <CardHeader className="border-b border-slate-100 bg-slate-50/50">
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

export function PatientForm({ patient, onSubmit }) {
  const navigate = useNavigate();
  const photoInputRef = useRef(null);
  const [photoName, setPhotoName] = useState('');
  const form = useForm({
    resolver: zodResolver(patientSchema),
    defaultValues: patient || defaultValues,
    mode: 'onBlur',
  });
  const {
    register,
    watch,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;
  const values = watch();
  const age = useMemo(() => calculateAge(values.dateOfBirth), [values.dateOfBirth]);

  const submitPatient = async (data) => {
    try {
      const saved = await onSubmit({
        ...data,
        mobile: data.mobile.replace(/\s+/g, ' '),
        alternateMobile: data.alternateMobile?.replace(/\s+/g, ' ') || '',
      });
      toast.success(patient ? 'Patient profile updated successfully' : 'Patient registered successfully');
      navigate(`/patients/${saved.id}`);
    } catch (error) {
      toast.error(error.message || 'Patient could not be saved. Please try again.');
    }
  };

  const handlePhoto = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      toast.error('Choose a JPG, PNG, or WebP profile image.');
      return;
    }
    if (file.size > 1024 * 1024) {
      toast.error('Profile image must be smaller than 1 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setValue('profilePhoto', String(reader.result), { shouldDirty: true });
      setPhotoName(file.name);
    };
    reader.onerror = () => toast.error('Profile image could not be read.');
    reader.readAsDataURL(file);
  };

  return (
    <form onSubmit={handleSubmit(submitPatient)} className="space-y-6" noValidate>
      <Section
        number="01"
        title="Personal information"
        description="Basic identity and demographic details."
      >
        <div className="mb-6 flex items-center gap-4 rounded-xl border border-dashed border-primary/25 bg-mint/60 p-4">
          <PatientAvatar patient={{ fullName: values.fullName || 'New Patient', profilePhoto: values.profilePhoto }} size="lg" />
          <div>
            <p className="text-sm font-semibold text-foreground">Profile photo</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {photoName || 'Optional · JPG, PNG or WebP up to 1 MB'}
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-2 bg-white"
              onClick={() => photoInputRef.current?.click()}
            >
              <ImagePlus className="h-4 w-4" />
              Choose image
            </Button>
            <input ref={photoInputRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={handlePhoto} />
            <input type="hidden" {...register('profilePhoto')} />
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <FormField label="Full name" htmlFor="fullName" error={errors.fullName} required className="sm:col-span-2">
            <Input placeholder="Enter patient's full name" autoComplete="name" {...register('fullName')} />
          </FormField>
          <FormField label="Date of birth" htmlFor="dateOfBirth" error={errors.dateOfBirth} required>
            <Input type="date" max={new Date().toISOString().slice(0, 10)} {...register('dateOfBirth')} />
          </FormField>
          <FormField label="Age" htmlFor="calculatedAge" hint="Calculated from date of birth">
            <Input id="calculatedAge" value={age === null ? '' : `${age} years`} placeholder="Auto calculated" readOnly />
          </FormField>
          <FormField label="Gender" htmlFor="gender" error={errors.gender} required>
            <Select {...register('gender')}>
              <option value="">Select gender</option>
              <option>Male</option>
              <option>Female</option>
              <option>Other</option>
            </Select>
          </FormField>
          <FormField label="Blood group" htmlFor="bloodGroup" error={errors.bloodGroup} required>
            <Select {...register('bloodGroup')}>
              <option value="">Select blood group</option>
              {bloodGroups.map((group) => <option key={group}>{group}</option>)}
            </Select>
          </FormField>
          <FormField label="Status" htmlFor="status" error={errors.status}>
            <Select {...register('status')}>
              <option>Active</option>
              <option>Inactive</option>
            </Select>
          </FormField>
        </div>
      </Section>

      <Section number="02" title="Contact information" description="Primary and backup communication details.">
        <div className="grid gap-5 md:grid-cols-3">
          <FormField label="Mobile number" htmlFor="mobile" error={errors.mobile} required>
            <Input type="tel" placeholder="+91 98765 43210" autoComplete="tel" {...register('mobile')} />
          </FormField>
          <FormField label="Alternate mobile" htmlFor="alternateMobile" error={errors.alternateMobile}>
            <Input type="tel" placeholder="+91 98765 43210" {...register('alternateMobile')} />
          </FormField>
          <FormField label="Email address" htmlFor="email" error={errors.email}>
            <Input type="email" placeholder="patient@example.com" autoComplete="email" {...register('email')} />
          </FormField>
        </div>
      </Section>

      <Section number="03" title="Address information" description="Current residential address and location.">
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          <FormField label="Address" htmlFor="address" error={errors.address} required className="md:col-span-2 lg:col-span-4">
            <Textarea rows="2" placeholder="House number, street and locality" {...register('address')} />
          </FormField>
          <FormField label="City" htmlFor="city" error={errors.city} required>
            <Input placeholder="Enter city" autoComplete="address-level2" {...register('city')} />
          </FormField>
          <FormField label="State" htmlFor="state" error={errors.state} required>
            <Input placeholder="Enter state" autoComplete="address-level1" {...register('state')} />
          </FormField>
          <FormField label="Pincode" htmlFor="pincode" error={errors.pincode} required>
            <Input inputMode="numeric" maxLength={6} placeholder="411001" autoComplete="postal-code" {...register('pincode')} />
          </FormField>
          <FormField label="Country" htmlFor="country" error={errors.country} required>
            <Input autoComplete="country-name" {...register('country')} />
          </FormField>
        </div>
      </Section>

      <Section number="04" title="Emergency contact" description="A trusted person to contact when urgent care is needed.">
        <div className="grid gap-5 md:grid-cols-3">
          <FormField label="Contact person name" htmlFor="emergencyName" error={errors.emergencyContact?.name} required>
            <Input id="emergencyName" placeholder="Enter contact name" {...register('emergencyContact.name')} />
          </FormField>
          <FormField label="Relationship" htmlFor="relationship" error={errors.emergencyContact?.relationship} required>
            <Input id="relationship" placeholder="e.g. Spouse, parent" {...register('emergencyContact.relationship')} />
          </FormField>
          <FormField label="Emergency contact number" htmlFor="emergencyMobile" error={errors.emergencyContact?.mobile} required>
            <Input id="emergencyMobile" type="tel" placeholder="+91 98765 43210" {...register('emergencyContact.mobile')} />
          </FormField>
        </div>
      </Section>

      <Section number="05" title="Basic medical information" description="Optional clinical context to support safer care.">
        <div className="grid gap-5 md:grid-cols-2">
          <FormField label="Existing medical conditions" htmlFor="medicalConditions" error={errors.medicalConditions}>
            <Textarea rows="3" placeholder="List any existing conditions" {...register('medicalConditions')} />
          </FormField>
          <FormField label="Known allergies" htmlFor="allergies" error={errors.allergies}>
            <Textarea rows="3" placeholder="Medication, food or environmental allergies" {...register('allergies')} />
          </FormField>
          <FormField label="Current medications" htmlFor="medications" error={errors.medications}>
            <Textarea rows="3" placeholder="Medicine name, dosage and frequency" {...register('medications')} />
          </FormField>
          <FormField label="Past surgeries" htmlFor="pastSurgeries" error={errors.pastSurgeries}>
            <Textarea rows="3" placeholder="Previous procedures and approximate dates" {...register('pastSurgeries')} />
          </FormField>
          <FormField label="Family medical history" htmlFor="familyMedicalHistory" error={errors.familyMedicalHistory}>
            <Textarea rows="3" placeholder="Relevant family health history" {...register('familyMedicalHistory')} />
          </FormField>
          <FormField label="Medical notes" htmlFor="medicalNotes" error={errors.medicalNotes}>
            <Textarea rows="3" placeholder="Additional notes for the care team" {...register('medicalNotes')} />
          </FormField>
        </div>
      </Section>

      <div className="sticky bottom-0 z-20 -mx-4 flex flex-col-reverse gap-3 border-t border-slate-200 bg-white/95 px-4 py-4 backdrop-blur sm:mx-0 sm:flex-row sm:justify-end sm:rounded-xl sm:border">
        <Button type="button" variant="outline" onClick={() => navigate(patient ? `/patients/${patient.id}` : '/patients')} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {isSubmitting ? 'Saving patient...' : patient ? 'Save changes' : 'Save patient'}
        </Button>
      </div>
    </form>
  );
}
