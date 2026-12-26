import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { brandConfig } from '@/config/brand';
import { usePageSeo } from '@/lib/seo';
import { ApiError } from '@/lib/api-client';
import { typedZodResolver } from '@/lib/resolver';
import { contactApi, contactFormSchema, type ContactFormValues } from './contact-api';

export function ContactPage() {
  usePageSeo({
    title: 'Contact Farmilky — Support & Delivery Inquiries',
    description:
      'Reach Farmilky by phone, WhatsApp, email, or our online contact form for questions about fresh dairy products, delivery schedules, or subscriptions.',
    path: '/contact',
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: typedZodResolver(contactFormSchema),
    defaultValues: { name: '', email: '', message: '' },
  });

  const messageValue = useWatch({ control, name: 'message', defaultValue: '' }) ?? '';

  async function onSubmit(values: ContactFormValues) {
    setFormError(null);
    setSubmitted(false);
    try {
      await contactApi.submit(values);
      reset();
      setSubmitted(true);
      toast.success('Message sent! Our team will get back to you.');
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Unable to send your message. Please try again.');
    }
  }

  return (
    <section className="app-container py-12 sm:py-16">
      <div className="mx-auto max-w-4xl space-y-8">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-[#9a4200]">Support</p>
          <h1 className="font-display mt-2 text-3xl font-bold text-[#2e5a38] sm:text-4xl">Contact {brandConfig.name}</h1>
          <p className="mt-2 text-sm text-[#5f6b63] sm:text-base">
            Have a question about products, delivery schedules, or your account? Send us a message.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-5">
          <div className="space-y-4 md:col-span-2">
            <Card className="space-y-4 p-5">
              <h2 className="font-display text-lg font-semibold text-[#1c241e]">Delivery Hours</h2>
              <p className="text-sm text-[#4a554e]">{brandConfig.morningHours}</p>
              <p className="text-sm text-[#4a554e]">{brandConfig.eveningHours}</p>

              {(brandConfig.supportPhone || brandConfig.supportWhatsapp || brandConfig.supportEmail || brandConfig.supportAddress) && (
                <div className="space-y-2.5 border-t border-[#e6dcce] pt-4 text-sm text-[#4a554e]">
                  {brandConfig.supportPhone && (
                    <a
                      href={`tel:${(() => {
                        const digits = brandConfig.supportPhone.replace(/\D/g, '');
                        return digits.length === 10 ? `+91${digits}` : `+${digits}`;
                      })()}`}
                      className="flex items-center gap-2 hover:text-[#2e5a38]"
                    >
                      <Phone className="h-4 w-4 text-[#2e5a38]" aria-hidden="true" />
                      {brandConfig.supportPhone}
                    </a>
                  )}
                  {brandConfig.supportWhatsapp && (
                    <a
                      href={`https://wa.me/${(() => {
                        const digits = brandConfig.supportWhatsapp.replace(/\D/g, '');
                        return digits.length === 10 ? `91${digits}` : digits;
                      })()}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 hover:text-[#2e5a38]"
                    >
                      <MessageCircle className="h-4 w-4 text-[#2e5a38]" aria-hidden="true" />
                      WhatsApp: {brandConfig.supportWhatsapp}
                    </a>
                  )}
                  {brandConfig.supportEmail && (
                    <a href={`mailto:${brandConfig.supportEmail}`} className="flex items-center gap-2 hover:text-[#2e5a38]">
                      <Mail className="h-4 w-4 text-[#2e5a38]" aria-hidden="true" />
                      {brandConfig.supportEmail}
                    </a>
                  )}
                  {brandConfig.supportAddress && (
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(brandConfig.supportAddress)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-start gap-2 hover:text-[#2e5a38]"
                    >
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#2e5a38]" aria-hidden="true" />
                      <span>{brandConfig.supportAddress}</span>
                    </a>
                  )}
                </div>
              )}
            </Card>
          </div>

          <Card className="p-6 md:col-span-3">
            {submitted && (
              <div
                role="status"
                className="mb-4 rounded-xl border border-[#bbf7d0] bg-[#ecfdf3] px-4 py-3 text-sm font-medium text-[#166534]"
              >
                Thanks for reaching out! We have received your message.
              </div>
            )}

            {formError && (
              <div
                role="alert"
                className="mb-4 rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-sm font-medium text-[#b91c1c]"
              >
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
              <FormField label="Your name" error={errors.name?.message} required>
                <Input type="text" autoComplete="name" placeholder="Full name" {...register('name')} />
              </FormField>

              <FormField label="Email address" error={errors.email?.message} required>
                <Input type="email" autoComplete="email" placeholder="you@example.com" {...register('email')} />
              </FormField>

              <FormField
                label="Message"
                error={errors.message?.message}
                helperText={`${messageValue.length}/2000 characters`}
                required
              >
                <Textarea rows={5} maxLength={2000} placeholder="How can we help?" {...register('message')} />
              </FormField>

              <Button type="submit" size="lg" className="w-full" isLoading={isSubmitting}>
                Send Message
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </section>
  );
}
