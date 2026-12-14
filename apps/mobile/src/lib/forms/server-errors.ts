import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { z } from 'zod';

import { isApiError } from '@/lib/api/api-error';

const conflictDetailsSchema = z.object({ field: z.string() });

/**
 * Shows server-side validation (400) and uniqueness (409) errors next to the matching
 * form fields. Returns `false` when nothing could be attached, so the caller can fall
 * back to a generic alert.
 */
export const applyServerErrors = <TValues extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<TValues>,
  fields: readonly Path<TValues>[],
): boolean => {
  if (!isApiError(error)) return false;

  const isField = (name: string | undefined): name is Path<TValues> =>
    name !== undefined && (fields as readonly string[]).includes(name);

  let applied = false;
  const attach = (field: string | undefined, message: string) => {
    if (!isField(field)) return;
    setError(field, { type: 'server', message }, { shouldFocus: !applied });
    applied = true;
  };

  if (error.code === 'VALIDATION_ERROR') {
    // Issue paths look like `title` or `teamIds.2`: the first segment is the form field.
    for (const issue of error.validationIssues) attach(issue.path.split('.')[0], issue.message);
  } else if (error.code === 'CONFLICT') {
    const details = conflictDetailsSchema.safeParse(error.details);
    if (details.success) attach(details.data.field, error.message);
  }

  return applied;
};
