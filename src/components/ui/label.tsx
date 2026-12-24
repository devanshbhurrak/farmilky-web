import type { LabelHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  required?: boolean;
}

export function Label({ className, required, children, ...props }: LabelProps) {
  return (
    <label className={cn('block text-sm font-semibold text-[#1c241e]', className)} {...props}>
      {children}
      {required && (
        <span className="ml-1 text-[#b91c1c]" aria-hidden="true">
          *
        </span>
      )}
    </label>
  );
}
