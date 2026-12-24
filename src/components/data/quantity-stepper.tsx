import { Minus, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface QuantityStepperProps {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
}

function roundToStep(value: number, step: number): number {
  const decimals = (step.toString().split('.')[1] ?? '').length;
  return Number(value.toFixed(decimals));
}

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 100,
  step = 1,
  unit,
  disabled = false,
  ariaLabel = 'Quantity',
  className,
}: QuantityStepperProps) {
  const canDecrement = !disabled && value - step >= min - 1e-9;
  const canIncrement = !disabled && value + step <= max + 1e-9;

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cn(
        'inline-flex h-10 items-center overflow-hidden rounded-xl border border-[#cbbba5] bg-white',
        disabled && 'opacity-60',
        className,
      )}
    >
      <button
        type="button"
        disabled={!canDecrement}
        onClick={() => onChange(Math.max(min, roundToStep(value - step, step)))}
        aria-label={`Decrease ${ariaLabel.toLowerCase()}`}
        className="inline-flex h-full w-10 cursor-pointer items-center justify-center text-[#2e5a38] transition-colors hover:bg-[#ebf2ec] disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Minus className="h-4 w-4" aria-hidden="true" />
      </button>
      <span
        aria-live="polite"
        className="min-w-12 px-2 text-center text-sm font-semibold text-[#1c241e] tabular-nums"
      >
        {value}
        {unit ? ` ${unit}` : ''}
      </span>
      <button
        type="button"
        disabled={!canIncrement}
        onClick={() => onChange(Math.min(max, roundToStep(value + step, step)))}
        aria-label={`Increase ${ariaLabel.toLowerCase()}`}
        className="inline-flex h-full w-10 cursor-pointer items-center justify-center text-[#2e5a38] transition-colors hover:bg-[#ebf2ec] disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
