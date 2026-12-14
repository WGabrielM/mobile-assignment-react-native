/**
 * Due dates are calendar days (`YYYY-MM-DD`) without time zone. They are compared as
 * strings/day counts in the user's local calendar, never converted through `Date` UTC
 * parsing (which would shift the day for users west of Greenwich).
 */

const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

const pad = (value: number): string => String(value).padStart(2, '0');

/** Today's date in the device's local calendar, as `YYYY-MM-DD`. */
export const todayIsoDate = (now: Date = new Date()): string =>
  `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

const toDayNumber = (isoDate: string): number => {
  const [year = 0, month = 1, day = 1] = isoDate.split('-').map(Number);
  return Date.UTC(year, month - 1, day) / 86_400_000;
};

/** Whole days from `from` to `to` (negative when `to` is in the past). */
export const daysBetween = (from: string, to: string): number =>
  toDayNumber(to) - toDayNumber(from);

/** `2026-06-15` → `15 jun 2026`. */
export const formatIsoDate = (isoDate: string): string => {
  const [year, month = 1, day] = isoDate.split('-').map(Number);
  return `${String(day)} ${MONTHS[month - 1] ?? ''} ${String(year)}`;
};

/** Human label relative to today: "Hoje", "Amanhã", "Ontem" or the formatted date. */
export const formatDueDate = (dueDate: string, today: string = todayIsoDate()): string => {
  switch (daysBetween(today, dueDate)) {
    case 0:
      return 'Hoje';
    case 1:
      return 'Amanhã';
    case -1:
      return 'Ontem';
    default:
      return formatIsoDate(dueDate);
  }
};

export const isOverdue = (dueDate: string | null, today: string = todayIsoDate()): boolean =>
  dueDate !== null && daysBetween(today, dueDate) < 0;

/** `YYYY-MM-DD` → local midnight `Date` (for native date pickers). */
export const parseIsoDate = (isoDate: string): Date => {
  const [year = 1970, month = 1, day = 1] = isoDate.split('-').map(Number);
  return new Date(year, month - 1, day);
};

/** ISO timestamp → `15 jun 2026, 14:05` in the device's time zone. */
export const formatDateTime = (isoDateTime: string): string => {
  const date = new Date(isoDateTime);
  return `${formatIsoDate(todayIsoDate(date))}, ${pad(date.getHours())}:${pad(date.getMinutes())}`;
};
