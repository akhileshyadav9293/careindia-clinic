import { useRef, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Clock3, Copy, ImagePlus, LoaderCircle, Plus, Save } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { FormField } from '@/modules/patients/components/FormField';
import { DoctorAvatar } from './DoctorAvatar';
import { doctorSchema } from '@/modules/doctors/validations/doctorSchema';
import { createDefaultAvailability, weekDays } from '@/modules/doctors/utils/doctorHelpers';
import { useDoctorStore } from '@/store/doctorStore';

function Section({ number, title, description, children }) {
  return (
    <Card>
      <CardHeader className="border-b border-slate-100 bg-slate-50/50">
        <div className="flex gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-mint text-xs font-bold text-primary">{number}</span>
          <div><CardTitle className="text-base">{title}</CardTitle><CardDescription>{description}</CardDescription></div>
        </div>
      </CardHeader>
      <CardContent className="pt-6">{children}</CardContent>
    </Card>
  );
}

const defaults = {
  fullName: '',
  profilePhoto: '',
  dateOfBirth: '',
  gender: '',
  mobile: '',
  alternateMobile: '',
  email: '',
  address: '',
  city: '',
  state: '',
  pincode: '',
  specialization: '',
  qualification: '',
  registrationNumber: '',
  registrationCouncil: '',
  experience: 0,
  previousClinic: '',
  bio: '',
  languages: '',
  consultationFee: 0,
  followUpFee: 0,
  emergencyFee: 0,
  consultationDuration: 30,
  status: 'Active',
  availability: createDefaultAvailability(),
};

export function DoctorForm({ doctor, onSubmit }) {
  const navigate = useNavigate();
  const photoRef = useRef(null);
  const specializations = useDoctorStore((state) => state.specializations);
  const addSpecialization = useDoctorStore((state) => state.addSpecialization);
  const [newSpecialization, setNewSpecialization] = useState('');
  const [copyDay, setCopyDay] = useState('Monday');
  const [copyTargets, setCopyTargets] = useState([]);
  const [photoName, setPhotoName] = useState('');
  const form = useForm({
    resolver: zodResolver(doctorSchema),
    defaultValues: doctor || defaults,
    mode: 'onBlur',
  });
  const { register, setValue, handleSubmit, control, formState: { errors, isSubmitting } } = form;
  const values = useWatch({ control });

  const handlePhoto = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return toast.error('Choose a JPG, PNG, or WebP image.');
    if (file.size > 1024 * 1024) return toast.error('Profile image must be smaller than 1 MB.');
    const reader = new FileReader();
    reader.onload = () => {
      setValue('profilePhoto', String(reader.result), { shouldDirty: true });
      setPhotoName(file.name);
    };
    reader.onerror = () => toast.error('Profile image could not be read.');
    reader.readAsDataURL(file);
  };

  const submit = async (data) => {
    try {
      const saved = await onSubmit(data);
      toast.success(doctor ? 'Doctor profile updated successfully' : 'Doctor added successfully');
      navigate(`/doctors/${saved.id}`);
    } catch (error) {
      toast.error(error.message || 'Doctor could not be saved.');
    }
  };

  const addCustomSpecialization = () => {
    try {
      const specialization = addSpecialization(newSpecialization);
      setValue('specialization', specialization, { shouldDirty: true, shouldValidate: true });
      setNewSpecialization('');
      toast.success('Specialization added');
    } catch (error) {
      toast.error(error.message);
    }
  };

  const copyAvailability = () => {
    if (!copyTargets.length) return toast.error('Select at least one target day.');
    const source = values.availability[copyDay];
    copyTargets.forEach((day) => {
      setValue(`availability.${day}`, { ...source }, { shouldDirty: true, shouldValidate: true });
    });
    toast.success(`${copyDay} schedule copied to ${copyTargets.length} day(s)`);
  };

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-6" noValidate>
      <Section number="01" title="Personal information" description="Identity, contact and residential details.">
        <div className="mb-6 flex items-center gap-4 rounded-xl border border-dashed border-primary/25 bg-mint/60 p-4">
          <DoctorAvatar doctor={{ fullName: values.fullName || 'New Doctor', profilePhoto: values.profilePhoto }} size="lg" />
          <div>
            <p className="text-sm font-semibold text-foreground">Profile photo</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{photoName || 'Optional · JPG, PNG or WebP up to 1 MB'}</p>
            <Button type="button" variant="outline" size="sm" className="mt-2 bg-white" onClick={() => photoRef.current?.click()}>
              <ImagePlus className="h-4 w-4" />Choose image
            </Button>
            <input ref={photoRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={handlePhoto} />
            <input type="hidden" {...register('profilePhoto')} />
          </div>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <FormField label="Full name" htmlFor="fullName" error={errors.fullName} required className="sm:col-span-2"><Input placeholder="Dr. Full Name" {...register('fullName')} /></FormField>
          <FormField label="Date of birth" htmlFor="dateOfBirth" error={errors.dateOfBirth} required><Input type="date" max={new Date().toISOString().slice(0, 10)} {...register('dateOfBirth')} /></FormField>
          <FormField label="Gender" htmlFor="gender" error={errors.gender} required><Select {...register('gender')}><option value="">Select gender</option><option>Male</option><option>Female</option><option>Other</option></Select></FormField>
          <FormField label="Mobile number" htmlFor="mobile" error={errors.mobile} required><Input type="tel" placeholder="+91 98765 43210" {...register('mobile')} /></FormField>
          <FormField label="Alternate mobile" htmlFor="alternateMobile" error={errors.alternateMobile}><Input type="tel" placeholder="+91 98765 43210" {...register('alternateMobile')} /></FormField>
          <FormField label="Email address" htmlFor="email" error={errors.email}><Input type="email" placeholder="doctor@example.com" {...register('email')} /></FormField>
          <FormField label="Residential address" htmlFor="address" error={errors.address} required className="sm:col-span-2 xl:col-span-4"><Input placeholder="Street and locality" {...register('address')} /></FormField>
          <FormField label="City" htmlFor="city" error={errors.city} required><Input {...register('city')} /></FormField>
          <FormField label="State" htmlFor="state" error={errors.state} required><Input {...register('state')} /></FormField>
          <FormField label="PIN code" htmlFor="pincode" error={errors.pincode} required><Input inputMode="numeric" maxLength={6} {...register('pincode')} /></FormField>
        </div>
      </Section>

      <Section number="02" title="Professional information" description="Qualifications, registration and clinical expertise.">
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          <FormField label="Specialization" htmlFor="specialization" error={errors.specialization} required>
            <Select {...register('specialization')}><option value="">Select specialization</option>{specializations.map((item) => <option key={item}>{item}</option>)}</Select>
          </FormField>
          <div className="flex items-end gap-2">
            <FormField label="Add new specialization" htmlFor="newSpecialization" className="min-w-0 flex-1">
              <Input value={newSpecialization} onChange={(event) => setNewSpecialization(event.target.value)} placeholder="Custom specialization" />
            </FormField>
            <Button type="button" variant="outline" onClick={addCustomSpecialization} aria-label="Add specialization"><Plus className="h-4 w-4" /></Button>
          </div>
          <FormField label="Qualification" htmlFor="qualification" error={errors.qualification} required><Input placeholder="MBBS, MD..." {...register('qualification')} /></FormField>
          <FormField label="Medical registration number" htmlFor="registrationNumber" error={errors.registrationNumber} required><Input {...register('registrationNumber')} /></FormField>
          <FormField label="Registration council" htmlFor="registrationCouncil" error={errors.registrationCouncil} required><Input {...register('registrationCouncil')} /></FormField>
          <FormField label="Years of experience" htmlFor="experience" error={errors.experience} required><Input type="number" min="0" {...register('experience')} /></FormField>
          <FormField label="Previous hospital / clinic" htmlFor="previousClinic" error={errors.previousClinic}><Input {...register('previousClinic')} /></FormField>
          <FormField label="Languages spoken" htmlFor="languages" error={errors.languages} required hint="Separate languages with commas."><Input placeholder="English, Hindi" {...register('languages')} /></FormField>
          <FormField label="Professional bio" htmlFor="bio" error={errors.bio} className="md:col-span-2 xl:col-span-3"><Textarea rows="4" placeholder="Brief clinical background and approach to care" {...register('bio')} /></FormField>
        </div>
      </Section>

      <Section number="03" title="Consultation details" description="Fees, duration and current doctor status.">
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-5">
          <FormField label="Consultation fee (₹)" htmlFor="consultationFee" error={errors.consultationFee} required><Input type="number" min="0" {...register('consultationFee')} /></FormField>
          <FormField label="Follow-up fee (₹)" htmlFor="followUpFee" error={errors.followUpFee} required><Input type="number" min="0" {...register('followUpFee')} /></FormField>
          <FormField label="Emergency fee (₹)" htmlFor="emergencyFee" error={errors.emergencyFee} required><Input type="number" min="0" {...register('emergencyFee')} /></FormField>
          <FormField label="Consultation duration" htmlFor="consultationDuration" error={errors.consultationDuration}><Select {...register('consultationDuration')}><option value="15">15 minutes</option><option value="20">20 minutes</option><option value="30">30 minutes</option><option value="45">45 minutes</option><option value="60">60 minutes</option></Select></FormField>
          <FormField label="Doctor status" htmlFor="status" error={errors.status}><Select {...register('status')}><option>Active</option><option>Inactive</option></Select></FormField>
        </div>
      </Section>

      <Section number="04" title="Weekly availability" description="Configure working and break hours independently for each day.">
        <div className="mb-5 flex flex-col gap-3 rounded-xl bg-muted/60 p-4 lg:flex-row lg:items-center">
          <div className="flex items-center gap-2 text-sm font-semibold text-foreground"><Copy className="h-4 w-4 text-primary" />Copy schedule</div>
          <Select value={copyDay} onChange={(event) => setCopyDay(event.target.value)} className="lg:w-36" aria-label="Copy schedule from day">{weekDays.map((day) => <option key={day}>{day}</option>)}</Select>
          <div className="flex flex-wrap gap-2">
            {weekDays.filter((day) => day !== copyDay).map((day) => (
              <label key={day} className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-card px-2 py-1.5 text-xs text-muted-foreground">
                <input type="checkbox" checked={copyTargets.includes(day)} onChange={(event) => setCopyTargets((current) => event.target.checked ? [...current, day] : current.filter((item) => item !== day))} className="accent-primary" />
                {day.slice(0, 3)}
              </label>
            ))}
          </div>
          <Button type="button" variant="outline" size="sm" onClick={copyAvailability}><Copy className="h-3.5 w-3.5" />Copy</Button>
        </div>
        <div className="space-y-3">
          {weekDays.map((day) => {
            const dayAvailable = values.availability?.[day]?.available;
            const dayErrors = errors.availability?.[day];
            return (
              <div key={day} className="grid gap-3 rounded-xl border border-border p-4 lg:grid-cols-[150px_1fr_1fr_1fr_1fr] lg:items-start">
                <label className="flex items-center justify-between gap-3 lg:justify-start">
                  <span className="text-sm font-semibold text-foreground">{day}</span>
                  <span className="relative inline-flex">
                    <input type="checkbox" className="peer sr-only" {...register(`availability.${day}.available`)} />
                    <span className="h-6 w-11 rounded-full bg-slate-200 transition peer-checked:bg-primary" />
                    <span className="absolute left-1 top-1 h-4 w-4 rounded-full bg-white transition peer-checked:translate-x-5" />
                  </span>
                </label>
                {dayAvailable ? (
                  <>
                    <FormField label="Start time" htmlFor={`${day}-start`} error={dayErrors?.startTime}><Input id={`${day}-start`} type="time" {...register(`availability.${day}.startTime`)} /></FormField>
                    <FormField label="End time" htmlFor={`${day}-end`} error={dayErrors?.endTime}><Input id={`${day}-end`} type="time" {...register(`availability.${day}.endTime`)} /></FormField>
                    <FormField label="Break start" htmlFor={`${day}-break-start`} error={dayErrors?.breakStart}><Input id={`${day}-break-start`} type="time" {...register(`availability.${day}.breakStart`)} /></FormField>
                    <FormField label="Break end" htmlFor={`${day}-break-end`} error={dayErrors?.breakEnd}><Input id={`${day}-break-end`} type="time" {...register(`availability.${day}.breakEnd`)} /></FormField>
                  </>
                ) : (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground lg:col-span-4 lg:h-11"><Clock3 className="h-4 w-4 text-slate-400" />Not available on {day}</div>
                )}
              </div>
            );
          })}
        </div>
      </Section>

      <div className="sticky bottom-0 z-20 -mx-4 flex flex-col-reverse gap-3 border-t border-slate-200 bg-card/95 px-4 py-4 backdrop-blur sm:mx-0 sm:flex-row sm:justify-end sm:rounded-xl sm:border">
        <Button type="button" variant="outline" onClick={() => navigate(doctor ? `/doctors/${doctor.id}` : '/doctors')} disabled={isSubmitting}>Cancel</Button>
        <Button type="submit" disabled={isSubmitting}>{isSubmitting ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}{isSubmitting ? 'Saving doctor...' : doctor ? 'Save changes' : 'Save doctor'}</Button>
      </div>
    </form>
  );
}
