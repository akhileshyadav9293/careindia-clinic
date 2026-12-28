import { doctorInitials } from '@/modules/doctors/utils/doctorHelpers';
import { cn } from '@/utils/cn';

const sizes = {
  sm: 'h-10 w-10 text-xs',
  md: 'h-12 w-12 text-sm',
  lg: 'h-24 w-24 text-2xl',
};

export function DoctorAvatar({ doctor, size = 'md', className }) {
  if (doctor.profilePhoto) {
    return (
      <img
        src={doctor.profilePhoto}
        alt={`${doctor.fullName} profile`}
        className={cn('rounded-full object-cover ring-2 ring-card', sizes[size], className)}
      />
    );
  }
  return (
    <span className={cn(
      'flex shrink-0 items-center justify-center rounded-full bg-mint font-bold text-primary ring-1 ring-primary/15',
      sizes[size],
      className,
    )}>
      {doctorInitials(doctor.fullName)}
    </span>
  );
}
