export const API_PORT = 3333;

const LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1']);
/** How the Android emulator reaches the host machine's loopback interface. */
const ANDROID_EMULATOR_HOST = '10.0.2.2';

export interface ApiUrlSources {
  /** `EXPO_PUBLIC_API_URL`, when explicitly configured. */
  envUrl?: string | undefined;
  /** Host of the Expo dev server as seen by the device, e.g. `192.168.0.10:8081`. */
  hostUri?: string | null | undefined;
  platform: 'android' | 'ios' | 'web' | (string & {});
}

/**
 * Resolves the API base URL with zero configuration in development:
 * 1. an explicit `EXPO_PUBLIC_API_URL` always wins (staging, production, tunnels);
 * 2. otherwise the API is assumed to run on the same machine as the Expo dev server,
 *    so a physical phone on the same Wi-Fi reaches it through the LAN IP;
 * 3. loopback addresses are translated for the Android emulator.
 */
export const resolveApiUrl = ({ envUrl, hostUri, platform }: ApiUrlSources): string => {
  const explicit = envUrl?.trim();
  if (explicit) return explicit.replace(/\/+$/, '');

  const devServerHost = hostUri?.split(':')[0];
  let host = devServerHost === undefined || devServerHost === '' ? 'localhost' : devServerHost;
  if (platform === 'android' && LOOPBACK_HOSTS.has(host)) host = ANDROID_EMULATOR_HOST;

  return `http://${host}:${API_PORT}`;
};
