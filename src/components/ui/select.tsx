import { forwardRef, type SelectHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useFormFieldControl } from './form-field-context';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  hasError?: boolean;
  options?: SelectOption[];
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      className,
      hasError,
      options,
      children,
      id,
      'aria-describedby': ariaDescribedBy,
      'aria-invalid': ariaInvalid,
      'aria-required': ariaRequired,
      ...props
    },
    ref,
  ) => {
    const field = useFormFieldControl();
    const describedBy =
      [ariaDescribedBy, field?.describedBy].filter(Boolean).join(' ') || undefined;
    return (
      <div className="relative w-full">
        <select
          ref={ref}
          id={id ?? field?.controlId}
          aria-describedby={describedBy}
          aria-invalid={hasError || field?.invalid || ariaInvalid || undefined}
          aria-required={ariaRequired ?? (field?.required ? true : undefined)}
          className={cn(
            'h-11 w-full appearance-none rounded-xl border bg-white pl-3.5 pr-10 text-base text-[#1c241e] transition-colors sm:text-sm',
            hasError || field?.invalid
              ? 'border-[#b91c1c] focus-visible:outline-[#b91c1c]'
              : 'border-[#cbbba5] hover:border-[#2e5a38]/60 focus-visible:border-[#2e5a38]',
            'disabled:cursor-not-allowed disabled:bg-[#f1eae0] disabled:text-[#5f6b63]',
            className,
          )}
          {...props}
        >
          {options
            ? options.map((opt) => (
                <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                  {opt.label}
                </option>
              ))
            : children}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5f6b63]"
          aria-hidden="true"
        />
      </div>
    );
  },
);

Select.displayName = 'Select';
