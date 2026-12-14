/**
 * Calendar dates (`YYYY-MM-DD`) are stored in DATE columns, which Prisma maps to
 * `Date` objects at UTC midnight. Converting through UTC keeps them time-zone safe.
 */

export const toIsoDate = (date: Date): string => date.toISOString().slice(0, 10);

export const fromIsoDate = (value: string): Date => new Date(`${value}T00:00:00.000Z`);
