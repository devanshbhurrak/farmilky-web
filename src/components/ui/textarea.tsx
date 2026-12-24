import { forwardRef, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';
import { useFormFieldControl } from './form-field-context';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      className,
      hasError,
      rows = 4,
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
      <textarea
        ref={ref}
        id={id ?? field?.controlId}
        rows={rows}
        aria-describedby={describedBy}
        aria-invalid={hasError || field?.invalid || ariaInvalid || undefined}
        aria-required={ariaRequired ?? (field?.required ? true : undefined)}
        className={cn(
          'w-full rounded-xl border bg-white px-3.5 py-2.5 text-base text-[#1c241e] placeholder:text-[#5f6b63]/80 transition-colors sm:text-sm',
          hasError || field?.invalid
            ? 'border-[#b91c1c] focus-visible:outline-[#b91c1c]'
            : 'border-[#cbbba5] hover:border-[#2e5a38]/60 focus-visible:border-[#2e5a38]',
          'disabled:cursor-not-allowed disabled:bg-[#f1eae0] disabled:text-[#5f6b63]',
          className,
        )}
        {...props}
      />
    );
  },
);

Textarea.displayName = 'Textarea';
