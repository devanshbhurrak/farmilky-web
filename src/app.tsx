import {
  ArrowRight,
  CalendarSync,
  FileText,
  MessageSquare,
  Package,
  User as UserIcon,
  Wallet,
} from 'lucide-react';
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
import { NoindexSeo } from '@/lib/seo';

function LegacyProductRedirect() {
  const { id } = useParams();
  return <Navigate to={id ? `/products/${id}` : '/products'} replace />;
}

const ACCOUNT_LINKS = [
  {
    to: '/my-orders',
    title: 'My Orders',
    description: 'Track active deliveries and view past orders.',
    icon: Package,
  },
  {
    to: '/subscriptions',
    title: 'My Subscriptions',
    description: 'Manage daily milk plans, pauses, and vacations.',
    icon: CalendarSync,
  },
  {
    to: '/passbook',
    title: 'My Passbook',
    description: 'View every delivery charge, payment, and balance.',
    icon: Wallet,
  },
  {
    to: '/invoices',
    title: 'My Invoices',
    description: 'Download and review your monthly statements.',
    icon: FileText,
  },
  {
    to: '/complaints',
    title: 'Complaints',
    description: 'Report delivery issues and check ticket status.',
    icon: MessageSquare,
  },
  {
    to: '/profile',
    title: 'My Profile',
    description: 'Update your contact details and delivery address.',
    icon: UserIcon,
  },
];

function AccountPlaceholder() {
  const { user } = useAuth();
  return (
    <section className="app-container max-w-5xl py-10 sm:py-14">
      <div className="mb-8 rounded-[2rem] border border-[#dce4d7] bg-gradient-to-br from-[#edf2ea] to-[#e2ebe0] px-6 py-8 sm:px-10 sm:py-10">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9a4200]">Account Hub</p>
        <h1 className="font-display mt-1 text-3xl font-bold text-[#183b29] sm:text-4xl">
          Welcome back{user?.name ? `, ${user.name}` : ''}
        </h1>
        <p className="mt-2 text-sm text-[#4a554e]">
          Signed in as <span className="font-semibold text-[#1c241e]">{user?.name}</span>
          {user?.email || user?.phone ? ` (${user?.email ?? user?.phone})` : ''}.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ACCOUNT_LINKS.map(({ to, title, description, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className="group flex flex-col justify-between gap-4 rounded-2xl border border-[#e6dcce] bg-white p-6 shadow-[0_2px_12px_rgba(46,90,56,0.04)] transition-all duration-200 hover:-translate-y-1 hover:border-[#2e5a38]/35 hover:shadow-[0_12px_28px_rgba(46,90,56,0.1)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#ebf2ec] text-[#2e5a38] transition-colors group-hover:bg-[#2e5a38] group-hover:text-white">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <ArrowRight className="h-4 w-4 text-[#91a793] transition-transform group-hover:translate-x-1 group-hover:text-[#2e5a38]" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold text-[#1c241e] group-hover:text-[#2e5a38]">{title}</h2>
              <p className="mt-1 text-sm leading-relaxed text-[#5f6b63]">{description}</p>
            </div>
          </Link>
        ))}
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
            <NoindexSeo title="Your Cart" description="Review your Farmilky shopping cart." path="/cart" />
            <CartPage />
          </AppShell>
        }
      />
      <Route
        path="/checkout"
        element={
          <AuthGuard>
            <AppShell>
              <NoindexSeo title="Checkout" description="Complete your Farmilky order." path="/checkout" />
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
              <NoindexSeo title="Order Confirmation" description="View your Farmilky order confirmation." />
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
              <NoindexSeo title="My Orders" description="Manage your Farmilky orders." path="/my-orders" />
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
              <NoindexSeo title="Order Details" description="View your Farmilky order details." />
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
              <NoindexSeo title="My Subscriptions" description="Manage your Farmilky subscriptions." path="/subscriptions" />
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
              <NoindexSeo title="New Subscription" description="Create a Farmilky subscription." path="/subscriptions/new" />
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
              <NoindexSeo title="Subscription Details" description="View your Farmilky subscription details." />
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
              <NoindexSeo title="My Passbook" description="View your Farmilky account passbook." path="/passbook" />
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
              <NoindexSeo title="My Invoices" description="View your Farmilky monthly invoices." path="/invoices" />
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
              <NoindexSeo title="Complaints" description="Submit and track Farmilky support tickets." path="/complaints" />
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
              <NoindexSeo title="My Profile" description="Manage your Farmilky profile." path="/profile" />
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
              <NoindexSeo title="Sign In" description="Sign in to your Farmilky account." path="/login" />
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
              <NoindexSeo title="Create Account" description="Create your Farmilky account." path="/signup" />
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
              <NoindexSeo title="My Account" description="Manage your Farmilky account." path="/account" />
              <AccountPlaceholder />
            </AppShell>
          </AuthGuard>
        }
      />
      <Route
        path="*"
        element={
          <AppShell>
            <NoindexSeo title="Page Not Found" description="The requested page could not be found." />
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
