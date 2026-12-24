import { z } from 'zod';
import { todayIST } from '@/lib/date';

export const checkoutFormSchema = z.object({
  street: z.string().trim().min(1, 'Enter your street address').max(255, 'Address is too long'),
  city: z.string().trim().min(1, 'Enter your city').max(120, 'City name is too long'),
  state: z.string().trim().min(1, 'Enter your state').max(120, 'State name is too long'),
  pincode: z.string().trim().regex(/^[0-9]{6}$/, 'Enter a valid 6-digit pincode'),
  deliveryDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Select a valid delivery date')
    .refine((val) => val >= todayIST(), { message: 'Delivery date cannot be in the past' }),
  deliverySlot: z.enum(['morning', 'evening']),
  billingMode: z.enum(['pay_at_delivery', 'subscription_ledger']),
});

export type CheckoutFormValues = z.infer<typeof checkoutFormSchema>;
