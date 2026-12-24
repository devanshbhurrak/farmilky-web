import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { toast } from 'sonner';
import { ConfirmDialog } from '@/components/feedback/confirm-dialog';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { useAuth } from '@/features/auth/auth-context';
import { ApiError } from '@/lib/api-client';
import { CartEmptyState } from './cart-empty-state';
import { useCart, useClearCart, useRemoveCartItem, useUpdateCartItem } from './cart-hooks';
import { CartItemRow } from './cart-item';
import { CartSkeleton } from './cart-skeleton';
import { CartSummary } from './cart-summary';

export function CartPage() {
  const { isAuthenticated, isBootstrapping } = useAuth();
  const { data: cart, isLoading, isError, error, refetch } = useCart();
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveCartItem();
  const clearCart = useClearCart();
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  if (isBootstrapping) {
    return (
      <section className="app-container py-10">
        <CartSkeleton />
      </section>
    );
  }

  if (!isAuthenticated) {
    return (
      <section className="app-container py-12 sm:py-16">
        <h1 className="font-display mb-6 text-center text-3xl font-bold text-[#2e5a38]">Your Cart</h1>
        <EmptyState
          icon={<Lock className="h-6 w-6" aria-hidden="true" />}
          title="Sign in to view your cart"
          description="Your cart is stored securely on your account so prices and availability stay accurate."
        />
        <div className="mt-6 flex justify-center gap-3">
          <Link
            to="/login?from=%2Fcart"
            className="inline-flex h-11 items-center rounded-xl bg-[#2e5a38] px-5 text-sm font-semibold text-white hover:bg-[#23472b]"
          >
            Sign in
          </Link>
          <Link
            to="/products"
            className="inline-flex h-11 items-center rounded-xl border border-[#cbbba5] bg-white px-5 text-sm font-semibold text-[#2e5a38] hover:bg-[#ebf2ec]"
          >
            Browse Products
          </Link>
        </div>
      </section>
    );
  }

  const items = cart?.items ?? [];
  const totalItemCount = items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
  const isMutating = updateItem.isPending || removeItem.isPending || clearCart.isPending;

  async function handleQuantityChange(productId: string, variantId: string | null | undefined, quantity: number) {
    try {
      await updateItem.mutateAsync({
        productId,
        variantId: variantId ?? undefined,
        quantity,
      });
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Unable to update quantity.');
    }
  }

  async function handleRemove(productId: string, variantId: string | null | undefined) {
    try {
      await removeItem.mutateAsync({ productId, variantId });
      toast.success('Item removed from cart');
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Unable to remove item.');
    }
  }

  async function handleConfirmClear() {
    try {
      await clearCart.mutateAsync();
      setConfirmClearOpen(false);
      toast.success('Cart cleared');
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Unable to clear cart.');
    }
  }

  return (
    <section className="app-container py-10 sm:py-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#9a4200]">Shopping Bag</p>
          <h1 className="font-display mt-1 text-3xl font-bold text-[#2e5a38] sm:text-4xl">Your Cart</h1>
        </div>
        <Link to="/products" className="text-sm font-semibold text-[#2e5a38] hover:underline">
          Continue shopping
        </Link>
      </div>

      {isLoading ? (
        <CartSkeleton />
      ) : isError ? (
        <ErrorState
          message={error instanceof Error ? error.message : 'Unable to load your cart.'}
          onRetry={() => void refetch()}
        />
      ) : items.length === 0 ? (
        <CartEmptyState />
      ) : (
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {items.map((item) => (
              <CartItemRow
                key={`${item.productId}-${item.variantId ?? 'default'}`}
                item={item}
                isBusy={isMutating}
                onQuantityChange={(qty) => void handleQuantityChange(item.productId, item.variantId, qty)}
                onRemove={() => void handleRemove(item.productId, item.variantId)}
              />
            ))}
          </div>

          <div className="lg:col-span-1">
            <CartSummary
              itemCount={totalItemCount}
              cartTotal={Number(cart?.cartTotal ?? 0)}
              isClearing={clearCart.isPending}
              onRequestClear={() => setConfirmClearOpen(true)}
            />
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmClearOpen}
        onClose={() => setConfirmClearOpen(false)}
        onConfirm={() => void handleConfirmClear()}
        title="Clear your cart?"
        description="All items will be removed from your cart."
        confirmLabel="Clear Cart"
        destructive
        isLoading={clearCart.isPending}
      />
    </section>
  );
}
