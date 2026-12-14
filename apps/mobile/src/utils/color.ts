import { palette } from '@/theme/palette';

const DARK_TEXT = palette.neutral[900];
const LIGHT_TEXT = palette.white;

/** `#abc` → `#aabbcc`; full-length colors are returned as-is. */
const expandHex = (hex: string): string =>
  hex.length === 4 ? hex.replace(/[0-9a-f]/gi, (digit) => digit + digit) : hex;

/** WCAG 2.x relative luminance of a `#RGB` or `#RRGGBB` color. */
export const relativeLuminance = (hex: string): number => {
  const fullHex = expandHex(hex);
  const channels = [1, 3, 5].map((start) => {
    const value = Number.parseInt(fullHex.slice(start, start + 2), 16) / 255;
    return value <= 0.039_28 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  const [red = 0, green = 0, blue = 0] = channels;
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

export const contrastRatio = (first: string, second: string): number => {
  const [lighter, darker] = [relativeLuminance(first), relativeLuminance(second)].sort(
    (a, b) => b - a,
  ) as [number, number];
  return (lighter + 0.05) / (darker + 0.05);
};

/**
 * Text color (dark or white) with the highest contrast on top of a team color, so chips
 * stay legible whatever color the user picks.
 */
export const readableTextColor = (backgroundHex: string): string =>
  contrastRatio(backgroundHex, DARK_TEXT) >= contrastRatio(backgroundHex, LIGHT_TEXT)
    ? DARK_TEXT
    : LIGHT_TEXT;
