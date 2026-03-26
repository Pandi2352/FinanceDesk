import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

type BadgeVariant = 'success' | 'danger' | 'warning' | 'info' | 'purple' | 'default';

interface BadgeProps {
  variant?: BadgeVariant;
  icon?: LucideIcon;
  children: ReactNode;
  className?: string;
}

const variantStyles: Record<BadgeVariant, string> = {
  success: 'bg-success-500/10 text-success-600',
  danger: 'bg-danger-500/10 text-danger-600',
  warning: 'bg-accent-500/10 text-accent-600',
  info: 'bg-blue-500/10 text-blue-600',
  purple: 'bg-purple-500/10 text-purple-600',
  default: 'bg-subtle/10 text-subtle',
};

export default function Badge({ variant = 'default', icon: Icon, children, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-1 text-[10px] font-semibold rounded uppercase tracking-wider ${variantStyles[variant]} ${className}`}
    >
      {Icon && <Icon className="w-3 h-3" />}
      {children}
    </span>
  );
}
