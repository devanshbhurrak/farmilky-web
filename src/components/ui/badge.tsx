import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export type BadgeVariant = 'neutral' | 'primary' | 'accent' | 'success' | 'warning' | 'danger' | 'info';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const variantClasses: Record<BadgeVariant, string> = {
  neutral: 'bg-[#f1eae0] text-[#4a554e] border-[#e6dcce]',
  primary: 'bg-[#ebf2ec] text-[#2e5a38] border-[#cfe0d2]',
  accent: 'bg-[#fef3e7] text-[#9a4200] border-[#f6d5b2]',
  success: 'bg-[#ecfdf3] text-[#166534] border-[#bbf7d0]',
  warning: 'bg-[#fffbeb] text-[#92400e] border-[#fde68a]',
  danger: 'bg-[#fef2f2] text-[#b91c1c] border-[#fecaca]',
  info: 'bg-[#eff6ff] text-[#1d4ed8] border-[#bfdbfe]',
};

export function Badge({ className, variant = 'neutral', ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap',
        variantClasses[variant],
        className,
      )}
      {...props}
    />
  );
}
