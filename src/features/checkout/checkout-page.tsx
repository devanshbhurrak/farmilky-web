import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { Card } from '@/components/ui/card';
import { useCart } from '@/features/cart/cart-hooks';
import { CartSkeleton } from '@/features/cart/cart-skeleton';
import { ApiError } from '@/lib/api-client';
import { todayIST } from '@/lib/date';
import { typedZodResolver } from '@/lib/resolver';
import { CheckoutAddressForm } from './checkout-address-form';
import { usePlaceOrder } from './checkout-hooks';
import { CheckoutPayment } from './checkout-payment';
import { checkoutFormSchema, type CheckoutFormValues } from './checkout-schemas';
import { CheckoutSummary } from './checkout-summary';

export function CheckoutPage() {
  const navigate = useNavigate();
  const { data: cart, isLoading, isError, error, refetch } = useCart();
  const placeOrder = usePlaceOrder();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [uncertainOutcome, setUncertainOutcome] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: typedZodResolver(checkoutFormSchema),
    defaultValues: {
      street: '',
      city: '',
      state: '',
      pincode: '',
      deliveryDate: todayIST(),
      deliverySlot: 'morning',
      billingMode: 'pay_at_delivery',
    },
  });

  if (isLoading) {
    return (
      <section className="app-container py-10">
        <CartSkeleton />
      </section>
    );
  }

  if (isError) {
    return (
      <section className="app-container py-12">
        <ErrorState
          message={error instanceof Error ? error.message : 'Unable to load cart for checkout.'}
          onRetry={() => void refetch()}
        />
      </section>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <section className="app-container py-12 sm:py-16">
        <EmptyState
          title="Your cart is empty"
          description="Add products to your cart before proceeding to checkout."
          actionLabel="Browse Products"
          onAction={() => navigate('/products')}
        />
      </section>
    );
  }

  async function onSubmit(values: CheckoutFormValues) {
    setSubmitError(null);
    setUncertainOutcome(false);

    try {
      const result = await placeOrder.mutateAsync({
        deliveryDate: values.deliveryDate,
        deliverySlot: values.deliverySlot,
        paymentMethod: 'COD',
        billingMode: values.billingMode,
        address: {
          street: values.street.trim(),
          city: values.city.trim(),
          state: values.state.trim(),
          pincode: values.pincode.trim(),
        },
      });
      const orderId = result?.order?.id;
      if (!orderId) {
        setUncertainOutcome(true);
        setSubmitError(
          'Your order response was incomplete. Please check your cart or account before retrying.',
        );
        return;
      }
      toast.success('Order placed successfully!');
      navigate(`/order-confirmation/${encodeURIComponent(orderId)}`, { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.isNetworkError || err.isTimeout) {
          setUncertainOutcome(true);
          setSubmitError(
            'The connection was interrupted while placing your order. Your order may already have been created — please check your cart before retrying.',
          );
          void refetch();
          return;
        }
        if (err.fieldErrors?.length) {
          for (const issue of err.fieldErrors) {
            const key = String(issue.path[issue.path.length - 1] ?? '');
            if (
              key === 'street' ||
              key === 'city' ||
              key === 'state' ||
              key === 'pincode' ||
              key === 'deliveryDate'
            ) {
              setError(key, { message: issue.message });
            }
          }
        }
        setSubmitError(err.message);
      } else {
        setSubmitError('Unable to place your order. Please try again.');
      }
    }
  }

  return (
    <section className="app-container py-10 sm:py-12">
      <Link
        to="/cart"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#2e5a38] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to cart
      </Link>

      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-widest text-[#9a4200]">Final Step</p>
        <h1 className="font-display mt-1 text-3xl font-bold text-[#2e5a38] sm:text-4xl">Checkout</h1>
      </div>

      {submitError && (
        <div
          role="alert"
          className={
            uncertainOutcome
              ? 'mb-6 rounded-2xl border border-[#fde68a] bg-[#fffbeb] px-4 py-3 text-sm font-medium text-[#92400e]'
              : 'mb-6 rounded-2xl border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-sm font-medium text-[#b91c1c]'
          }
        >
          {submitError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-8 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <CheckoutAddressForm register={register} errors={errors} />
          <CheckoutPayment register={register} />
        </Card>

        <div className="lg:col-span-1">
          <CheckoutSummary cart={cart} isSubmitting={placeOrder.isPending} />
        </div>
      </form>
    </section>
  );
}
