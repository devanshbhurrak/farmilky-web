import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { useProducts } from '@/features/products/product-hooks';
import { ApiError } from '@/lib/api-client';
import { todayIST } from '@/lib/date';
import { typedZodResolver } from '@/lib/resolver';
import { cn } from '@/lib/utils';
import type { CreateSubscriptionPayload, WeekDay } from '@/types';
import { useCreateSubscription } from './subscription-hooks';
import {
  createSubscriptionFormSchema,
  WEEK_DAYS,
  type CreateSubscriptionFormValues,
} from './subscription-schemas';

const QTY_PRESETS = [0.5, 1, 1.5, 2];

export function SubscriptionCreatePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialProductId = searchParams.get('productId') ?? '';
  const initialVariantId = searchParams.get('variantId') ?? '';

  const { data: productsData, isLoading: loadingProducts, isError: productsError, refetch } = useProducts({
    availability: 'available',
    limit: 50,
  });
  const createSubscription = useCreateSubscription();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const products = productsData?.items ?? [];

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<CreateSubscriptionFormValues>({
    resolver: typedZodResolver(createSubscriptionFormSchema),
    defaultValues: {
      productId: initialProductId,
      variantId: initialVariantId,
      deliverySlotMode: 'morning',
      morningQty: 1,
      eveningQty: 1,
      deliverySchedule: 'daily',
      customDays: [],
      startDate: todayIST(),
    },
  });

  const selectedProductId = useWatch({ control, name: 'productId', defaultValue: initialProductId });
  const deliverySlotMode = useWatch({ control, name: 'deliverySlotMode', defaultValue: 'morning' });
  const deliverySchedule = useWatch({ control, name: 'deliverySchedule', defaultValue: 'daily' });
  const customDays = useWatch({ control, name: 'customDays', defaultValue: [] }) ?? [];

  const selectedProduct = products.find((p) => p.id === selectedProductId);
  const variants = Array.isArray(selectedProduct?.variants) ? selectedProduct.variants : [];

  function toggleDay(day: WeekDay) {
    const next = customDays.includes(day)
      ? customDays.filter((d) => d !== day)
      : [...customDays, day];
    setValue('customDays', next, { shouldValidate: true });
  }

  async function onSubmit(values: CreateSubscriptionFormValues) {
    if (createSubscription.isPending) return;
    setSubmitError(null);
    const mQty = values.morningQty ?? 0;
    const eQty = values.eveningQty ?? 0;
    const deliverySlots: CreateSubscriptionPayload['deliverySlots'] =
      values.deliverySlotMode === 'both'
        ? [
            { slot: 'morning', quantityPerDelivery: mQty },
            { slot: 'evening', quantityPerDelivery: eQty },
          ]
        : values.deliverySlotMode === 'morning'
          ? [{ slot: 'morning', quantityPerDelivery: mQty }]
          : [{ slot: 'evening', quantityPerDelivery: eQty }];

    const primaryQty =
      values.deliverySlotMode === 'both'
        ? mQty + eQty
        : values.deliverySlotMode === 'morning'
          ? mQty
          : eQty;

    const payload: CreateSubscriptionPayload = {
      productId: values.productId,
      quantityPerDelivery: primaryQty,
      deliverySlots,
      deliverySchedule: values.deliverySchedule,
      customDays: values.deliverySchedule === 'custom' ? values.customDays : [],
      startDate: values.startDate,
    };
    if (values.variantId) payload.variantId = values.variantId;

    try {
      await createSubscription.mutateAsync(payload);
      toast.success('Subscription created!');
      navigate('/subscriptions', { replace: true });
    } catch (err) {
      setSubmitError(err instanceof ApiError ? err.message : 'Unable to create subscription.');
    }
  }

  return (
    <section className="app-container max-w-2xl py-10 sm:py-12">
      <Link
        to="/subscriptions"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#2e5a38] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to subscriptions
      </Link>

      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-[#9a4200]">New Plan</p>
        <h1 className="font-display mt-1 text-3xl font-bold text-[#2e5a38] sm:text-4xl">
          Start a Subscription
        </h1>
      </div>

      {loadingProducts ? (
        <Skeleton className="h-96 w-full rounded-2xl" />
      ) : productsError ? (
        <ErrorState message="Unable to load available products." onRetry={() => void refetch()} />
      ) : products.length === 0 ? (
        <EmptyState
          title="No products available"
          description="There are currently no products available to subscribe to."
          actionLabel="Back to Subscriptions"
          onAction={() => navigate('/subscriptions')}
        />
      ) : (
        <Card className="p-6">
          {submitError && (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-sm font-medium text-[#b91c1c]"
            >
              {submitError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
            <FormField label="Product" error={errors.productId?.message} required>
              <Select
                {...register('productId', {
                  onChange: () => {
                    setValue('variantId', '');
                  },
                })}
                options={[
                  { value: '', label: 'Select a product' },
                  ...products.map((p) => ({ value: p.id, label: p.name })),
                ]}
              />
            </FormField>

            {variants.length > 0 && (
              <FormField label="Option / Variant" error={errors.variantId?.message}>
                <Select
                  {...register('variantId')}
                  options={[
                    { value: '', label: 'Default option' },
                    ...variants.map((v) => ({ value: v.id, label: v.label })),
                  ]}
                />
              </FormField>
            )}

            <FormField label="Delivery slot" error={errors.deliverySlotMode?.message} required>
              <Select
                {...register('deliverySlotMode')}
                options={[
                  { value: 'morning', label: 'Morning only' },
                  { value: 'evening', label: 'Evening only' },
                  { value: 'both', label: 'Morning & Evening' },
                ]}
              />
            </FormField>

            {(deliverySlotMode === 'morning' || deliverySlotMode === 'both') && (
              <div className="space-y-2">
                <FormField label="Morning quantity" error={errors.morningQty?.message} required>
                  <Input type="number" step="0.5" min="0.001" {...register('morningQty')} />
                </FormField>
                <div className="flex flex-wrap gap-2">
                  {QTY_PRESETS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => setValue('morningQty', q, { shouldValidate: true })}
                      className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-[#cbbba5] bg-[#fdfbf8] px-3 text-xs font-semibold text-[#2e5a38] hover:bg-[#ebf2ec]"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {(deliverySlotMode === 'evening' || deliverySlotMode === 'both') && (
              <div className="space-y-2">
                <FormField label="Evening quantity" error={errors.eveningQty?.message} required>
                  <Input type="number" step="0.5" min="0.001" {...register('eveningQty')} />
                </FormField>
                <div className="flex flex-wrap gap-2">
                  {QTY_PRESETS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => setValue('eveningQty', q, { shouldValidate: true })}
                      className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-[#cbbba5] bg-[#fdfbf8] px-3 text-xs font-semibold text-[#2e5a38] hover:bg-[#ebf2ec]"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <FormField label="Delivery frequency" error={errors.deliverySchedule?.message} required>
              <Select
                {...register('deliverySchedule')}
                options={[
                  { value: 'daily', label: 'Daily' },
                  { value: 'alternate', label: 'Alternate days' },
                  { value: 'weekly', label: 'Weekly' },
                  { value: 'custom', label: 'Custom days' },
                ]}
              />
            </FormField>

            {deliverySchedule === 'custom' && (
              <div className="space-y-2">
                <p className="text-sm font-semibold text-[#1c241e]">Select delivery days</p>
                <div role="group" aria-label="Custom delivery days" className="flex flex-wrap gap-2">
                  {WEEK_DAYS.map((day) => {
                    const active = customDays.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleDay(day)}
                        className={cn(
                          'inline-flex h-9 cursor-pointer items-center rounded-full border px-3.5 text-xs font-semibold transition-colors',
                          active
                            ? 'border-[#2e5a38] bg-[#2e5a38] text-white'
                            : 'border-[#cbbba5] bg-white text-[#4a554e] hover:border-[#2e5a38]',
                        )}
                      >
                        {day.slice(0, 3)}
                      </button>
                    );
                  })}
                </div>
                {errors.customDays?.message && (
                  <p role="alert" className="text-xs font-medium text-[#b91c1c]">
                    {errors.customDays.message}
                  </p>
                )}
              </div>
            )}

            <FormField label="Start date" error={errors.startDate?.message} required>
              <Input type="date" min={todayIST()} {...register('startDate')} />
            </FormField>

            <p className="text-xs text-[#5f6b63]">
              Final per-delivery pricing is calculated by the server using your account pricing where applicable.
            </p>

            <Button type="submit" size="lg" className="w-full" isLoading={createSubscription.isPending}>
              Create Subscription
            </Button>
          </form>
        </Card>
      )}
    </section>
  );
}
