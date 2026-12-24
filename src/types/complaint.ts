import type { ISODateTimeString, UUID } from './common';

export type ComplaintStatus = 'open' | 'in_progress' | 'resolved' | 'closed';
export type ComplaintCategory = 'order' | 'subscription' | 'delivery' | 'product' | 'other';
export type ComplaintRefType = 'order' | 'subscription' | 'delivery_manifest' | 'product';

export interface Complaint {
  id: UUID;
  tenantId: UUID;
  userId: UUID;
  relatedTo: ComplaintCategory;
  referenceId?: UUID | null;
  referenceType?: ComplaintRefType | null;
  subject: string;
  description: string;
  status: ComplaintStatus;
  adminResponse?: string | null;
  resolvedAt?: ISODateTimeString | null;
  createdAt?: ISODateTimeString;
  updatedAt?: ISODateTimeString;
}

export interface CreateComplaintPayload {
  relatedTo: ComplaintCategory;
  referenceId?: UUID;
  referenceType?: ComplaintRefType;
  subject: string;
  description: string;
}
