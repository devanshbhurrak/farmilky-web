import type { ISODateTimeString, UUID } from './common';

export interface CartRecord {
  id: UUID;
  tenantId: UUID;
  userId: UUID;
  createdAt?: ISODateTimeString;
  updatedAt?: ISODateTimeString;
}

export interface CartItemView {
  id: UUID;
  productId: UUID;
  variantId?: UUID | null;
  quantity: number;
  productName: string;
  productImage?: string | null;
  variantLabel?: string | null;
  unitPrice: number;
  originalPrice?: number | null;
  stock?: number | null;
  lineTotal: number;
}

export interface CartView {
  cart: CartRecord;
  items: CartItemView[];
  cartTotal: number;
}

export interface AddCartItemPayload {
  productId: UUID;
  variantId?: UUID;
  quantity: number;
}

export interface UpdateCartItemPayload {
  productId: UUID;
  variantId?: UUID;
  quantity: number;
}
