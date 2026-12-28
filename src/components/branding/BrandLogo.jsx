import { cn } from '@/utils/cn';
import fullLogo from '@/assets/images/branding/careindia-logo.svg';
import iconLogo from '@/assets/images/branding/careindia-icon.svg';
import compactLogo from '@/assets/images/branding/careindia-sidebar-logo.svg';
import compactLightLogo from '@/assets/images/branding/careindia-sidebar-logo-light.svg';

const logoAssets = {
  full: { src: fullLogo, className: 'h-auto w-[240px]' },
  icon: { src: iconLogo, className: 'h-11 w-11' },
  compact: { src: compactLogo, className: 'h-10 w-auto' },
  compactLight: { src: compactLightLogo, className: 'h-10 w-auto' },
};

export function BrandLogo({ variant = 'full', className = '', priority = false }) {
  const asset = logoAssets[variant];

  return (
    <img
      src={asset.src}
      alt="CareIndia Clinic"
      className={cn(asset.className, className)}
      loading={priority ? 'eager' : 'lazy'}
    />
  );
}
