import { z } from 'zod';

import { queryParam } from './primitives.js';

export const PAGINATION_DEFAULT_LIMIT = 20;
export const PAGINATION_MAX_LIMIT = 100;

/** Offset-based pagination (`?limit=&offset=`), as suggested by the assignment contract. */
export const paginationQuerySchema = z.object({
  limit: queryParam(
    z.coerce
      .number('Limite deve ser numérico.')
      .int('Limite deve ser inteiro.')
      .min(1, 'Limite deve ser no mínimo 1.')
      .max(PAGINATION_MAX_LIMIT, `Limite deve ser no máximo ${PAGINATION_MAX_LIMIT}.`)
      .default(PAGINATION_DEFAULT_LIMIT),
  ),
  offset: queryParam(
    z.coerce
      .number('Offset deve ser numérico.')
      .int('Offset deve ser inteiro.')
      .min(0, 'Offset não pode ser negativo.')
      .default(0),
  ),
});
export type PaginationQuery = z.infer<typeof paginationQuerySchema>;

export const paginationMetaSchema = z.object({
  total: z.number().int().nonnegative(),
  limit: z.number().int().positive(),
  offset: z.number().int().nonnegative(),
  hasMore: z.boolean(),
});
export type PaginationMeta = z.infer<typeof paginationMetaSchema>;

export const buildPaginationMeta = ({
  total,
  limit,
  offset,
}: PaginationQuery & { total: number }): PaginationMeta => ({
  total,
  limit,
  offset,
  hasMore: offset + limit < total,
});

/** Offset of the next page, or `undefined` when there is none (fits React Query's `getNextPageParam`). */
export const getNextOffset = (meta: PaginationMeta): number | undefined =>
  meta.hasMore ? meta.offset + meta.limit : undefined;
