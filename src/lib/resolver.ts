import { zodResolver } from '@hookform/resolvers/zod';
import type { FieldValues, Resolver } from 'react-hook-form';
import type { ZodType } from 'zod';

/**
 * Typed wrapper around zodResolver for Zod v4 compatibility with React Hook Form.
 * Avoids type mismatches when schemas use z.coerce or default transforms.
 */
export function typedZodResolver<T extends FieldValues>(schema: ZodType<T, any, any>): Resolver<T> {
  return zodResolver(schema) as unknown as Resolver<T>;
}
