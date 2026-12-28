import { patientInitials } from '@/modules/patients/utils/patientUtils';
import { cn } from '@/utils/cn';

const sizes = {
  sm: 'h-9 w-9 text-xs',
  md: 'h-12 w-12 text-sm',
  lg: 'h-20 w-20 text-xl',
};

export function PatientAvatar({ patient, size = 'md', className }) {
  if (patient.profilePhoto) {
    return (
      <img
        src={patient.profilePhoto}
        alt={`${patient.fullName} profile`}
        className={cn('rounded-full object-cover ring-2 ring-white', sizes[size], className)}
      />
    );
  }

  return (
    <span className={cn(
      'flex shrink-0 items-center justify-center rounded-full bg-mint font-bold text-primary ring-1 ring-primary/15',
      sizes[size],
      className,
    )}>
      {patientInitials(patient.fullName)}
    </span>
  );
}
