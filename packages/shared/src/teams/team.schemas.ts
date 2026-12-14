import { z } from 'zod';

import { paginationQuerySchema } from '../common/pagination.js';
import {
  idSchema,
  isoDateTimeSchema,
  nullableTextSchema,
  queryParam,
  searchQuerySchema,
} from '../common/primitives.js';

export const TEAM_NAME_MIN_LENGTH = 2;
export const TEAM_NAME_MAX_LENGTH = 50;
export const TEAM_DESCRIPTION_MAX_LENGTH = 280;

/** `#RRGGBB`, normalized to upper case so equal colors compare equal. */
export const colorHexSchema = z
  .string('Cor é obrigatória.')
  .trim()
  .regex(/^#[0-9a-fA-F]{6}$/, 'Cor deve estar no formato #RRGGBB.')
  .transform((value) => value.toUpperCase());

export const teamNameSchema = z
  .string('Nome é obrigatório.')
  .trim()
  .min(TEAM_NAME_MIN_LENGTH, `Nome deve ter ao menos ${TEAM_NAME_MIN_LENGTH} caracteres.`)
  .max(TEAM_NAME_MAX_LENGTH, `Nome deve ter no máximo ${TEAM_NAME_MAX_LENGTH} caracteres.`);

// ---------------------------------------------------------------------------
// Requests
// ---------------------------------------------------------------------------

/** Body of `POST /teams` and `PUT /teams/:id` (PUT replaces the whole resource). */
export const teamInputSchema = z.strictObject({
  name: teamNameSchema,
  colorHex: colorHexSchema,
  description: nullableTextSchema(TEAM_DESCRIPTION_MAX_LENGTH),
});
/** What a client sends. */
export type TeamInput = z.input<typeof teamInputSchema>;
/** What the server works with after validation/normalization. */
export type TeamCommand = z.output<typeof teamInputSchema>;

export const TEAM_SORT_VALUES = ['name', '-name', 'createdAt', '-createdAt'] as const;
export const teamSortSchema = z.enum(TEAM_SORT_VALUES, 'Ordenação inválida.');
export type TeamSort = z.infer<typeof teamSortSchema>;
export const TEAM_DEFAULT_SORT: TeamSort = 'name';

/** Query string of `GET /teams`. */
export const listTeamsQuerySchema = paginationQuerySchema.extend({
  search: searchQuerySchema,
  sort: queryParam(teamSortSchema.default(TEAM_DEFAULT_SORT)),
});
export type ListTeamsQuery = z.output<typeof listTeamsQuerySchema>;
/** Parameters a client may pass to list teams (all optional; server applies defaults). */
export type ListTeamsParams = Partial<ListTeamsQuery>;

// ---------------------------------------------------------------------------
// Responses
// ---------------------------------------------------------------------------

/** Compact representation embedded in tasks (enough to render the color chip). */
export const teamSummarySchema = z.object({
  id: idSchema,
  name: z.string(),
  colorHex: z.string(),
});
export type TeamSummary = z.infer<typeof teamSummarySchema>;

export const teamSchema = teamSummarySchema.extend({
  description: z.string().nullable(),
  /** Number of tasks linked to the team. */
  taskCount: z.number().int().nonnegative(),
  createdAt: isoDateTimeSchema,
  updatedAt: isoDateTimeSchema,
});
export type Team = z.infer<typeof teamSchema>;
