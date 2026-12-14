import { z } from 'zod';

import { paginationMetaSchema, type PaginationMeta } from './pagination.js';

/**
 * Response envelopes:
 * - success: `{ data }` or `{ data, meta }` for paginated lists;
 * - failure: `{ error: { code, message, details? } }`.
 */

export const dataEnvelope = <TSchema extends z.ZodType>(schema: TSchema) =>
  z.object({ data: schema });

export const paginatedEnvelope = <TSchema extends z.ZodType>(itemSchema: TSchema) =>
  z.object({ data: z.array(itemSchema), meta: paginationMetaSchema });

export interface DataResponse<TData> {
  data: TData;
}

export interface PaginatedResponse<TItem> {
  data: TItem[];
  meta: PaginationMeta;
}

export const ERROR_CODES = [
  'BAD_REQUEST',
  'VALIDATION_ERROR',
  'NOT_FOUND',
  'CONFLICT',
  'INTERNAL_ERROR',
] as const;
export const errorCodeSchema = z.enum(ERROR_CODES);
export type ErrorCode = z.infer<typeof errorCodeSchema>;

/** Shape of `error.details` when `code` is `VALIDATION_ERROR`. */
export const validationIssueSchema = z.object({
  /** Dot-separated path of the invalid field, e.g. `teamIds.0`. Empty for root-level issues. */
  path: z.string(),
  message: z.string(),
});
export type ValidationIssue = z.infer<typeof validationIssueSchema>;
export const validationIssuesSchema = z.array(validationIssueSchema);

export const apiErrorSchema = z.object({
  error: z.object({
    code: errorCodeSchema,
    message: z.string(),
    details: z.unknown().optional(),
  }),
});
export type ApiErrorBody = z.infer<typeof apiErrorSchema>;
