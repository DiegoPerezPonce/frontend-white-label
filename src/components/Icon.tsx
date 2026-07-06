import type { LucideIcon, LucideProps } from 'lucide-react';

type IconSize = 'sm' | 'md' | 'lg';

interface IconProps extends Omit<LucideProps, 'ref'> {
  icon: LucideIcon;
  size?: IconSize;
}

const SIZE_MAP: Record<IconSize, number> = {
  sm: 16,
  md: 20,
  lg: 24,
};

export function Icon({
  icon: LucideIconComponent,
  size = 'md',
  className = '',
  strokeWidth = 2,
  'aria-hidden': ariaHidden,
  ...props
}: IconProps) {
  return (
    <LucideIconComponent
      size={SIZE_MAP[size]}
      strokeWidth={strokeWidth}
      className={`icon icon--${size} ${className}`.trim()}
      aria-hidden={ariaHidden ?? true}
      {...props}
    />
  );
}
