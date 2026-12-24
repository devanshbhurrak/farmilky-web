import type { DeliverySlot, ISODateString, ISODateTimeString, UUID } from './common';

export type SubscriptionStatus = 'active' | 'paused' | 'cancelled';
export type DeliverySchedule = 'daily' | 'alternate' | 'weekly' | 'custom';
export type WeekDay = 'Sunday' | 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';
export type DeliveryOutcome = 'pending' | 'delivered' | 'skipped' | 'partial' | 'extra' | 'failed' | 'missed';

export interface SubscriptionSlot {
  id?: UUID;
  deliverySlot: DeliverySlot;
  quantityPerDelivery: string | number;
}

export interface SubscriptionDelivery {
  id: UUID;
  subscriptionId: UUID;
  deliveryDate: ISODateString;
  deliverySlot?: DeliverySlot | null;
  quantityDelivered?: string | number | null;
  status: DeliveryOutcome;
  amount?: string | number | null;
  notes?: string | null;
  reason?: string | null;
}

export interface SubscriptionChange {
  id: UUID;
  changeType: string;
  notes?: string | null;
  createdAt?: ISODateTimeString;
}

export interface Subscription {
  id: UUID;
  tenantId: UUID;
  userId: UUID;
  productId: UUID;
  variantId?: UUID | null;
  productName?: string | null;
  variantLabel?: string | null;
  status: SubscriptionStatus;
  quantityPerDelivery: string | number;
  pricePerDelivery?: string | number | null;
  totalPricePerDelivery?: string | number | null;
  deliverySlot?: DeliverySlot | null;
  deliverySchedule: DeliverySchedule;
  customDays?: WeekDay[];
  startDate?: ISODateString | null;
  nextDeliveryDate?: ISODateString | null;
  skippedDates?: ISODateString[];
  vacationFrom?: ISODateString | null;
  vacationUntil?: ISODateString | null;
  pendingAmount?: number;
  slots?: SubscriptionSlot[];
  createdAt?: ISODateTimeString;
  updatedAt?: ISODateTimeString;
}

export interface SubscriptionDetail extends Subscription {
  customerName?: string | null;
  customerPhone?: string | null;
  customerEmail?: string | null;
  slots: SubscriptionSlot[];
  deliveries: SubscriptionDelivery[];
  changes: SubscriptionChange[];
  pendingAmount: number;
}

export interface CreateSubscriptionPayload {
  productId: UUID;
  variantId?: UUID;
  quantityPerDelivery: number;
  deliverySlot?: DeliverySlot;
  deliverySlots?: Array<{ slot: DeliverySlot; quantityPerDelivery?: number }>;
  deliverySchedule: DeliverySchedule;
  customDays?: WeekDay[];
  startDate?: ISODateString;
  areaId?: UUID;
}

export interface UpdateSubscriptionPayload {
  quantityPerDelivery?: number;
  deliverySchedule?: DeliverySchedule;
  customDays?: WeekDay[];
}

export interface VacationPayload {
  vacationFrom: ISODateString;
  vacationUntil: ISODateString;
}

export interface PauseSubscriptionPayload {
  reason?: string;
}

export interface SkipDatePayload {
  date: ISODateString;
}
