import { formatINR } from '@/lib/currency';
import { cn } from '@/lib/utils';

export interface PriceDisplayProps {
  price: number | string;
  originalPrice?: number | string | null;
  unit?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeClasses = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-2xl',
};

export function PriceDisplay({ price, originalPrice, unit, size = 'md', className }: PriceDisplayProps) {
  const active = Number(price);
  const original = originalPrice != null ? Number(originalPrice) : null;
  const hasDiscount = original !== null && Number.isFinite(original) && original > active;

  return (
    <div className={cn('inline-flex flex-wrap items-baseline gap-2 tabular-nums', className)}>
      <span className={cn('font-bold text-[#1c241e]', sizeClasses[size])}>
        {formatINR(active)}
        {unit && <span className="ml-0.5 text-xs font-medium text-[#5f6b63]">/{unit}</span>}
      </span>
      {hasDiscount && (
        <span className="text-xs font-medium text-[#5f6b63] line-through">{formatINR(original)}</span>
      )}
    </div>
  );
}
