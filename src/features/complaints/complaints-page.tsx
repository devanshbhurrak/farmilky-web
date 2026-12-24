import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useSearchParams } from 'react-router-dom';
import { MessageSquareWarning, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { z } from 'zod';
import { StatusBadge } from '@/components/data/status-badge';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog } from '@/components/ui/dialog';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { UUID_REGEX } from '@/features/products/product-api';
import { ApiError } from '@/lib/api-client';
import { formatDateIN } from '@/lib/date';
import { typedZodResolver } from '@/lib/resolver';
import { titleCase } from '@/lib/utils';
import type { ComplaintCategory, ComplaintRefType, CreateComplaintPayload } from '@/types';
import { useCreateComplaint, useMyComplaints } from './complaint-hooks';

const RELATED_TO_OPTIONS: ComplaintCategory[] = ['order', 'subscription', 'delivery', 'product', 'other'];
const REFERENCE_TYPES: ComplaintRefType[] = ['order', 'subscription', 'delivery_manifest', 'product'];

const createComplaintFormSchema = z.object({
  relatedTo: z.enum(['order', 'subscription', 'delivery', 'product', 'other']),
  subject: z.string().trim().min(1, 'Subject is required'),
  description: z
    .string()
    .trim()
    .min(1, 'Description is required')
    .max(2000, 'Description must be at most 2000 characters'),
});

type CreateComplaintFormValues = z.infer<typeof createComplaintFormSchema>;

interface ComplaintReferenceContext {
  relatedTo: ComplaintCategory;
  referenceId: string;
  referenceType?: ComplaintRefType;
}

function parseRelatedTo(value: string | null): ComplaintCategory | undefined {
  return RELATED_TO_OPTIONS.find((option) => option === value);
}

function inferReferenceType(
  relatedTo: ComplaintCategory,
  explicitType: string | null,
): ComplaintRefType | undefined {
  const requestedType = REFERENCE_TYPES.find((type) => type === explicitType);
  if (requestedType) return requestedType;
  if (relatedTo === 'order') return 'order';
  if (relatedTo === 'subscription') return 'subscription';
  if (relatedTo === 'product') return 'product';
  return undefined;
}

export function ComplaintsPage() {
  const [searchParams] = useSearchParams();
  const [initialReference] = useState<ComplaintReferenceContext | null>(() => {
    const relatedTo = parseRelatedTo(searchParams.get('relatedTo'));
    const rawReferenceId = searchParams.get('referenceId');
    if (!relatedTo || !rawReferenceId || !UUID_REGEX.test(rawReferenceId)) return null;
    return {
      relatedTo,
      referenceId: rawReferenceId,
      referenceType: inferReferenceType(relatedTo, searchParams.get('referenceType')),
    };
  });
  const [reference, setReference] = useState<ComplaintReferenceContext | null>(initialReference);
  const [dialogOpen, setDialogOpen] = useState(Boolean(initialReference));
  const { data, isLoading, isError, error, refetch } = useMyComplaints({ page: 1, limit: 20 });
  const createComplaint = useCreateComplaint();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const items = data?.items ?? [];

  const form = useForm<CreateComplaintFormValues>({
    resolver: typedZodResolver(createComplaintFormSchema),
    defaultValues: {
      relatedTo: initialReference?.relatedTo ?? 'order',
      subject: '',
      description: '',
    },
  });
  const descriptionValue =
    useWatch({ control: form.control, name: 'description', defaultValue: '' }) ?? '';
  const descriptionLength = descriptionValue.length;

  async function onSubmit(values: CreateComplaintFormValues) {
    if (createComplaint.isPending) return;
    setSubmitError(null);
    const payload: CreateComplaintPayload = {
      relatedTo: values.relatedTo,
      subject: values.subject,
      description: values.description,
    };
    if (reference && reference.relatedTo === values.relatedTo) {
      payload.referenceId = reference.referenceId;
      if (reference.referenceType) payload.referenceType = reference.referenceType;
    }
    try {
      await createComplaint.mutateAsync(payload);
      setReference(null);
      form.reset({ relatedTo: 'order', subject: '', description: '' });
      setDialogOpen(false);
      toast.success('Complaint submitted. Our team will review it shortly.');
    } catch (err) {
      setSubmitError(err instanceof ApiError ? err.message : 'Unable to submit complaint.');
    }
  }

  return (
    <section className="app-container max-w-4xl py-10 sm:py-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#9a4200]">Support</p>
          <h1 className="font-display mt-1 text-3xl font-bold text-[#2e5a38] sm:text-4xl">My Complaints</h1>
          <p className="mt-1 text-sm text-[#5f6b63]">
            Raise an issue about an order, subscription, delivery, or product.
          </p>
        </div>
        <Button type="button" onClick={() => setDialogOpen(true)}>
          <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
          Raise Complaint
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3" aria-busy="true" aria-label="Loading complaints">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-2xl" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState
          message={error instanceof Error ? error.message : 'Unable to load complaints.'}
          onRetry={() => void refetch()}
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<MessageSquareWarning className="h-6 w-6" aria-hidden="true" />}
          title="No complaints raised"
          description="If you ever face an issue with a delivery or order, let us know here."
          actionLabel="Raise Complaint"
          onAction={() => setDialogOpen(true)}
        />
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <Card key={item.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#1c241e]">{item.subject}</h2>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <Badge variant="neutral">{titleCase(item.relatedTo)}</Badge>
                    {item.createdAt && (
                      <span className="text-xs text-[#5f6b63]">{formatDateIN(item.createdAt)}</span>
                    )}
                  </div>
                </div>
                <StatusBadge status={item.status} />
              </div>
              <p className="mt-3 text-sm text-[#4a554e]">{item.description}</p>
              {item.adminResponse && (
                <div className="mt-3 rounded-xl border border-[#d6e7d8] bg-[#ebf2ec] px-3.5 py-2.5 text-sm text-[#2e5a38]">
                  <span className="font-semibold">Response:</span> {item.adminResponse}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title="Raise a Complaint"
        description="Share details about your issue so we can assist you."
      >
        {submitError && (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-sm font-medium text-[#b91c1c]"
          >
            {submitError}
          </div>
        )}
        {reference && (
          <div className="mb-4 rounded-xl border border-[#d6e7d8] bg-[#f8fbf8] px-3.5 py-2.5 text-xs text-[#2e5a38]">
            Linked to {reference.relatedTo}: <span className="font-mono">{reference.referenceId}</span>
          </div>
        )}
        <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-4">
          <FormField label="Related to" error={form.formState.errors.relatedTo?.message} required>
            <Select
              {...form.register('relatedTo')}
              options={[
                { value: 'order', label: 'Order' },
                { value: 'subscription', label: 'Subscription' },
                { value: 'delivery', label: 'Delivery' },
                { value: 'product', label: 'Product' },
                { value: 'other', label: 'Other' },
              ]}
            />
          </FormField>
          <FormField label="Subject" error={form.formState.errors.subject?.message} required>
            <Input placeholder="Brief summary of the issue" {...form.register('subject')} />
          </FormField>
          <FormField
            label="Description"
            error={form.formState.errors.description?.message}
            helperText={`${descriptionLength}/2000 characters`}
            required
          >
            <Textarea
              rows={4}
              maxLength={2000}
              placeholder="Describe what happened..."
              {...form.register('description')}
            />
          </FormField>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={createComplaint.isPending}>
              Submit Complaint
            </Button>
          </div>
        </form>
      </Dialog>
    </section>
  );
}
