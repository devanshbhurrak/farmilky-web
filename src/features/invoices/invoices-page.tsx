import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FileText } from 'lucide-react';
import { toast } from 'sonner';
import { Pagination } from '@/components/data/pagination';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import type { Invoice } from '@/types';
import { InvoiceCard } from './invoice-card';
import { invoiceApi } from './invoice-api';
import { useMyInvoices } from './invoice-hooks';
import { InvoiceSkeleton } from './invoice-skeleton';

function safePdfFilename(invoiceNumber: string): string {
  const cleaned = invoiceNumber.replace(/[^a-zA-Z0-9._-]/g, '_');
  return cleaned.endsWith('.pdf') ? cleaned : `${cleaned || 'invoice'}.pdf`;
}

export function InvoicesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawPage = Number(searchParams.get('page') ?? '1');
  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;

  const { data, isLoading, isError, error, refetch } = useMyInvoices({ page, limit: 12 });
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const items = data?.items ?? [];
  const meta = data?.meta;

  function handlePageChange(nextPage: number) {
    const next = new URLSearchParams(searchParams);
    if (nextPage <= 1) next.delete('page');
    else next.set('page', String(nextPage));
    setSearchParams(next);
  }

  async function handleDownload(invoice: Invoice) {
    if (downloadingId) return;
    setDownloadingId(invoice.id);
    try {
      const { blob, filename } = await invoiceApi.downloadMyPdf(invoice.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename ?? safePdfFilename(invoice.invoiceNumber);
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast.success(`Downloaded ${invoice.invoiceNumber}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to download invoice PDF.');
    } finally {
      setDownloadingId(null);
    }
  }

  return (
    <section className="app-container max-w-4xl py-10 sm:py-12">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-widest text-[#9a4200]">Billing</p>
        <h1 className="font-display mt-1 text-3xl font-bold text-[#2e5a38] sm:text-4xl">My Invoices</h1>
        <p className="mt-1 text-sm text-[#5f6b63]">
          View monthly billing statements and download PDF invoices.
        </p>
      </div>

      {isLoading ? (
        <InvoiceSkeleton />
      ) : isError ? (
        <ErrorState
          message={error instanceof Error ? error.message : 'Unable to load your invoices.'}
          onRetry={() => void refetch()}
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<FileText className="h-6 w-6" aria-hidden="true" />}
          title="No invoices yet"
          description="Your monthly billing invoices will appear here once generated."
        />
      ) : (
        <div className="space-y-3">
          {items.map((invoice) => {
            const isDownloading = downloadingId === invoice.id;
            return (
              <InvoiceCard
                key={invoice.id}
                invoice={invoice}
                isDownloading={isDownloading}
                downloadsDisabled={Boolean(downloadingId)}
                onDownload={(target) => void handleDownload(target)}
              />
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
