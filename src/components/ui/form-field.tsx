import { useId, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { FormFieldContext } from './form-field-context';
import { Label } from './label';

export interface FormFieldProps {
  label: string;
  htmlFor?: string;
  error?: string;
  helperText?: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
}

/**
 * Connects a visible <Label>, helper text, and error message to its form control
 * via htmlFor, aria-invalid, and aria-describedby.
 */
export function FormField({ label, htmlFor, error, helperText, required, className, children }: FormFieldProps) {
  const generatedId = useId();
  const fieldId = htmlFor ?? generatedId;
  const helperId = helperText && !error ? `${fieldId}-helper` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;
  const describedBy = [helperId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <FormFieldContext.Provider
      value={{
        controlId: fieldId,
        describedBy,
        invalid: Boolean(error),
        required: Boolean(required),
      }}
    >
      <div className={cn('space-y-1.5', className)}>
        <Label htmlFor={fieldId} required={required}>
          {label}
        </Label>
        {children}
        {helperText && !error && (
          <p id={helperId} className="text-xs text-[#5f6b63]">
            {helperText}
          </p>
        )}
        {error && (
          <p id={errorId} role="alert" className="text-xs font-medium text-[#b91c1c]">
            {error}
          </p>
        )}
      </div>
    </FormFieldContext.Provider>
  );
}
