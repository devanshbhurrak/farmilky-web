import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { ConfirmDialog } from '@/components/feedback/confirm-dialog';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog } from '@/components/ui/dialog';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ApiError } from '@/lib/api-client';
import { formatDateIN, todayIST } from '@/lib/date';
import { typedZodResolver } from '@/lib/resolver';
import type { SubscriptionDetail } from '@/types';
import {
  useCancelSubscription,
  useCancelVacation,
  usePauseSubscription,
  useResumeSubscription,
  useSetVacation,
} from './subscription-hooks';
import {
  pauseSubscriptionFormSchema,
  vacationFormSchema,
  type PauseSubscriptionFormValues,
  type VacationFormValues,
} from './subscription-schemas';

export interface SubscriptionLifecycleControlsProps {
  subscription: SubscriptionDetail;
}

export function SubscriptionLifecycleControls({ subscription }: SubscriptionLifecycleControlsProps) {
  const pauseSub = usePauseSubscription(subscription.id);
  const resumeSub = useResumeSubscription(subscription.id);
  const cancelSub = useCancelSubscription(subscription.id);
  const setVacation = useSetVacation(subscription.id);
  const cancelVacation = useCancelVacation(subscription.id);

  const [pauseOpen, setPauseOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const pauseForm = useForm<PauseSubscriptionFormValues>({
    resolver: typedZodResolver(pauseSubscriptionFormSchema),
    defaultValues: { reason: '' },
  });

  const vacationForm = useForm<VacationFormValues>({
    resolver: typedZodResolver(vacationFormSchema),
    defaultValues: {
      vacationFrom: subscription.vacationFrom ?? todayIST(),
      vacationUntil: subscription.vacationUntil ?? '',
    },
  });

  const hasVacation = Boolean(subscription.vacationFrom && subscription.vacationUntil);

  async function onPause(values: PauseSubscriptionFormValues) {
    if (pauseSub.isPending) return;
    setActionError(null);
    try {
      await pauseSub.mutateAsync({ reason: values.reason?.trim() || undefined });
      pauseForm.reset();
      setPauseOpen(false);
      toast.success('Subscription paused.');
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Unable to pause subscription.');
    }
  }

  async function onResume() {
    if (resumeSub.isPending) return;
    setActionError(null);
    try {
      await resumeSub.mutateAsync();
      toast.success('Subscription resumed.');
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Unable to resume subscription.');
    }
  }

  async function onCancel() {
    if (cancelSub.isPending) return;
    setActionError(null);
    try {
      await cancelSub.mutateAsync();
      setCancelOpen(false);
      toast.success('Subscription cancelled.');
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Unable to cancel subscription.');
    }
  }

  async function onSetVacation(values: VacationFormValues) {
    if (setVacation.isPending) return;
    setActionError(null);
    try {
      await setVacation.mutateAsync(values);
      toast.success('Vacation schedule saved.');
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Unable to save vacation dates.');
    }
  }

  async function onCancelVacation() {
    if (cancelVacation.isPending) return;
    setActionError(null);
    try {
      await cancelVacation.mutateAsync();
      vacationForm.reset({ vacationFrom: todayIST(), vacationUntil: '' });
      toast.success('Vacation cancelled.');
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Unable to cancel vacation.');
    }
  }

  return (
    <div className="space-y-6">
      {actionError && (
        <div
          role="alert"
          className="rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-sm font-medium text-[#b91c1c]"
        >
          {actionError}
        </div>
      )}

      {subscription.status === 'active' && (
        <Card className="p-5">
          <h3 className="font-display text-lg font-semibold text-[#1c241e]">Vacation Mode</h3>
          {hasVacation ? (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-[#4a554e]">
                Scheduled vacation:{' '}
                <span className="font-semibold text-[#1c241e]">
                  {formatDateIN(subscription.vacationFrom!)} – {formatDateIN(subscription.vacationUntil!)}
                </span>
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                isLoading={cancelVacation.isPending}
                onClick={() => void onCancelVacation()}
              >
                Cancel Vacation
              </Button>
            </div>
          ) : (
            <form
              onSubmit={vacationForm.handleSubmit(onSetVacation)}
              noValidate
              className="mt-4 grid gap-4 sm:grid-cols-2"
            >
              <FormField
                label="Vacation from"
                error={vacationForm.formState.errors.vacationFrom?.message}
                required
              >
                <Input type="date" min={todayIST()} {...vacationForm.register('vacationFrom')} />
              </FormField>
              <FormField
                label="Vacation until"
                error={vacationForm.formState.errors.vacationUntil?.message}
                required
              >
                <Input type="date" min={todayIST()} {...vacationForm.register('vacationUntil')} />
              </FormField>
              <div className="sm:col-span-2">
                <Button type="submit" isLoading={setVacation.isPending}>
                  Save Vacation
                </Button>
              </div>
            </form>
          )}
        </Card>
      )}

      <Card className="p-5">
        <h3 className="font-display text-lg font-semibold text-[#1c241e]">Subscription Status</h3>
        <p className="mt-1 text-sm text-[#5f6b63]">
          {subscription.status === 'active'
            ? 'Pause deliveries temporarily or permanently cancel this subscription.'
            : subscription.status === 'paused'
              ? 'This subscription is currently paused. Resume anytime to restart deliveries.'
              : 'This subscription has been cancelled. Previous deliveries and account balances are unaffected.'}
        </p>

        <div className="mt-4 flex flex-wrap gap-3">
          {subscription.status === 'active' && (
            <Button type="button" variant="outline" onClick={() => setPauseOpen(true)}>
              Pause Subscription
            </Button>
          )}
          {subscription.status === 'paused' && (
            <Button type="button" isLoading={resumeSub.isPending} onClick={() => void onResume()}>
              Resume Subscription
            </Button>
          )}
          {subscription.status !== 'cancelled' && (
            <Button type="button" variant="danger" onClick={() => setCancelOpen(true)}>
              Cancel Subscription
            </Button>
          )}
        </div>
      </Card>

      <Dialog
        open={pauseOpen}
        onClose={() => setPauseOpen(false)}
        title="Pause Subscription"
        description="Deliveries will stop until you resume this plan."
      >
        <form onSubmit={pauseForm.handleSubmit(onPause)} noValidate className="space-y-4">
          <FormField
            label="Reason (optional)"
            error={pauseForm.formState.errors.reason?.message}
          >
            <Textarea rows={3} placeholder="Travelling, temporary break, etc." {...pauseForm.register('reason')} />
          </FormField>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setPauseOpen(false)}>
              Keep Active
            </Button>
            <Button type="submit" isLoading={pauseSub.isPending}>
              Confirm Pause
            </Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={() => void onCancel()}
        title="Cancel subscription?"
        description="Cancelling stops all future deliveries. Existing deliveries and any pending balance remain unchanged."
        confirmLabel="Yes, Cancel Subscription"
        destructive
        isLoading={cancelSub.isPending}
      />
    </div>
  );
}
