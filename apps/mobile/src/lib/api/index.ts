import Constants from 'expo-constants';
import { Platform } from 'react-native';

import { resolveApiUrl } from '@/config/api-url';

import { createApiClient } from './api-client';
import { createTasksApi, createTeamsApi } from './endpoints';

export const API_URL = resolveApiUrl({
  // Must be referenced literally: Expo inlines EXPO_PUBLIC_* variables at build time.
  envUrl: process.env.EXPO_PUBLIC_API_URL,
  hostUri: Constants.expoConfig?.hostUri,
  platform: Platform.OS,
});

const client = createApiClient({ baseUrl: API_URL });

/** Application-wide API facade. */
export const api = {
  teams: createTeamsApi(client),
  tasks: createTasksApi(client),
};

export { ApiError, getErrorMessage, isApiError } from './api-error';
