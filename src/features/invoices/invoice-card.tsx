import { useId, useState } from 'react';
import { ChevronDown, ChevronUp, Download } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { StatusBadge } from '@/components/data/status-badge';
import { ErrorState } from '@/components/feedback/error-state';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { formatINR } from '@/lib/currency';
import { formatDateIN } from '@/lib/date';
import type { Invoice, InvoiceDetailResponse } from '@/types';
import { useMyInvoiceDetail } from './invoice-hooks';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function formatBillingPeriod(invoice: Invoice): string {
  if (!invoice.billingPeriod) return 'Billing statement';
  const monthName = MONTH_NAMES[invoice.billingPeriod.month - 1] ?? `Month ${invoice.billingPeriod.month}`;
  return `${monthName} ${invoice.billingPeriod.year}`;
}

function buildUpiUri(detail: InvoiceDetailResponse): string | null {
  const upiId = detail.brandConfig?.upiId?.trim();
  const netDue = Number(detail.invoice?.netAmountDue);
  if (!upiId || !Number.isFinite(netDue) || netDue <= 0) return null;

  const params = new URLSearchParams({
    pa: upiId,
    cu: 'INR',
    am: netDue.toFixed(2),
    tn: `Invoice ${detail.invoice.invoiceNumber}`,
  });
  const upiName = detail.brandConfig?.upiName?.trim();
  if (upiName) params.set('pn', upiName);
  return `upi://pay?${params.toString()}`;
}

export interface InvoiceCardProps {
  invoice: Invoice;
  isDownloading: boolean;
  downloadsDisabled: boolean;
  onDownload: (invoice: Invoice) => void;
}

export function InvoiceCard({
  invoice,
  isDownloading,
  downloadsDisabled,
  onDownload,
}: InvoiceCardProps) {
  const panelId = useId();
  const [expanded, setExpanded] = useState(false);
  const detailQuery = useMyInvoiceDetail(invoice.id, expanded);
  const detail = detailQuery.data;

  return (
    <article className="rounded-2xl border border-[#e6dcce] bg-white p-5 shadow-[0_2px_10px_rgba(46,90,56,0.03)]">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-lg font-semibold text-[#1c241e]">
              {invoice.invoiceNumber}
            </h2>
            <StatusBadge status={invoice.status} />
          </div>
          <p className="text-xs text-[#5f6b63]">
            {formatBillingPeriod(invoice)}
            {invoice.dueDate ? ` · Due ${formatDateIN(invoice.dueDate)}` : ''}
          </p>
          <div className="flex flex-wrap gap-4 pt-1 text-xs text-[#4a554e] tabular-nums">
            {invoice.totalAmount != null && (
              <span>Total: <strong>{formatINR(invoice.totalAmount)}</strong></span>
            )}
            {invoice.amountPaid != null && (
              <span>Paid: <strong>{formatINR(invoice.amountPaid)}</strong></span>
            )}
            <span>
              Due: <strong className="text-[#2e5a38]">{formatINR(invoice.netAmountDue)}</strong>
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant="ghost"
            aria-expanded={expanded}
            aria-controls={panelId}
            onClick={() => setExpanded((current) => !current)}
          >
            {expanded ? (
              <ChevronUp className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            )}
            {expanded ? 'Hide details' : 'View details'}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            isLoading={isDownloading}
            disabled={downloadsDisabled && !isDownloading}
            onClick={() => onDownload(invoice)}
          >
            <Download className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Download PDF
          </Button>
        </div>
      </div>

      {expanded && (
        <div id={panelId} className="mt-4 border-t border-[#e6dcce] pt-4">
          {detailQuery.isLoading ? (
            <div className="space-y-3" aria-busy="true" aria-label="Loading invoice details">
              <Skeleton className="h-16 w-full rounded-xl" />
              <Skeleton className="h-24 w-full rounded-xl" />
            </div>
          ) : detailQuery.isError ? (
            <ErrorState
              message={detailQuery.error instanceof Error ? detailQuery.error.message : 'Unable to load invoice details.'}
              onRetry={() => void detailQuery.refetch()}
            />
          ) : detail ? (
            <InvoiceDetailContent detail={detail} />
          ) : null}
        </div>
      )}
    </article>
  );
}

function InvoiceDetailContent({ detail }: { detail: InvoiceDetailResponse }) {
  const upiUri = buildUpiUri(detail);
  const productSummary = Array.isArray(detail.productSummary) ? detail.productSummary : [];
  const lineItems = Array.isArray(detail.lineItems) ? detail.lineItems : [];

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_auto]">
      <div className="space-y-5">
        {productSummary.length > 0 && (
          <section aria-label="Product summary">
            <h3 className="text-sm font-semibold text-[#1c241e]">Product Summary</h3>
            <ul className="mt-2 divide-y divide-[#e6dcce] rounded-xl border border-[#e6dcce]">
              {productSummary.map((item, index) => (
                <li
                  key={`${item.productName}-${item.variantLabel ?? ''}-${index}`}
                  className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-sm"
                >
                  <span className="text-[#1c241e]">
                    {item.productName}
                    {item.variantLabel ? ` · ${item.variantLabel}` : ''}
                  </span>
                  <span className="text-xs text-[#5f6b63] tabular-nums">
                    {item.totalQuantity}{item.unit ? ` ${item.unit}` : ''} · {formatINR(item.totalAmount)}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {lineItems.length > 0 && (
          <section aria-label="Invoice line items">
            <h3 className="text-sm font-semibold text-[#1c241e]">Line Items</h3>
            <div className="mt-2 overflow-x-auto rounded-xl border border-[#e6dcce]">
              <table className="w-full min-w-[32rem] text-left text-sm">
                <thead className="bg-[#f8f4ee] text-xs uppercase tracking-wide text-[#5f6b63]">
                  <tr>
                    <th scope="col" className="px-3.5 py-2.5 font-semibold">Description</th>
                    <th scope="col" className="px-3.5 py-2.5 text-right font-semibold">Qty</th>
                    <th scope="col" className="px-3.5 py-2.5 text-right font-semibold">Unit Price</th>
                    <th scope="col" className="px-3.5 py-2.5 text-right font-semibold">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e6dcce]">
                  {lineItems.map((item, index) => (
                    <tr key={item.id ?? `${item.description}-${index}`}>
                      <td className="px-3.5 py-2.5 text-[#1c241e]">
                        {item.description}
                        {item.date && (
                          <span className="block text-xs text-[#5f6b63]">{formatDateIN(item.date)}</span>
                        )}
                      </td>
                      <td className="px-3.5 py-2.5 text-right tabular-nums">{item.quantity ?? '—'}</td>
                      <td className="px-3.5 py-2.5 text-right tabular-nums">
                        {item.unitPrice != null ? formatINR(item.unitPrice) : '—'}
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-semibold tabular-nums">
                        {formatINR(item.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>

      {upiUri && (
        <section
          aria-label="UPI payment"
          className="flex flex-col items-center gap-3 rounded-2xl border border-[#d6e7d8] bg-[#f8fbf8] p-4 text-center lg:w-56"
        >
          <p className="text-sm font-semibold text-[#1c241e]">Pay via UPI</p>
          <div className="rounded-xl bg-white p-2">
            <QRCodeSVG
              value={upiUri}
              size={144}
              level="M"
              marginSize={2}
              title={`UPI QR code for invoice ${detail.invoice.invoiceNumber}`}
            />
          </div>
          <a
            href={upiUri}
            className="inline-flex h-9 items-center justify-center rounded-lg border border-[#cbbba5] bg-white px-3.5 text-sm font-semibold text-[#2e5a38] hover:bg-[#ebf2ec]"
          >
            Open UPI App
          </a>
          <p className="text-xs text-[#5f6b63]">
            Pay {formatINR(detail.invoice.netAmountDue)} to {detail.brandConfig.upiName?.trim() || detail.brandConfig.upiId}.
            Your account is updated once the dairy records the payment.
          </p>
        </section>
      )}
    </div>
  );
}
