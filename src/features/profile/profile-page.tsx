import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/features/auth/auth-context';
import { ApiError } from '@/lib/api-client';
import { typedZodResolver } from '@/lib/resolver';
import { profileApi } from './profile-api';

const profileSchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  preferredTimeSlot: z.enum(['morning', 'evening', 'anytime']),
  defaultDeliveryNotes: z.string().max(500, 'Notes must be at most 500 characters').optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export function ProfilePage() {
  const { user, refreshProfile } = useAuth();
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const form = useForm<ProfileFormValues>({
    resolver: typedZodResolver(profileSchema),
    defaultValues: {
      name: user?.name ?? '',
      preferredTimeSlot: user?.preferredTimeSlot ?? 'anytime',
      defaultDeliveryNotes: user?.defaultDeliveryNotes ?? '',
    },
  });

  async function onSubmit(values: ProfileFormValues) {
    if (saving) return;
    setSaving(true);
    setSaveError(null);
    try {
      const updated = await profileApi.update({
        name: values.name,
        preferredTimeSlot: values.preferredTimeSlot,
        defaultDeliveryNotes: values.defaultDeliveryNotes?.trim() ?? '',
      });
      await refreshProfile();
      form.reset({
        name: updated.name,
        preferredTimeSlot: updated.preferredTimeSlot ?? 'anytime',
        defaultDeliveryNotes: updated.defaultDeliveryNotes ?? '',
      });
      toast.success('Profile updated.');
    } catch (err) {
      setSaveError(err instanceof ApiError ? err.message : 'Unable to update profile.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="app-container max-w-2xl py-10 sm:py-12">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-widest text-[#9a4200]">Account Settings</p>
        <h1 className="font-display mt-1 text-3xl font-bold text-[#2e5a38] sm:text-4xl">My Profile</h1>
        <p className="mt-1 text-sm text-[#5f6b63]">
          Update your contact information and preferred delivery instructions.
        </p>
      </div>

      <Card className="p-6">
        {saveError && (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-sm font-medium text-[#b91c1c]"
          >
            {saveError}
          </div>
        )}

        <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-5">
          <FormField label="Full name" error={form.formState.errors.name?.message} required>
            <Input {...form.register('name')} />
          </FormField>

          <div className="space-y-1">
            <FormField label="Mobile number">
              <Input value={user?.phone ?? ''} disabled readOnly aria-readonly="true" />
            </FormField>
            <p className="text-xs text-[#5f6b63]">
              Phone number changes are currently unavailable without verification. Contact support to update your login number.
            </p>
          </div>

          <FormField
            label="Preferred delivery slot"
            error={form.formState.errors.preferredTimeSlot?.message}
          >
            <Select
              {...form.register('preferredTimeSlot')}
              options={[
                { value: 'anytime', label: 'Anytime' },
                { value: 'morning', label: 'Morning' },
                { value: 'evening', label: 'Evening' },
              ]}
            />
          </FormField>

          <FormField
            label="Default delivery notes"
            error={form.formState.errors.defaultDeliveryNotes?.message}
          >
            <Textarea
              rows={3}
              placeholder="Gate code, drop-off spot, bell preference..."
              {...form.register('defaultDeliveryNotes')}
            />
          </FormField>

          <div className="flex flex-wrap gap-3 pt-2">
            <Button type="submit" isLoading={saving}>
              Save Changes
            </Button>
            {form.formState.isDirty && (
              <Button type="button" variant="ghost" onClick={() => form.reset()}>
                Cancel
              </Button>
            )}
          </div>
        </form>
      </Card>
    </section>
  );
}
