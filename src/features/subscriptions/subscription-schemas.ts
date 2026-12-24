import { z } from 'zod';
import { todayIST } from '@/lib/date';
import type { WeekDay } from '@/types';

export const WEEK_DAYS: WeekDay[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

export const createSubscriptionFormSchema = z
  .object({
    productId: z.string().uuid('Select a valid product'),
    variantId: z.string().uuid().optional().or(z.literal('')),
    deliverySlotMode: z.enum(['morning', 'evening', 'both']),
    morningQty: z.coerce.number().optional(),
    eveningQty: z.coerce.number().optional(),
    deliverySchedule: z.enum(['daily', 'alternate', 'weekly', 'custom']),
    customDays: z.array(z.enum(['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'])),
    startDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Select a valid start date')
      .refine((val) => val >= todayIST(), { message: 'Start date cannot be in the past' }),
  })
  .superRefine((val, ctx) => {
    if (
      (val.deliverySlotMode === 'morning' || val.deliverySlotMode === 'both') &&
      (val.morningQty === undefined || Number.isNaN(val.morningQty) || val.morningQty < 0.001)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Quantity must be at least 0.001',
        path: ['morningQty'],
      });
    }
    if (
      (val.deliverySlotMode === 'evening' || val.deliverySlotMode === 'both') &&
      (val.eveningQty === undefined || Number.isNaN(val.eveningQty) || val.eveningQty < 0.001)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Quantity must be at least 0.001',
        path: ['eveningQty'],
      });
    }
    if (val.deliverySchedule === 'custom' && val.customDays.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Select at least one delivery day for a custom schedule',
        path: ['customDays'],
      });
    }
  });

export type CreateSubscriptionFormValues = z.infer<typeof createSubscriptionFormSchema>;

export const pauseSubscriptionFormSchema = z.object({
  reason: z.string().max(500, 'Reason must be at most 500 characters').optional(),
});

export type PauseSubscriptionFormValues = z.infer<typeof pauseSubscriptionFormSchema>;

export const vacationFormSchema = z
  .object({
    vacationFrom: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Select a valid start date')
      .refine((val) => val >= todayIST(), { message: 'Start date must be today or later' }),
    vacationUntil: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Select a valid end date'),
  })
  .superRefine((val, ctx) => {
    if (val.vacationFrom && val.vacationUntil && !(val.vacationFrom < val.vacationUntil)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'End date must be after start date',
        path: ['vacationUntil'],
      });
    }
  });

export type VacationFormValues = z.infer<typeof vacationFormSchema>;
