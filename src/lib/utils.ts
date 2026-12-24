import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function titleCase(value: string): string {
  return value
    .replace(/[_-]+/g, ' ')
    .trim()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export interface PaginatedMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaginatedResult<T> {
  items: T[];
  meta: PaginatedMeta;
}

export function unwrapData<T>(payload: unknown): T {
  if (payload && typeof payload === 'object' && 'data' in payload) {
    return (payload as { data: T }).data;
  }
  return payload as T;
}

export function normalizePaginated<T>(payload: unknown, fallbackLimit = 20): PaginatedResult<T> {
  const emptyMeta: PaginatedMeta = { total: 0, page: 1, limit: fallbackLimit, totalPages: 1 };
  if (!payload || typeof payload !== 'object') {
    return { items: [], meta: emptyMeta };
  }
  const obj = payload as { data?: unknown; meta?: Partial<PaginatedMeta> };
  const items = Array.isArray(obj.data) ? (obj.data as T[]) : [];
  const total = typeof obj.meta?.total === 'number' ? obj.meta.total : items.length;
  const limit = typeof obj.meta?.limit === 'number' && obj.meta.limit > 0 ? obj.meta.limit : fallbackLimit;
  const page = typeof obj.meta?.page === 'number' && obj.meta.page > 0 ? obj.meta.page : 1;
  const totalPages =
    typeof obj.meta?.totalPages === 'number' && obj.meta.totalPages > 0
      ? obj.meta.totalPages
      : Math.max(1, Math.ceil(total / limit));
  return { items, meta: { total, page, limit, totalPages } };
}
