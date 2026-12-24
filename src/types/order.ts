import type { BillingMode, DeliverySlot, ISODateString, ISODateTimeString, PaymentMethod, UUID } from './common';
import type { AddressInput } from './user';

export type OrderStatus = 'placed' | 'confirmed' | 'delivered' | 'cancelled';
export type OrderPaymentStatus = 'pending' | 'paid' | 'failed';
export type DeliveryAttemptStatus = 'delivered' | 'failed' | 'skipped';

export interface OrderItem {
  id: UUID;
  orderId: UUID;
  productId: UUID;
  variantId?: UUID | null;
  productName?: string | null;
  variantLabel?: string | null;
  productImage?: string | null;
  quantity: number;
  unitPrice: string | number;
  lineTotal: string | number;
}

export interface OrderDeliveryAttempt {
  id: UUID;
  orderId: UUID;
  status: DeliveryAttemptStatus;
  reason?: string | null;
  notes?: string | null;
  attemptedAt?: ISODateTimeString;
}

export interface Order {
  id: UUID;
  tenantId: UUID;
  userId: UUID;
  orderNumber?: string | null;
  orderStatus: OrderStatus;
  paymentStatus: OrderPaymentStatus;
  paymentMethod: PaymentMethod;
  billingMode: BillingMode;
  totalAmount: string | number;
  deliveryDate?: ISODateString | null;
  deliverySlot?: DeliverySlot | null;
  addressStreet?: string | null;
  addressCity?: string | null;
  addressState?: string | null;
  addressPincode?: string | null;
  addressLat?: number | null;
  addressLng?: number | null;
  deliveredAt?: ISODateTimeString | null;
  cancelledAt?: ISODateTimeString | null;
  cancellationReason?: string | null;
  createdAt?: ISODateTimeString;
  updatedAt?: ISODateTimeString;
}

export interface PlaceOrderPayload {
  deliveryDate?: ISODateString;
  deliverySlot?: DeliverySlot;
  paymentMethod?: PaymentMethod;
  billingMode?: BillingMode;
  address?: AddressInput;
}

export interface OrderDetailResponse {
  order: Order;
  items: OrderItem[];
  attempts: OrderDeliveryAttempt[];
}

export interface PlaceOrderResponse {
  order: Order;
  items: OrderItem[];
}
