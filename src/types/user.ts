import type { ISODateTimeString, TimeSlotPreference, UUID } from './common';

export type UserRole = 'customer' | 'admin' | 'delivery' | 'delivery_partner' | 'agent' | 'supplier';
export type AddressType = 'home' | 'work' | 'other';

export interface UserAddress {
  id: UUID;
  street?: string | null;
  city?: string | null;
  state?: string | null;
  pincode?: string | null;
  lat?: number | null;
  lng?: number | null;
  type?: AddressType;
  isDefault?: boolean;
}

export interface AddressInput {
  street?: string;
  city?: string;
  state?: string;
  pincode?: string;
  lat?: number;
  lng?: number;
}

export interface User {
  id: UUID;
  tenantId: UUID;
  name: string;
  email: string | null;
  phone: string;
  role: UserRole;
  profilePicUrl?: string | null;
  isEmailVerified?: boolean;
  isActive: boolean;
  accountBalance: string | number;
  assignedAreaId?: UUID | null;
  deliverySequence?: number | null;
  preferredTimeSlot?: TimeSlotPreference | null;
  defaultDeliveryNotes?: string | null;
  whatsappOptIn?: boolean;
  createdAt?: ISODateTimeString;
  updatedAt?: ISODateTimeString;
  deletedAt?: ISODateTimeString | null;
}

export interface TenantSummary {
  id: UUID;
  name: string;
  slug: string;
  brandPhone?: string | null;
  upiId?: string | null;
  upiName?: string | null;
}

export interface AuthLoginPayload {
  emailOrPhone: string;
  password: string;
  tenantSlug: string;
}

export interface AuthRegisterPayload {
  name: string;
  phone: string;
  email?: string;
  password: string;
  tenantSlug?: string;
}

export interface AuthLoginResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface AuthRegisterResponse extends AuthLoginResponse {
  tenant: TenantSummary;
}

export interface UpdateProfilePayload {
  name?: string;
  phone?: string;
  preferredTimeSlot?: TimeSlotPreference;
  defaultDeliveryNotes?: string;
}
