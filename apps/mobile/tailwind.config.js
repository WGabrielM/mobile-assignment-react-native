// Tailwind loads this file through jiti, so it can import the TypeScript design tokens.
const { palette } = require('./src/theme/palette');

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    // Only the design tokens are available, which keeps the UI consistent.
    colors: palette,
  },
  plugins: [],
};
