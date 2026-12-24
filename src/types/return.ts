import type { ISODateTimeString, UUID } from './common';

export type ReturnStatus = 'requested' | 'approved' | 'rejected' | 'completed';

export interface ReturnItemInput {
  orderItemId: UUID;
  quantity: number;
}

export interface ReturnItem {
  id?: UUID;
  orderItemId: UUID;
  quantity: string | number;
  productName?: string | null;
}

export interface OrderReturn {
  id: UUID;
  tenantId: UUID;
  orderId: UUID;
  userId: UUID;
  reason: string;
  status: ReturnStatus;
  refundAmount?: string | number | null;
  adminNotes?: string | null;
  items?: ReturnItem[];
  createdAt?: ISODateTimeString;
  updatedAt?: ISODateTimeString;
}

export interface CreateReturnPayload {
  orderId: UUID;
  reason: string;
  items: ReturnItemInput[];
}
