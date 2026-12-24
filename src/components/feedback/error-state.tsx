import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface ErrorStateProps {
  title?: string;
  message?: string;
  actionLabel?: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({
  title = 'Unable to load this right now',
  message = 'Please check your connection and try again.',
  actionLabel = 'Try Again',
  onRetry,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center justify-center rounded-3xl border border-[#fecaca] bg-[#fef2f2] px-6 py-10 text-center',
        className,
      )}
    >
      <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#b91c1c] shadow-sm">
        <AlertTriangle className="h-6 w-6" aria-hidden="true" />
      </div>
      <h2 className="font-display text-lg font-semibold text-[#1c241e]">{title}</h2>
      <p className="mt-1 max-w-sm text-sm text-[#4a554e]">{message}</p>
      {onRetry && (
        <Button variant="outline" className="mt-5" onClick={onRetry}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
