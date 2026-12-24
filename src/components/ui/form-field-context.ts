import { createContext, useContext } from 'react';

export interface FormFieldControlState {
  controlId: string;
  describedBy?: string;
  invalid: boolean;
  required: boolean;
}

export const FormFieldContext = createContext<FormFieldControlState | null>(null);

export function useFormFieldControl(): FormFieldControlState | null {
  return useContext(FormFieldContext);
}
