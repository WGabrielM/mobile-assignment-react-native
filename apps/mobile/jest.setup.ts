import { configureValidationLocale } from '@team-tasks/shared';

// Native modules without a JS implementation in the test environment.
jest.mock(
  'react-native-safe-area-context',
  () =>
    jest.requireActual<{ default: unknown }>('react-native-safe-area-context/jest/mock').default,
);
jest.mock('expo-haptics');

// Same validation messages as the app (see `src/app/_layout.tsx`).
configureValidationLocale();
