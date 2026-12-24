import type { UseFormRegister } from 'react-hook-form';
import { Banknote, BookOpen } from 'lucide-react';
import { brandConfig } from '@/config/brand';
import type { CheckoutFormValues } from './checkout-schemas';

export interface CheckoutPaymentProps {
  register: UseFormRegister<CheckoutFormValues>;
}

export function CheckoutPayment({ register }: CheckoutPaymentProps) {
  return (
    <div className="space-y-4 border-t border-[#e6dcce] pt-6">
      <div>
        <h2 className="font-display text-xl font-semibold text-[#1c241e]">Payment &amp; Billing</h2>
        <p className="mt-1 text-xs text-[#5f6b63]">
          Orders are placed as Cash on Delivery (COD). Online payment gateway checkout is not yet available.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-[#cbbba5] bg-white p-4 has-[:checked]:border-[#2e5a38] has-[:checked]:bg-[#ebf2ec]">
          <input
            type="radio"
            value="pay_at_delivery"
            className="mt-1 h-4 w-4 accent-[#2e5a38]"
            {...register('billingMode')}
          />
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1c241e]">
              <Banknote className="h-4 w-4 text-[#2e5a38]" aria-hidden="true" />
              Pay at Delivery
            </span>
            <p className="text-xs text-[#5f6b63]">Settle directly with your delivery partner on arrival.</p>
          </div>
        </label>

        <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-[#cbbba5] bg-white p-4 has-[:checked]:border-[#2e5a38] has-[:checked]:bg-[#ebf2ec]">
          <input
            type="radio"
            value="subscription_ledger"
            className="mt-1 h-4 w-4 accent-[#2e5a38]"
            {...register('billingMode')}
          />
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1c241e]">
              <BookOpen className="h-4 w-4 text-[#2e5a38]" aria-hidden="true" />
              Account Ledger
            </span>
            <p className="text-xs text-[#5f6b63]">
              Add to your {brandConfig.name} passbook for monthly billing.
            </p>
          </div>
        </label>
      </div>
    </div>
  );
}
