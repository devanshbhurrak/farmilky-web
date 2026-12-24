import { useState } from 'react';
import { toast } from 'sonner';
import { QuantityStepper } from '@/components/data/quantity-stepper';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { FormField } from '@/components/ui/form-field';
import { Textarea } from '@/components/ui/textarea';
import { ApiError } from '@/lib/api-client';
import type { OrderItem } from '@/types';
import { useCreateReturn } from './return-hooks';

export interface ReturnRequestDialogProps {
  open: boolean;
  onClose: () => void;
  orderId: string;
  items: OrderItem[];
}

export function ReturnRequestDialog({ open, onClose, orderId, items }: ReturnRequestDialogProps) {
  const createReturn = useCreateReturn();
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [reason, setReason] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function toggleItem(item: OrderItem, checked: boolean) {
    setSelected((prev) => {
      const next = { ...prev };
      if (checked) {
        next[item.id] = Math.max(1, Math.trunc(Number(item.quantity) || 1));
      } else {
        delete next[item.id];
      }
      return next;
    });
  }

  function updateQty(itemId: string, qty: number) {
    setSelected((prev) => ({ ...prev, [itemId]: qty }));
  }

  function handleClose() {
    setErrorMsg(null);
    onClose();
  }

  async function handleSubmit() {
    setErrorMsg(null);
    const chosenItems = Object.entries(selected).map(([orderItemId, quantity]) => ({
      orderItemId,
      quantity,
    }));

    if (chosenItems.length === 0) {
      setErrorMsg('Select at least one item to return.');
      return;
    }
    const trimmedReason = reason.trim();
    if (!trimmedReason) {
      setErrorMsg('Enter a reason for the return request.');
      return;
    }

    try {
      await createReturn.mutateAsync({
        orderId,
        reason: trimmedReason,
        items: chosenItems,
      });
      toast.success('Return request submitted for review.');
      setSelected({});
      setReason('');
      handleClose();
    } catch (err) {
      setErrorMsg(err instanceof ApiError ? err.message : 'Unable to submit return request.');
    }
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      title="Request a Return"
      description="Select the items and quantities you want our team to review. Submitting a request does not guarantee approval."
    >
      <div className="space-y-4">
        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl border border-[#fecaca] bg-[#fef2f2] px-3.5 py-2.5 text-sm font-medium text-[#b91c1c]"
          >
            {errorMsg}
          </div>
        )}

        <ul className="divide-y divide-[#e6dcce] rounded-2xl border border-[#e6dcce]">
          {items.map((item) => {
            const maxQty = Math.max(1, Math.trunc(Number(item.quantity) || 1));
            const isChecked = item.id in selected;
            return (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 p-3.5">
                <label className="flex cursor-pointer items-center gap-3 text-sm">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={(e) => toggleItem(item, e.target.checked)}
                    className="h-4 w-4 accent-[#2e5a38]"
                  />
                  <div>
                    <p className="font-semibold text-[#1c241e]">{item.productName ?? 'Item'}</p>
                    <p className="text-xs text-[#5f6b63]">
                      {item.variantLabel ? `${item.variantLabel} · ` : ''}Ordered: {maxQty}
                    </p>
                  </div>
                </label>
                {isChecked && (
                  <QuantityStepper
                    value={selected[item.id] ?? 1}
                    min={1}
                    max={maxQty}
                    step={1}
                    disabled={createReturn.isPending}
                    ariaLabel={`Return quantity for ${item.productName ?? 'item'}`}
                    onChange={(qty) => updateQty(item.id, qty)}
                  />
                )}
              </li>
            );
          })}
        </ul>

        <FormField label="Reason for return" required helperText={`${reason.length}/500 characters`}>
          <Textarea
            rows={3}
            maxLength={500}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Describe the issue with the selected items"
          />
        </FormField>

        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={handleClose} disabled={createReturn.isPending}>
            Cancel
          </Button>
          <Button onClick={() => void handleSubmit()} isLoading={createReturn.isPending}>
            Submit Return Request
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
