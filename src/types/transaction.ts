import type { ISODateString, ISODateTimeString, UUID } from './common';

export type TransactionType =
  | 'delivery'
  | 'order'
  | 'payment'
  | 'credit_adjustment'
  | 'debit_adjustment'
  | 'return_refund'
  | 'opening_balance'
  | 'milk_collection'
  | 'supplier_payment'
  | 'supplier_adjustment'
  | 'expense'
  | 'wholesale_sale';

export type EntryType = 'debit' | 'credit';
export type TransactionStatus = 'active' | 'voided' | 'deleted';

export interface Transaction {
  id: UUID;
  tenantId: UUID;
  txnNumber?: string | null;
  txnType: TransactionType;
  entryType: EntryType;
  amount: string | number;
  runningBalance?: string | number | null;
  description?: string | null;
  paymentMethod?: string | null;
  date?: ISODateString | null;
  status: TransactionStatus;
  createdAt?: ISODateTimeString;
}

export interface PassbookParams {
  page?: number;
  limit?: number;
  month?: number;
  year?: number;
}
