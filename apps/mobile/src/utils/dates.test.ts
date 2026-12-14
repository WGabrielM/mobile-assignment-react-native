import {
  daysBetween,
  formatDateTime,
  formatDueDate,
  formatIsoDate,
  isOverdue,
  parseIsoDate,
  todayIsoDate,
} from './dates';

describe('dates', () => {
  it('formats today in the local calendar', () => {
    expect(todayIsoDate(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });

  it('counts whole days, across months and years', () => {
    expect(daysBetween('2026-06-15', '2026-06-15')).toBe(0);
    expect(daysBetween('2026-12-31', '2027-01-01')).toBe(1);
    expect(daysBetween('2026-03-01', '2026-02-28')).toBe(-1);
  });

  it('formats calendar dates in pt-BR', () => {
    expect(formatIsoDate('2026-06-15')).toBe('15 jun 2026');
    expect(formatIsoDate('2026-01-01')).toBe('1 jan 2026');
  });

  it('labels due dates relative to today', () => {
    const today = '2026-06-15';
    expect(formatDueDate('2026-06-15', today)).toBe('Hoje');
    expect(formatDueDate('2026-06-16', today)).toBe('Amanhã');
    expect(formatDueDate('2026-06-14', today)).toBe('Ontem');
    expect(formatDueDate('2026-07-01', today)).toBe('1 jul 2026');
  });

  it('flags only past due dates as overdue', () => {
    const today = '2026-06-15';
    expect(isOverdue('2026-06-14', today)).toBe(true);
    expect(isOverdue('2026-06-15', today)).toBe(false);
    expect(isOverdue(null, today)).toBe(false);
  });
});

describe('date conversions', () => {
  it('parses calendar dates at local midnight', () => {
    const date = parseIsoDate('2026-02-28');
    expect([date.getFullYear(), date.getMonth(), date.getDate(), date.getHours()]).toEqual([
      2026, 1, 28, 0,
    ]);
    expect(todayIsoDate(parseIsoDate('2026-12-31'))).toBe('2026-12-31');
  });

  it('formats timestamps in the local time zone', () => {
    const local = new Date(2026, 5, 15, 9, 5);
    expect(formatDateTime(local.toISOString())).toBe('15 jun 2026, 09:05');
  });
});
