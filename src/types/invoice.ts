import type { ISODateString, ISODateTimeString, UUID } from './common';

export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'partially_paid' | 'overdue' | 'cancelled' | 'void';

export interface BillingPeriod {
  month: number;
  year: number;
}

export interface Invoice {
  id: UUID;
  tenantId: UUID;
  userId: UUID;
  invoiceNumber: string;
  status: InvoiceStatus;
  billingPeriod?: BillingPeriod;
  totalAmount?: string | number;
  netAmountDue: string | number;
  amountPaid?: string | number;
  dueDate?: ISODateString | null;
  paidAt?: ISODateTimeString | null;
  createdAt?: ISODateTimeString;
}

export interface InvoiceLineItem {
  id?: UUID;
  category?: string;
  description: string;
  date?: ISODateString | null;
  quantity?: string | number | null;
  unitPrice?: string | number | null;
  amount: string | number;
}

export interface InvoiceProductSummary {
  productName: string;
  variantLabel?: string | null;
  totalQuantity: string | number;
  unit?: string | null;
  totalAmount: string | number;
}

export interface InvoiceBrandConfig {
  phone?: string | null;
  upiId?: string | null;
  upiName?: string | null;
}

export interface InvoiceDetailResponse {
  invoice: Invoice;
  lineItems: InvoiceLineItem[];
  productSummary: InvoiceProductSummary[];
  brandConfig: InvoiceBrandConfig;
}

export interface InvoiceListParams {
  month?: number;
  year?: number;
  page?: number;
  limit?: number;
}
