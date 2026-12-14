import { describe, expect, it } from 'vitest';

import { fromIsoDate, toIsoDate } from './dates.js';

describe('calendar dates', () => {
  it('maps YYYY-MM-DD to UTC midnight', () => {
    expect(fromIsoDate('2026-12-31').toISOString()).toBe('2026-12-31T00:00:00.000Z');
  });

  it('round-trips without shifting the day', () => {
    for (const value of ['2026-01-01', '2028-02-29', '2026-12-31']) {
      expect(toIsoDate(fromIsoDate(value))).toBe(value);
    }
  });
});
