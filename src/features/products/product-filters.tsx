import { Search, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import type { ProductCategory } from '@/types';
import { PRODUCT_CATEGORIES } from './product-api';

export interface ProductFiltersProps {
  searchInput: string;
  onSearchChange: (value: string) => void;
  category?: ProductCategory;
  onCategoryChange: (category?: ProductCategory) => void;
}

export function ProductFilters({ searchInput, onSearchChange, category, onCategoryChange }: ProductFiltersProps) {
  return (
    <div className="space-y-4">
      <div className="relative max-w-md">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5f6b63]"
          aria-hidden="true"
        />
        <Input
          type="search"
          aria-label="Search products"
          placeholder="Search milk, paneer, ghee..."
          value={searchInput}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-10 pr-10"
        />
        {searchInput && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
            className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-[#5f6b63] hover:bg-[#f1eae0] hover:text-[#1c241e]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <div role="group" aria-label="Product categories" className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          aria-pressed={!category}
          onClick={() => onCategoryChange(undefined)}
          className={cn(
            'inline-flex h-10 shrink-0 cursor-pointer items-center rounded-full border px-4 text-sm font-semibold transition-all duration-200',
            !category
              ? 'border-[#2e5a38] bg-[#2e5a38] text-white shadow-sm'
              : 'border-[#e6dcce] bg-white text-[#4a554e] hover:border-[#2e5a38] hover:text-[#2e5a38]',
          )}
        >
          All
        </button>
        {PRODUCT_CATEGORIES.map((item) => {
          const active = category === item.value;
          return (
            <button
              key={item.value}
              type="button"
              aria-pressed={active}
              onClick={() => onCategoryChange(item.value)}
              className={cn(
                'inline-flex h-10 shrink-0 cursor-pointer items-center rounded-full border px-4 text-sm font-semibold transition-all duration-200',
                active
                  ? 'border-[#2e5a38] bg-[#2e5a38] text-white shadow-sm'
                  : 'border-[#e6dcce] bg-white text-[#4a554e] hover:border-[#2e5a38] hover:text-[#2e5a38]',
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
