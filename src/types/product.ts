import type { ISODateTimeString, UUID } from './common';

export type ProductCategory = 'milk' | 'ghee' | 'paneer' | 'curd' | 'butter' | 'cheese' | 'other';
export type MeasurementUnit = 'L' | 'ml' | 'kg' | 'g' | 'unit';

export interface ProductVariant {
  id: UUID;
  productId: UUID;
  label: string;
  sizeValue?: string | number | null;
  sizeUnit?: MeasurementUnit | string | null;
  price: string | number;
  discountedPrice?: string | number | null;
  stock?: number | null;
  isDefault?: boolean;
  isAvailable?: boolean;
}

export interface Product {
  id: UUID;
  tenantId: UUID;
  name: string;
  description?: string | null;
  category: ProductCategory;
  imageUrl?: string | null;
  basePrice: string | number;
  unit?: MeasurementUnit | string | null;
  fatContent?: string | number | null;
  isAvailable: boolean;
  sortOrder?: number;
  variants: ProductVariant[];
  createdAt?: ISODateTimeString;
  updatedAt?: ISODateTimeString;
}

export interface ProductListParams {
  slug?: string;
  category?: ProductCategory;
  search?: string;
  availability?: 'available' | 'unavailable';
  page?: number;
  limit?: number;
}
