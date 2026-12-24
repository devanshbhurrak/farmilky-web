import { z } from 'zod';
import { env } from '@/config/env';
import { apiClient } from '@/lib/api-client';
import { unwrapData } from '@/lib/utils';
import type { ApiSuccessResponse, ContactMessage } from '@/types';

export const contactFormSchema = z.object({
  name: z.string().trim().min(1, 'Enter your name').max(120, 'Name is too long'),
  email: z.string().trim().email('Enter a valid email address').max(160, 'Email is too long'),
  message: z.string().trim().min(1, 'Enter your message').max(2000, 'Message must be 2000 characters or fewer'),
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;

export const contactApi = {
  async submit(values: ContactFormValues): Promise<ContactMessage> {
    const res = await apiClient.post<ApiSuccessResponse<ContactMessage>>('/api/contact', {
      name: values.name.trim(),
      email: values.email.trim(),
      message: values.message.trim(),
      tenantSlug: env.tenantSlug,
    });
    return unwrapData<ContactMessage>(res);
  },
};
