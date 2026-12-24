import type { FieldErrors, UseFormRegister } from 'react-hook-form';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { todayIST } from '@/lib/date';
import type { CheckoutFormValues } from './checkout-schemas';

export interface CheckoutAddressFormProps {
  register: UseFormRegister<CheckoutFormValues>;
  errors: FieldErrors<CheckoutFormValues>;
}

export function CheckoutAddressForm({ register, errors }: CheckoutAddressFormProps) {
  const minDate = todayIST();

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#1c241e]">Delivery Address</h2>
          <p className="mt-1 text-xs text-[#5f6b63]">
            Saved addresses and automatic pincode serviceability checks are not yet available in the backend. Our team
            will confirm route coverage if needed.
          </p>
        </div>

        <FormField label="Street address" error={errors.street?.message} required>
          <Input
            type="text"
            autoComplete="street-address"
            placeholder="House no., street, landmark"
            {...register('street')}
          />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="City" error={errors.city?.message} required>
            <Input type="text" autoComplete="address-level2" placeholder="City" {...register('city')} />
          </FormField>

          <FormField label="State" error={errors.state?.message} required>
            <Input type="text" autoComplete="address-level1" placeholder="State" {...register('state')} />
          </FormField>
        </div>

        <FormField label="Pincode" error={errors.pincode?.message} helperText="6-digit Indian pincode" required>
          <Input
            type="text"
            inputMode="numeric"
            maxLength={6}
            autoComplete="postal-code"
            placeholder="483113"
            {...register('pincode')}
          />
        </FormField>
      </div>

      <div className="space-y-4 border-t border-[#e6dcce] pt-6">
        <h2 className="font-display text-xl font-semibold text-[#1c241e]">Delivery Schedule</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Preferred delivery date" error={errors.deliveryDate?.message} required>
            <Input type="date" min={minDate} {...register('deliveryDate')} />
          </FormField>

          <FormField label="Delivery slot" error={errors.deliverySlot?.message} required>
            <Select
              {...register('deliverySlot')}
              options={[
                { value: 'morning', label: 'Morning' },
                { value: 'evening', label: 'Evening' },
              ]}
            />
          </FormField>
        </div>
      </div>
    </div>
  );
}
