import { ArrowDownLeft, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { describeBalance } from '@/lib/currency';
import { cn } from '@/lib/utils';

export interface BalancePillProps {
  balance: number | string | null | undefined;
  showHelper?: boolean;
  className?: string;
}

const styleByKind = {
  due: 'border-[#f6d5b2] bg-[#fef3e7] text-[#9a4200]',
  advance: 'border-[#bbf7d0] bg-[#ecfdf3] text-[#166534]',
  settled: 'border-[#e6dcce] bg-[#f1eae0] text-[#4a554e]',
};

/**
 * Displays customer account balance using text + icon + tabular INR currency
 * (never relying on color alone).
 */
export function BalancePill({ balance, showHelper = false, className }: BalancePillProps) {
  const info = describeBalance(balance);
  const Icon = info.kind === 'due' ? ArrowUpRight : info.kind === 'advance' ? ArrowDownLeft : CheckCircle2;

  return (
    <div
      className={cn(
        'inline-flex flex-col gap-0.5 rounded-2xl border px-3.5 py-2',
        styleByKind[info.kind],
        className,
      )}
    >
      <div className="inline-flex items-center gap-1.5 text-sm font-semibold">
        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{info.label}:</span>
        <span className="tabular-nums">{info.amountFormatted}</span>
      </div>
      {showHelper && <p className="text-xs opacity-90">{info.helperText}</p>}
    </div>
  );
}
