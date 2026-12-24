const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatINR(amount: number | string | null | undefined): string {
  const num = Number(amount ?? 0);
  if (!Number.isFinite(num)) return inrFormatter.format(0);
  return inrFormatter.format(num);
}

export type BalanceKind = 'due' | 'advance' | 'settled';

export interface BalanceDescriptor {
  kind: BalanceKind;
  label: string;
  helperText: string;
  amountFormatted: string;
  rawAmount: number;
}

/**
 * Matches farmilky-engine ledger sign convention:
 * - Positive (> 0): customer owes (Amount Due)
 * - Zero (=== 0): Settled
 * - Negative (< 0): customer has Advance Credit
 */
export function describeBalance(balance: number | string | null | undefined): BalanceDescriptor {
  const num = Number(balance ?? 0);
  const safe = Number.isFinite(num) ? Math.round(num * 100) / 100 : 0;

  if (safe > 0) {
    return {
      kind: 'due',
      label: 'Amount Due',
      helperText: 'Payable on your monthly statement or delivery',
      amountFormatted: formatINR(safe),
      rawAmount: safe,
    };
  }
  if (safe < 0) {
    return {
      kind: 'advance',
      label: 'Advance Credit',
      helperText: 'Will be adjusted automatically against future deliveries',
      amountFormatted: formatINR(Math.abs(safe)),
      rawAmount: safe,
    };
  }
  return {
    kind: 'settled',
    label: 'All Settled',
    helperText: 'No outstanding balance on your account',
    amountFormatted: formatINR(0),
    rawAmount: 0,
  };
}
