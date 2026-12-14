import { palette } from '@/theme/palette';

import { contrastRatio, readableTextColor, relativeLuminance } from './color';

describe('color utilities', () => {
  it('computes WCAG relative luminance', () => {
    expect(relativeLuminance('#000000')).toBe(0);
    expect(relativeLuminance('#FFFFFF')).toBeCloseTo(1);
  });

  it('accepts shorthand hex colors (the palette uses `#fff`)', () => {
    expect(relativeLuminance('#fff')).toBeCloseTo(1);
    expect(relativeLuminance('#f80')).toBeCloseTo(relativeLuminance('#FF8800'));
  });

  it('computes the contrast ratio regardless of argument order', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21);
    expect(contrastRatio('#FFFFFF', '#000000')).toBeCloseTo(21);
    expect(contrastRatio('#6366F1', '#6366F1')).toBe(1);
  });

  it('picks the text color with the best contrast for the team color', () => {
    expect(readableTextColor('#F59E0B')).toBe(palette.neutral[900]);
    expect(readableTextColor('#FDE68A')).toBe(palette.neutral[900]);
    expect(readableTextColor('#4338CA')).toBe(palette.white);
    expect(readableTextColor('#111827')).toBe(palette.white);
  });
});
