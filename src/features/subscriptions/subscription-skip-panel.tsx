import { useState } from 'react';
import { CalendarDays, Palmtree } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ApiError } from '@/lib/api-client';
import { addDaysIST, formatDateIN, todayIST } from '@/lib/date';
import type { SubscriptionDetail } from '@/types';
import { useSkipDelivery, useUnskipDelivery } from './subscription-hooks';

export interface SubscriptionSkipPanelProps {
  subscription: SubscriptionDetail;
}

function daysBetween(from: string, to: string): number {
  const [fromYear, fromMonth, fromDay] = from.split('-').map(Number);
  const [toYear, toMonth, toDay] = to.split('-').map(Number);
  return Math.round(
    (Date.UTC(toYear ?? 1970, (toMonth ?? 1) - 1, toDay ?? 1) -
      Date.UTC(fromYear ?? 1970, (fromMonth ?? 1) - 1, fromDay ?? 1)) /
      86_400_000,
  );
}

function isScheduledDate(subscription: SubscriptionDetail, date: string): boolean {
  const schedule = subscription.deliverySchedule;
  if (schedule === 'custom') {
    const dayName = new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      timeZone: 'UTC',
    }).format(new Date(`${date}T00:00:00Z`));
    return (subscription.customDays ?? []).some((day) => day === dayName);
  }
  if (schedule !== 'alternate' && schedule !== 'weekly') return true;
  const anchor = subscription.nextDeliveryDate ?? subscription.startDate;
  if (!anchor) return true;
  const step = schedule === 'alternate' ? 2 : 7;
  return daysBetween(anchor.slice(0, 10), date) % step === 0;
}

export function SubscriptionSkipPanel({ subscription }: SubscriptionSkipPanelProps) {
  const skipDelivery = useSkipDelivery(subscription.id);
  const unskipDelivery = useUnskipDelivery(subscription.id);
  const [busyDate, setBusyDate] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const today = todayIST();
  const skippedSet = new Set(subscription.skippedDates ?? []);
  const upcomingDates = Array.from({ length: 14 }, (_, i) => addDaysIST(today, i)).filter(
    (date) => skippedSet.has(date) || isScheduledDate(subscription, date),
  );
  const isActive = subscription.status === 'active';

  function isOnVacation(date: string): boolean {
    if (!subscription.vacationFrom || !subscription.vacationUntil) return false;
    return date >= subscription.vacationFrom && date <= subscription.vacationUntil;
  }

  async function handleToggleSkip(date: string, isSkipped: boolean) {
    if (busyDate) return;
    setActionError(null);
    setBusyDate(date);
    try {
      if (isSkipped) {
        await unskipDelivery.mutateAsync({ date });
        toast.success(`Delivery on ${formatDateIN(date)} restored.`);
      } else {
        await skipDelivery.mutateAsync({ date });
        toast.success(`Delivery on ${formatDateIN(date)} skipped.`);
      }
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Unable to update delivery date.');
    } finally {
      setBusyDate(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-sm text-[#5f6b63]">
        <CalendarDays className="h-4 w-4 text-[#2e5a38]" aria-hidden="true" />
        <span>
          {isActive
            ? 'Skip or restore upcoming delivery dates for the next 14 days.'
            : 'Delivery skipping is only available while the subscription is active.'}
        </span>
      </div>

      {actionError && (
        <div
          role="alert"
          className="rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-sm font-medium text-[#b91c1c]"
        >
          {actionError}
        </div>
      )}

      <div className="grid gap-2.5 sm:grid-cols-2">
        {upcomingDates.map((date) => {
          const isSkipped = skippedSet.has(date);
          const onVacation = isOnVacation(date);
          const pending = busyDate === date;

          return (
            <div
              key={date}
              className="flex items-center justify-between gap-3 rounded-xl border border-[#e6dcce] bg-white px-4 py-3"
            >
              <div>
                <p className="text-sm font-semibold text-[#1c241e]">{formatDateIN(date)}</p>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {onVacation && (
                    <Badge variant="warning">
                      <Palmtree className="mr-1 h-3 w-3" aria-hidden="true" />
                      Vacation
                    </Badge>
                  )}
                  {isSkipped && <Badge variant="neutral">Skipped</Badge>}
                  {!onVacation && !isSkipped && <Badge variant="success">Scheduled</Badge>}
                </div>
              </div>

              {isActive && !onVacation && (
                <Button
                  type="button"
                  size="sm"
                  variant={isSkipped ? 'outline' : 'ghost'}
                  isLoading={pending}
                  disabled={Boolean(busyDate) && !pending}
                  onClick={() => void handleToggleSkip(date, isSkipped)}
                >
                  {isSkipped ? 'Unskip' : 'Skip'}
                </Button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
