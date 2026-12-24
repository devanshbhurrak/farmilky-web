import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Pagination } from '@/components/data/pagination';
import { useAuth } from '@/features/auth/auth-context';
import type { ProductCategory } from '@/types';
import { PRODUCT_CATEGORIES } from './product-api';
import { ProductFilters } from './product-filters';
import { ProductGrid } from './product-grid';
import { useProducts } from './product-hooks';

const PAGE_LIMIT = 12;
const VALID_CATEGORIES = new Set<string>(PRODUCT_CATEGORIES.map((c) => c.value));

export function ProductListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAuthenticated } = useAuth();

  const rawCategory = searchParams.get('category') ?? '';
  const category = VALID_CATEGORIES.has(rawCategory) ? (rawCategory as ProductCategory) : undefined;
  const querySearch = searchParams.get('q') ?? '';
  const parsedPage = Number(searchParams.get('page') ?? '1');
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const [searchInput, setSearchInput] = useState(querySearch);

  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === querySearch) return;
    const timer = setTimeout(() => {
      const next = new URLSearchParams(searchParams);
      if (trimmed) next.set('q', trimmed);
      else next.delete('q');
      next.delete('page');
      setSearchParams(next, { replace: true });
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput, querySearch, searchParams, setSearchParams]);

  const { data, isLoading, isError, error, refetch } = useProducts({
    category,
    search: querySearch || undefined,
    availability: 'available',
    page,
    limit: PAGE_LIMIT,
  });

  function handleCategoryChange(nextCategory?: ProductCategory) {
    const next = new URLSearchParams(searchParams);
    if (nextCategory) next.set('category', nextCategory);
    else next.delete('category');
    next.delete('page');
    setSearchParams(next);
  }

  function handlePageChange(nextPage: number) {
    const next = new URLSearchParams(searchParams);
    if (nextPage > 1) next.set('page', String(nextPage));
    else next.delete('page');
    setSearchParams(next);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function handleResetFilters() {
    setSearchInput('');
    setSearchParams(new URLSearchParams());
  }

  return (
    <section className="app-container py-10 sm:py-12">
      <div className="mb-8 space-y-2">
        <p className="text-xs font-bold uppercase tracking-widest text-[#9a4200]">Our Store</p>
        <h1 className="font-display text-3xl font-bold text-[#2e5a38] sm:text-4xl">Fresh Dairy Products</h1>
        <p className="max-w-2xl text-sm text-[#5f6b63] sm:text-base">
          Browse currently available milk and dairy products from our catalogue.
        </p>
        {isAuthenticated && (
          <p className="text-xs font-medium text-[#2e5a38]">
            Any customer-specific pricing on your account is applied automatically in cart and subscriptions.
          </p>
        )}
      </div>

      <div className="mb-8">
        <ProductFilters
          searchInput={searchInput}
          onSearchChange={setSearchInput}
          category={category}
          onCategoryChange={handleCategoryChange}
        />
      </div>

      <ProductGrid
        products={data?.items ?? []}
        isLoading={isLoading}
        isError={isError}
        errorMessage={error instanceof Error ? error.message : undefined}
        onRetry={() => void refetch()}
        onResetFilters={category || querySearch ? handleResetFilters : undefined}
      />

      {data && data.meta.totalPages > 1 && (
        <div className="mt-10">
          <Pagination page={data.meta.page} totalPages={data.meta.totalPages} onPageChange={handlePageChange} />
        </div>
      )}
    </section>
  );
}
