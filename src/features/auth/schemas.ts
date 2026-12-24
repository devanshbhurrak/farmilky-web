import { z } from 'zod';

export const INDIAN_PHONE_REGEX = /^[6-9]\d{9}$/;

export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Password must contain an uppercase letter')
  .regex(/[0-9]/, 'Password must contain a number');

export const loginFormSchema = z.object({
  emailOrPhone: z.string().trim().min(1, 'Enter your phone number or email'),
  password: z.string().min(1, 'Enter your password'),
});

export type LoginFormValues = z.infer<typeof loginFormSchema>;

export const signupFormSchema = z.object({
  name: z.string().trim().min(1, 'Enter your full name').max(120, 'Name is too long'),
  phone: z
    .string()
    .trim()
    .regex(INDIAN_PHONE_REGEX, 'Enter a valid 10-digit Indian mobile number'),
  email: z
    .string()
    .trim()
    .optional()
    .refine((val) => !val || z.string().email().safeParse(val).success, {
      message: 'Enter a valid email address',
    }),
  password: passwordSchema,
});

export type SignupFormValues = z.infer<typeof signupFormSchema>;

export function checkPasswordRules(value: string) {
  return {
    minLength: value.length >= 8,
    hasUpper: /[A-Z]/.test(value),
    hasDigit: /[0-9]/.test(value),
  };
}
