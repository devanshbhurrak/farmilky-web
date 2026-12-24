import { Link } from 'react-router-dom';
import { ArrowRight, CalendarCheck, CheckCircle2, ReceiptText, Truck } from 'lucide-react';
import { brandConfig } from '@/config/brand';
import { PRODUCT_CATEGORIES } from '@/features/products/product-api';
import { ProductGrid } from '@/features/products/product-grid';
import { useProducts } from '@/features/products/product-hooks';

const BENEFITS = [
  {
    icon: Truck,
    title: 'Scheduled Doorstep Delivery',
    description: 'Morning and evening delivery windows configured for your local route.',
  },
  {
    icon: CalendarCheck,
    title: 'Flexible Daily Plans',
    description: 'Pause, skip dates, or schedule vacations whenever your routine changes.',
  },
  {
    icon: ReceiptText,
    title: 'Clear Monthly Billing',
    description: 'Track every delivery, payment, and monthly statement from your passbook.',
  },
  {
    icon: CheckCircle2,
    title: 'Simple Account Support',
    description: 'Phone-first onboarding with direct support for order or delivery questions.',
  },
];

export function HomePage() {
  const { data, isLoading, isError, error, refetch } = useProducts({
    availability: 'available',
    limit: 4,
    page: 1,
  });

  return (
    <div className="space-y-16 pb-16 sm:space-y-24">
      <section className="app-container pt-8 sm:pt-12">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-12">
          <div className="space-y-6">
            <p className="text-xs font-bold uppercase tracking-widest text-[#9a4200]">
              Daily Fresh Dairy
            </p>
            <h1 className="font-display text-4xl font-bold leading-[1.1] tracking-tight text-[#2e5a38] sm:text-5xl lg:text-6xl">
              Fresh milk &amp; dairy delivered simply.
            </h1>
            <p className="max-w-lg text-base leading-relaxed text-[#4a554e] sm:text-lg">
              Order fresh milk and dairy essentials from {brandConfig.name}, track your account passbook, and manage
              deliveries online without friction.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/products"
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-[#2e5a38] px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#23472b]"
              >
                Browse Products
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/why-farmilky"
                className="inline-flex h-12 items-center rounded-xl border border-[#cbbba5] bg-white px-6 text-sm font-semibold text-[#2e5a38] transition-colors hover:border-[#2e5a38] hover:bg-[#ebf2ec]"
              >
                How It Works
              </Link>
            </div>
          </div>

          <div className="overflow-hidden rounded-3xl border border-[#e6dcce] bg-white shadow-[0_12px_32px_rgba(46,90,56,0.1)]">
            <img
              src="/images/hero.jpg"
              alt="Fresh milk and dairy products"
              loading="eager"
              fetchPriority="high"
              className="aspect-[4/3] h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      <section className="app-container" aria-labelledby="categories-heading">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#9a4200]">Explore</p>
            <h2 id="categories-heading" className="font-display mt-1 text-2xl font-bold text-[#1c241e] sm:text-3xl">
              Shop by Category
            </h2>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7">
          {PRODUCT_CATEGORIES.map((category) => (
            <Link
              key={category.value}
              to={`/products?category=${encodeURIComponent(category.value)}`}
              className="flex h-14 items-center justify-center rounded-2xl border border-[#e6dcce] bg-white px-4 text-sm font-semibold text-[#2e5a38] shadow-xs transition-colors hover:border-[#2e5a38] hover:bg-[#ebf2ec]"
            >
              {category.label}
            </Link>
          ))}
        </div>
      </section>

      <section className="app-container" aria-labelledby="catalog-heading">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#9a4200]">Available Now</p>
            <h2 id="catalog-heading" className="font-display mt-1 text-2xl font-bold text-[#1c241e] sm:text-3xl">
              From Our Catalogue
            </h2>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2e5a38] hover:underline"
          >
            View all products
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <ProductGrid
          products={data?.items ?? []}
          isLoading={isLoading}
          isError={isError}
          errorMessage={error instanceof Error ? error.message : undefined}
          onRetry={() => void refetch()}
          emptyTitle="No products available right now"
          emptyDescription="Please check back shortly or contact our team for availability."
          skeletonCount={4}
        />
      </section>

      <section className="app-container" aria-labelledby="benefits-heading">
        <div className="mb-8 max-w-xl">
          <p className="text-xs font-bold uppercase tracking-widest text-[#9a4200]">Why {brandConfig.name}</p>
          <h2 id="benefits-heading" className="font-display mt-1 text-2xl font-bold text-[#1c241e] sm:text-3xl">
            Built for everyday household routines
          </h2>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="rounded-2xl border border-[#e6dcce] bg-white p-5 shadow-[0_2px_12px_rgba(46,90,56,0.05)]"
            >
              <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#ebf2ec] text-[#2e5a38]">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-lg font-semibold text-[#1c241e]">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#5f6b63]">{description}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
