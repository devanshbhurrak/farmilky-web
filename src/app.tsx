import { QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Link, Navigate, Route, Routes, useParams } from 'react-router-dom';
import { Toaster } from 'sonner';
import { NotFoundPage } from '@/components/feedback/not-found-page';
import { AppShell } from '@/components/layout/app-shell';
import { AuthGuard } from '@/features/auth/auth-guard';
import { useAuth } from '@/features/auth/auth-context';
import { AuthProvider } from '@/features/auth/auth-provider';
import { GuestOnlyGuard } from '@/features/auth/guest-only-guard';
import { LoginPage } from '@/features/auth/login-page';
import { SignupPage } from '@/features/auth/signup-page';
import { CartPage } from '@/features/cart/cart-page';
import { CheckoutPage } from '@/features/checkout/checkout-page';
import { OrderConfirmationPage } from '@/features/checkout/order-confirmation-page';
import { ComplaintsPage } from '@/features/complaints/complaints-page';
import { InvoicesPage } from '@/features/invoices/invoices-page';
import { ProfilePage } from '@/features/profile/profile-page';
import { OrderDetailPage } from '@/features/orders/order-detail-page';
import { OrderHistoryPage } from '@/features/orders/order-history-page';
import { PassbookPage } from '@/features/passbook/passbook-page';
import { SubscriptionCreatePage } from '@/features/subscriptions/subscription-create-page';
import { SubscriptionDetailPage } from '@/features/subscriptions/subscription-detail-page';
import { SubscriptionListPage } from '@/features/subscriptions/subscription-list-page';
import { ContactPage } from '@/features/home/contact-page';
import { HomePage } from '@/features/home/home-page';
import { WhyFarmilkyPage } from '@/features/home/why-farmilky-page';
import { ProductDetailPage } from '@/features/products/product-detail-page';
import { ProductListPage } from '@/features/products/product-list-page';
import { queryClient } from '@/lib/query-client';

function LegacyProductRedirect() {
  const { id } = useParams();
  return <Navigate to={id ? `/products/${id}` : '/products'} replace />;
}

function AccountPlaceholder() {
  const { user } = useAuth();
  return (
    <section className="app-container max-w-3xl py-12">
      <h1 className="font-display text-2xl font-bold text-[#2e5a38]">My Account</h1>
      <p className="mt-2 text-sm text-[#5f6b63]">
        Signed in as <span className="font-semibold text-[#1c241e]">{user?.name}</span> ({user?.email ?? user?.phone}).
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          to="/my-orders"
          className="inline-flex h-10 items-center rounded-xl border border-[#cbbba5] bg-white px-4 text-sm font-semibold text-[#2e5a38] hover:bg-[#ebf2ec]"
        >
          My Orders
        </Link>
        <Link
          to="/subscriptions"
          className="inline-flex h-10 items-center rounded-xl border border-[#cbbba5] bg-white px-4 text-sm font-semibold text-[#2e5a38] hover:bg-[#ebf2ec]"
        >
          My Subscriptions
        </Link>
        <Link
          to="/passbook"
          className="inline-flex h-10 items-center rounded-xl border border-[#cbbba5] bg-white px-4 text-sm font-semibold text-[#2e5a38] hover:bg-[#ebf2ec]"
        >
          My Passbook
        </Link>
        <Link
          to="/invoices"
          className="inline-flex h-10 items-center rounded-xl border border-[#cbbba5] bg-white px-4 text-sm font-semibold text-[#2e5a38] hover:bg-[#ebf2ec]"
        >
          My Invoices
        </Link>
        <Link
          to="/complaints"
          className="inline-flex h-10 items-center rounded-xl border border-[#cbbba5] bg-white px-4 text-sm font-semibold text-[#2e5a38] hover:bg-[#ebf2ec]"
        >
          Complaints
        </Link>
        <Link
          to="/profile"
          className="inline-flex h-10 items-center rounded-xl border border-[#cbbba5] bg-white px-4 text-sm font-semibold text-[#2e5a38] hover:bg-[#ebf2ec]"
        >
          My Profile
        </Link>
      </div>
    </section>
  );
}

export function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <AppShell>
            <HomePage />
          </AppShell>
        }
      />
      <Route
        path="/products"
        element={
          <AppShell>
            <ProductListPage />
          </AppShell>
        }
      />
      <Route
        path="/products/:productId"
        element={
          <AppShell>
            <ProductDetailPage />
          </AppShell>
        }
      />
      <Route
        path="/cart"
        element={
          <AppShell>
            <CartPage />
          </AppShell>
        }
      />
      <Route
        path="/checkout"
        element={
          <AuthGuard>
            <AppShell>
              <CheckoutPage />
            </AppShell>
          </AuthGuard>
        }
      />
      <Route
        path="/order-confirmation/:orderId"
        element={
          <AuthGuard>
            <AppShell>
              <OrderConfirmationPage />
            </AppShell>
          </AuthGuard>
        }
      />
      <Route
        path="/my-orders"
        element={
          <AuthGuard>
            <AppShell>
              <OrderHistoryPage />
            </AppShell>
          </AuthGuard>
        }
      />
      <Route
        path="/my-orders/:orderId"
        element={
          <AuthGuard>
            <AppShell>
              <OrderDetailPage />
            </AppShell>
          </AuthGuard>
        }
      />
      <Route
        path="/subscriptions"
        element={
          <AuthGuard>
            <AppShell>
              <SubscriptionListPage />
            </AppShell>
          </AuthGuard>
        }
      />
      <Route
        path="/subscriptions/new"
        element={
          <AuthGuard>
            <AppShell>
              <SubscriptionCreatePage />
            </AppShell>
          </AuthGuard>
        }
      />
      <Route
        path="/subscriptions/:subscriptionId"
        element={
          <AuthGuard>
            <AppShell>
              <SubscriptionDetailPage />
            </AppShell>
          </AuthGuard>
        }
      />
      <Route
        path="/passbook"
        element={
          <AuthGuard>
            <AppShell>
              <PassbookPage />
            </AppShell>
          </AuthGuard>
        }
      />
      <Route
        path="/invoices"
        element={
          <AuthGuard>
            <AppShell>
              <InvoicesPage />
            </AppShell>
          </AuthGuard>
        }
      />
      <Route path="/my-invoices" element={<Navigate to="/invoices" replace />} />
      <Route
        path="/complaints"
        element={
          <AuthGuard>
            <AppShell>
              <ComplaintsPage />
            </AppShell>
          </AuthGuard>
        }
      />
      <Route
        path="/profile"
        element={
          <AuthGuard>
            <AppShell>
              <ProfilePage />
            </AppShell>
          </AuthGuard>
        }
      />
      <Route path="/order" element={<Navigate to="/products" replace />} />
      <Route path="/product/:id" element={<LegacyProductRedirect />} />
      <Route
        path="/why-farmilky"
        element={
          <AppShell>
            <WhyFarmilkyPage />
          </AppShell>
        }
      />
      <Route
        path="/contact"
        element={
          <AppShell>
            <ContactPage />
          </AppShell>
        }
      />
      <Route
        path="/login"
        element={
          <GuestOnlyGuard>
            <AppShell showFooter={false}>
              <LoginPage />
            </AppShell>
          </GuestOnlyGuard>
        }
      />
      <Route
        path="/signup"
        element={
          <GuestOnlyGuard>
            <AppShell showFooter={false}>
              <SignupPage />
            </AppShell>
          </GuestOnlyGuard>
        }
      />
      <Route
        path="/account"
        element={
          <AuthGuard>
            <AppShell>
              <AccountPlaceholder />
            </AppShell>
          </AuthGuard>
        }
      />
      <Route
        path="*"
        element={
          <AppShell>
            <NotFoundPage />
          </AppShell>
        }
      />
    </Routes>
  );
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
          <Toaster position="top-center" richColors closeButton />
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
