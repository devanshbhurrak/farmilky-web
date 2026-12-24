import { useSearchParams } from 'react-router-dom';
import { ArrowDownLeft, ArrowUpRight, Wallet } from 'lucide-react';
import { BalancePill } from '@/components/data/balance-pill';
import { Pagination } from '@/components/data/pagination';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { useAuth } from '@/features/auth/auth-context';
import { formatINR } from '@/lib/currency';
import { formatDateIN, todayIST } from '@/lib/date';
import { cn, titleCase } from '@/lib/utils';
import type { Transaction } from '@/types';
import { useMyPassbook } from './passbook-hooks';
import { PassbookSkeleton } from './passbook-skeleton';

const MONTHS = [
  { value: '', label: 'All months' },
  { value: '1', label: 'January' },
  { value: '2', label: 'February' },
  { value: '3', label: 'March' },
  { value: '4', label: 'April' },
  { value: '5', label: 'May' },
  { value: '6', label: 'June' },
  { value: '7', label: 'July' },
  { value: '8', label: 'August' },
  { value: '9', label: 'September' },
  { value: '10', label: 'October' },
  { value: '11', label: 'November' },
  { value: '12', label: 'December' },
];

const CURRENT_YEAR = Number(todayIST().slice(0, 4));
const YEARS = [
  { value: '', label: 'All years' },
  ...Array.from({ length: 4 }, (_, i) => {
    const yr = String(CURRENT_YEAR - i);
    return { value: yr, label: yr };
  }),
];

const PAGE_LIMIT = 20;

function formatTxnType(type: Transaction['txnType']): string {
  return titleCase(type.replace(/_/g, ' '));
}

export function PassbookPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const rawPage = Number(searchParams.get('page') ?? '1');
  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;
  const rawMonth = Number(searchParams.get('month') ?? '');
  const selectedMonth =
    Number.isInteger(rawMonth) && rawMonth >= 1 && rawMonth <= 12 ? rawMonth : undefined;
  const rawYear = Number(searchParams.get('year') ?? '');
  const year = Number.isInteger(rawYear) && rawYear >= 2000 && rawYear <= 2100 ? rawYear : undefined;
  // The engine only applies month filtering when year is also provided.
  const month = year ? selectedMonth : undefined;

  const { data, isLoading, isError, error, refetch } = useMyPassbook({
    page,
    limit: PAGE_LIMIT,
    month,
    year,
  });

  const items = data?.items ?? [];
  const meta = data?.meta;

  function updateFilter(nextMonth: string, nextYear: string) {
    const resolvedYear = nextMonth && !nextYear ? String(CURRENT_YEAR) : nextYear;
    const next = new URLSearchParams();
    if (resolvedYear) {
      next.set('year', resolvedYear);
      if (nextMonth) next.set('month', nextMonth);
    }
    setSearchParams(next);
  }

  function handlePageChange(nextPage: number) {
    const next = new URLSearchParams(searchParams);
    if (nextPage <= 1) next.delete('page');
    else next.set('page', String(nextPage));
    setSearchParams(next);
  }

  const hasFilters = Boolean(month || year);

  return (
    <section className="app-container max-w-4xl py-10 sm:py-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#9a4200]">Account Ledger</p>
          <h1 className="font-display mt-1 text-3xl font-bold text-[#2e5a38] sm:text-4xl">My Passbook</h1>
          <p className="mt-1 text-sm text-[#5f6b63]">
            Read-only history of deliveries, orders, payments, and adjustments.
          </p>
        </div>
        {user?.accountBalance != null && <BalancePill balance={user.accountBalance} />}
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-3 rounded-2xl border border-[#e6dcce] bg-white p-4">
        <div className="w-40">
          <Select
            aria-label="Filter by month"
            value={month ? String(month) : ''}
            onChange={(e) => updateFilter(e.target.value, year ? String(year) : '')}
            options={MONTHS}
          />
        </div>
        <div className="w-36">
          <Select
            aria-label="Filter by year"
            value={year ? String(year) : ''}
            onChange={(e) => {
              const nextYear = e.target.value;
              updateFilter(nextYear && selectedMonth ? String(selectedMonth) : '', nextYear);
            }}
            options={YEARS}
          />
        </div>
        {hasFilters && (
          <Button type="button" variant="ghost" size="sm" onClick={() => updateFilter('', '')}>
            Clear filters
          </Button>
        )}
      </div>

      {isLoading ? (
        <PassbookSkeleton />
      ) : isError ? (
        <ErrorState
          message={error instanceof Error ? error.message : 'Unable to load passbook transactions.'}
          onRetry={() => void refetch()}
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Wallet className="h-6 w-6" aria-hidden="true" />}
          title={hasFilters ? 'No transactions for this period' : 'No transactions yet'}
          description={
            hasFilters
              ? 'Try selecting a different month or year, or clear filters.'
              : 'Your deliveries, orders, and recorded payments will appear here.'
          }
          actionLabel={hasFilters ? 'Clear filters' : undefined}
          onAction={hasFilters ? () => updateFilter('', '') : undefined}
        />
      ) : (
        <div className="space-y-3">
          {items.map((txn) => {
            const isCredit = txn.entryType === 'credit';
            const displayDate = txn.date ?? txn.createdAt;
            return (
              <article
                key={txn.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e6dcce] bg-white p-4 shadow-[0_2px_10px_rgba(46,90,56,0.03)]"
              >
                <div className="flex items-start gap-3">
                  <span
                    className={cn(
                      'mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full',
                      isCredit ? 'bg-[#ebf2ec] text-[#2e5a38]' : 'bg-[#fef2f2] text-[#b91c1c]',
                    )}
                    aria-hidden="true"
                  >
                    {isCredit ? <ArrowDownLeft className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
                  </span>
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-sm font-semibold text-[#1c241e]">
                        {txn.description ?? formatTxnType(txn.txnType)}
                      </h2>
                      <Badge variant={isCredit ? 'success' : 'danger'}>
                        {isCredit ? 'Credit' : 'Debit'}
                      </Badge>
                    </div>
                    <p className="text-xs text-[#5f6b63]">
                      {formatTxnType(txn.txnType)}
                      {txn.txnNumber ? ` · #${txn.txnNumber}` : ''}
                      {txn.paymentMethod ? ` · ${titleCase(txn.paymentMethod.replace(/_/g, ' '))}` : ''}
                      {displayDate ? ` · ${formatDateIN(displayDate)}` : ''}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <p
                    className={cn(
                      'text-sm font-bold tabular-nums',
                      isCredit ? 'text-[#2e5a38]' : 'text-[#b91c1c]',
                    )}
                  >
                    {isCredit ? '+' : '−'}
                    {formatINR(txn.amount)}
                  </p>
                  {txn.runningBalance != null && (
                    <p className="text-xs text-[#5f6b63] tabular-nums">
                      Balance: {formatINR(txn.runningBalance)}
                    </p>
                  )}
                </div>
              </article>
            );
          })}

          {meta && meta.totalPages > 1 && (
            <div className="pt-4">
              <Pagination
                page={meta.page}
                totalPages={meta.totalPages}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </div>
      )}
    </section>
  );
}
