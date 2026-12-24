import type { ISODateTimeString, UUID } from './common';

export interface ContactPayload {
  name: string;
  email: string;
  message: string;
  tenantSlug?: string;
}

export interface ContactMessage {
  id: UUID;
  name: string;
  email: string;
  message: string;
  status: 'unread' | 'read' | 'replied';
  createdAt?: ISODateTimeString;
}
