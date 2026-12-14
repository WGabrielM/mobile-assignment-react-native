import { describe, expect, it } from 'vitest';

import { buildPaginationMeta, getNextOffset } from './pagination.js';

describe('buildPaginationMeta', () => {
  it('flags that more items exist after the current page', () => {
    expect(buildPaginationMeta({ total: 45, limit: 20, offset: 20 })).toEqual({
      total: 45,
      limit: 20,
      offset: 20,
      hasMore: true,
    });
  });

  it('flags the last page', () => {
    expect(buildPaginationMeta({ total: 40, limit: 20, offset: 20 }).hasMore).toBe(false);
  });

  it('handles empty results', () => {
    expect(buildPaginationMeta({ total: 0, limit: 20, offset: 0 }).hasMore).toBe(false);
  });
});

describe('getNextOffset', () => {
  it('returns the offset of the next page', () => {
    expect(getNextOffset({ total: 45, limit: 20, offset: 20, hasMore: true })).toBe(40);
  });

  it('returns undefined on the last page', () => {
    expect(getNextOffset({ total: 45, limit: 20, offset: 40, hasMore: false })).toBeUndefined();
  });
});
