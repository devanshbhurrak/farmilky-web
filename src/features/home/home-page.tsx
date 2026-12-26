import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Coffee,
  Droplets,
  Leaf,
  Milk,
  Package,
  ReceiptText,
  Sparkles,
  Sun,
  Truck,
} from 'lucide-react';
import { brandConfig } from '@/config/brand';
import { usePageSeo } from '@/lib/seo';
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

const STEPS = [
  {
    step: '01',
    title: 'Pick your essentials',
    description: 'Browse fresh milk, ghee, paneer, curd, and more with transparent pricing.',
  },
  {
    step: '02',
    title: 'Choose your routine',
    description: 'Order once or set up a flexible daily subscription tailored to your mornings.',
  },
  {
    step: '03',
    title: 'Track everything clearly',
    description: 'Review deliveries, pause dates anytime, and check monthly statements online.',
  },
];

const CATEGORY_ICONS = [Milk, Droplets, Sparkles, Leaf, Coffee, Sun, Package];

export function HomePage() {
  usePageSeo({
    title: 'Farmilky — Fresh Milk & Dairy Delivered Daily',
    description:
      'Farmilky delivers fresh milk, ghee, paneer, curd, and dairy essentials to your doorstep. Manage daily subscriptions, one-time orders, and monthly invoices online.',
    path: '/',
  });
  const { data, isLoading, isError, error, refetch } = useProducts({
    availability: 'available',
    limit: 4,
    page: 1,
  });

  return (
    <div className="space-y-16 pb-20 sm:space-y-24">
      <section className="app-container pt-5 sm:pt-8">
        <div className="relative grid overflow-hidden rounded-[1.5rem] border border-[#dce4d7] bg-gradient-to-br from-[#edf2ea] via-[#e6ede2] to-[#dce7d7] shadow-[0_18px_50px_rgba(24,59,41,0.08)] sm:rounded-[2rem] lg:min-h-[540px] lg:grid-cols-2 xl:min-h-[580px]">
          <div className="relative z-10 flex flex-col items-start justify-center px-5 py-9 sm:px-10 sm:py-14 lg:px-12 xl:px-16">
            <p className="animate-fade-up mb-5 inline-flex items-center gap-2 rounded-full border border-[#2e5a38]/15 bg-white/80 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#2e5a38] shadow-sm backdrop-blur-sm sm:mb-6 sm:px-4 sm:py-2 sm:text-[11px] sm:tracking-[0.18em]">
              <span className="h-2 w-2 rounded-full bg-[#b85000]" />
              A little goodness, every day
            </p>
            <h1 className="animate-fade-up-delay-1 font-display max-w-xl text-4xl font-semibold leading-[1.06] tracking-tight text-[#183b29] sm:text-5xl lg:text-6xl xl:text-7xl">
              Fresh dairy, <span className="italic text-[#4f7450]">made simple.</span>
            </h1>
            <p className="animate-fade-up-delay-2 mt-4 max-w-md text-sm leading-6 text-[#415447] sm:mt-6 sm:text-base sm:leading-7 lg:text-lg">
              Bring everyday essentials home with {brandConfig.name}. Shop your favourites, set up deliveries, and manage it all in one place.
            </p>
            <div className="animate-fade-up-delay-2 mt-6 flex w-full flex-col gap-3 sm:mt-8 sm:w-auto sm:flex-row sm:flex-wrap">
              <Link
                to="/products"
                className="group inline-flex h-12 items-center justify-center gap-3 rounded-xl bg-[#2e5a38] px-6 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(46,90,56,0.22)] transition-all hover:-translate-y-0.5 hover:bg-[#23472b] hover:shadow-[0_12px_28px_rgba(46,90,56,0.28)]"
              >
                Shop the collection
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
              <Link
                to="/why-farmilky"
                className="inline-flex h-12 items-center justify-center rounded-xl border border-[#2e5a38]/20 bg-white/75 px-6 text-sm font-semibold text-[#2e5a38] backdrop-blur-sm transition-all hover:border-[#2e5a38]/40 hover:bg-white"
              >
                Discover how it works
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2 border-t border-[#2e5a38]/12 pt-5 text-xs font-semibold text-[#415447] sm:mt-10 sm:gap-x-6">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2e5a38]" aria-hidden="true" /> Flexible plans
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2e5a38]" aria-hidden="true" /> Doorstep delivery
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2e5a38]" aria-hidden="true" /> Clear billing
              </span>
            </div>
          </div>

          <div className="relative min-h-80 overflow-hidden sm:min-h-96 lg:min-h-full">
            <img
              src="/images/hero.jpg"
              alt="Fresh milk and dairy products"
              loading="eager"
              fetchPriority="high"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#183b29]/45 via-transparent to-transparent" />
            <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-white/50 bg-white/90 px-3 py-1.5 text-[11px] font-semibold text-[#183b29] shadow-md backdrop-blur-md sm:left-8 sm:top-8 sm:px-3.5 sm:py-2 sm:text-xs">
              <Clock className="h-3.5 w-3.5 shrink-0 text-[#b85000]" aria-hidden="true" />
              Morning &amp; evening slots
            </div>
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 rounded-2xl border border-white/50 bg-white/92 px-4 py-3.5 shadow-xl backdrop-blur-md sm:bottom-8 sm:left-8 sm:right-8 sm:gap-4 sm:px-5 sm:py-4">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#9a4200] sm:tracking-[0.18em]">Your daily ritual</p>
                <p className="font-display mt-0.5 truncate text-base font-semibold text-[#183b29] sm:text-lg">A fresher kind of routine.</p>
              </div>
              <Link
                to="/products"
                aria-label="Explore dairy products"
                className="group inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#2e5a38] text-white shadow-sm transition-all hover:scale-105 hover:bg-[#23472b]"
              >
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="app-container" aria-labelledby="categories-heading">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9a4200]">Explore</p>
            <h2 id="categories-heading" className="font-display mt-1 text-2xl font-bold text-[#1c241e] sm:text-3xl">
              Shop by category
            </h2>
          </div>
          <Link to="/products" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2e5a38] hover:underline">
            All categories
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7">
          {PRODUCT_CATEGORIES.map((category, index) => {
            const Icon = CATEGORY_ICONS[index % CATEGORY_ICONS.length];
            return (
              <Link
                key={category.value}
                to={`/products?category=${encodeURIComponent(category.value)}`}
                className="group flex flex-col justify-between gap-4 rounded-2xl border border-[#e6dcce] bg-white p-4 shadow-[0_2px_10px_rgba(46,90,56,0.04)] transition-all duration-200 hover:-translate-y-1 hover:border-[#2e5a38]/35 hover:shadow-[0_10px_24px_rgba(46,90,56,0.1)]"
              >
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#ebf2ec] text-[#2e5a38] transition-colors group-hover:bg-[#2e5a38] group-hover:text-white">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="flex items-center justify-between gap-1">
                  <span className="text-sm font-semibold text-[#1c241e] group-hover:text-[#2e5a38]">
                    {category.label}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#91a793] transition-transform group-hover:translate-x-0.5 group-hover:text-[#2e5a38]" aria-hidden="true" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="app-container" aria-labelledby="catalog-heading">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9a4200]">Available Now</p>
            <h2 id="catalog-heading" className="font-display mt-1 text-2xl font-bold text-[#1c241e] sm:text-3xl">
              Explore the catalogue
            </h2>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#cbbba5] bg-white px-4 py-2 text-sm font-semibold text-[#2e5a38] transition-colors hover:border-[#2e5a38] hover:bg-[#ebf2ec]"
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

      <section className="app-container" aria-labelledby="steps-heading">
        <div className="rounded-[2rem] border border-[#e6dcce] bg-white px-6 py-10 shadow-[0_6px_28px_rgba(46,90,56,0.05)] sm:px-10 sm:py-12">
          <div className="mb-8 max-w-xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9a4200]">How it works</p>
            <h2 id="steps-heading" className="font-display mt-1 text-2xl font-bold text-[#1c241e] sm:text-3xl">
              Three steps to a calmer morning
            </h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {STEPS.map((item) => (
              <div
                key={item.step}
                className="relative rounded-2xl border border-[#e6dcce]/80 bg-[#fdfbf8] p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#cbbba5]"
              >
                <span className="font-display text-3xl font-bold text-[#2e5a38]/25">{item.step}</span>
                <h3 className="font-display mt-2 text-lg font-semibold text-[#1c241e]">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#5f6b63]">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="app-container" aria-labelledby="benefits-heading">
        <div className="mb-8 max-w-xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9a4200]">Why {brandConfig.name}</p>
          <h2 id="benefits-heading" className="font-display mt-1 text-2xl font-bold text-[#1c241e] sm:text-3xl">
            Good things, made easier
          </h2>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="group rounded-2xl border border-[#e6dcce] bg-white p-6 shadow-[0_2px_12px_rgba(46,90,56,0.05)] transition-all duration-200 hover:-translate-y-1 hover:border-[#2e5a38]/30 hover:shadow-[0_12px_30px_rgba(46,90,56,0.1)]"
            >
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#ebf2ec] text-[#2e5a38] transition-colors group-hover:bg-[#2e5a38] group-hover:text-white">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-lg font-semibold text-[#1c241e]">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#5f6b63]">{description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="app-container">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#1b3f2b] via-[#1e4630] to-[#29593e] px-7 py-10 text-white shadow-[0_18px_45px_rgba(27,63,43,0.22)] sm:px-12 sm:py-14">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#f5e28a]/15 blur-3xl" aria-hidden="true" />
          <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-xl">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#f5e28a]">A simpler routine</p>
              <h2 className="font-display mt-3 text-3xl font-semibold sm:text-4xl">Make room for more good mornings.</h2>
              <p className="mt-3 text-sm leading-6 text-white/80 sm:text-base">
                Explore flexible subscriptions and manage deliveries around your schedule.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/subscriptions"
                className="group inline-flex h-12 shrink-0 items-center gap-2.5 rounded-xl bg-white px-6 text-sm font-semibold text-[#1e4630] shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#f5e28a]"
              >
                Explore subscriptions
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
              <Link
                to="/products"
                className="inline-flex h-12 shrink-0 items-center rounded-xl border border-white/30 px-6 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                Browse catalogue
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
