import { Badge, type BadgeVariant } from '@/components/ui/badge';
import { titleCase } from '@/lib/utils';

const STATUS_VARIANTS: Record<string, BadgeVariant> = {
  active: 'success',
  delivered: 'success',
  paid: 'success',
  resolved: 'success',
  completed: 'success',
  confirmed: 'success',
  approved: 'success',
  available: 'success',
  sent: 'info',
  in_progress: 'info',
  partially_paid: 'info',
  morning: 'info',
  evening: 'accent',
  paused: 'warning',
  pending: 'warning',
  placed: 'warning',
  draft: 'warning',
  open: 'warning',
  requested: 'warning',
  skipped: 'warning',
  overdue: 'danger',
  cancelled: 'danger',
  failed: 'danger',
  missed: 'danger',
  closed: 'neutral',
  rejected: 'danger',
  void: 'neutral',
};

export interface StatusBadgeProps {
  status: string;
  label?: string;
  className?: string;
}

export function StatusBadge({ status, label, className }: StatusBadgeProps) {
  const key = status.toLowerCase();
  const variant = STATUS_VARIANTS[key] ?? 'neutral';
  return (
    <Badge variant={variant} className={className}>
      {label ?? titleCase(status)}
    </Badge>
  );
}
