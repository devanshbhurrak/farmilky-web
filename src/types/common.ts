import type { PaginatedMeta } from '@/lib/utils';

export type UUID = string;
export type ISODateString = string; // YYYY-MM-DD (IST)
export type ISODateTimeString = string;

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
}

export interface ApiPaginatedResponse<T> {
  success: true;
  data: T[];
  meta: PaginatedMeta;
}

export interface ZodIssueShape {
  code?: string;
  path: Array<string | number>;
  message: string;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  code?: string;
  errors?: ZodIssueShape[];
}

export type DeliverySlot = 'morning' | 'evening';
export type TimeSlotPreference = 'morning' | 'evening' | 'anytime';
export type PaymentMethod = 'COD' | 'online';
export type BillingMode = 'pay_at_delivery' | 'subscription_ledger';
