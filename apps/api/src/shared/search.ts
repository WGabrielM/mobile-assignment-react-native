/**
 * Prisma's `contains` becomes `LIKE '%term%'` without escaping the term, so `%` and `_`
 * typed by the user would act as wildcards ("100%" would match everything).
 * Escaping them (and the escape char itself) makes the search literal.
 */
export const escapeLikePattern = (term: string): string =>
  term.replace(/[\\%_]/g, (char) => `\\${char}`);
