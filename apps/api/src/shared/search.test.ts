import { describe, expect, it } from 'vitest';

import { escapeLikePattern } from './search.js';

describe('escapeLikePattern', () => {
  it.each([
    ['100%', '100\\%'],
    ['snake_case', 'snake\\_case'],
    ['C:\\temp', 'C:\\\\temp'],
    ['texto comum', 'texto comum'],
  ])('escapes %s', (input, expected) => {
    expect(escapeLikePattern(input)).toBe(expected);
  });
});
