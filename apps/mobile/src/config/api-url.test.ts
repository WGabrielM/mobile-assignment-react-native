import { resolveApiUrl } from './api-url';

describe('resolveApiUrl', () => {
  it('prefers an explicit EXPO_PUBLIC_API_URL, without trailing slashes', () => {
    expect(
      resolveApiUrl({
        envUrl: ' https://api.example.com/ ',
        hostUri: '192.168.0.10:8081',
        platform: 'ios',
      }),
    ).toBe('https://api.example.com');
  });

  it('reuses the dev server host so physical devices reach the API over the LAN', () => {
    expect(resolveApiUrl({ hostUri: '192.168.0.10:8081', platform: 'android' })).toBe(
      'http://192.168.0.10:3333',
    );
  });

  it('ignores a blank env value', () => {
    expect(resolveApiUrl({ envUrl: '  ', hostUri: '10.1.1.5:8081', platform: 'ios' })).toBe(
      'http://10.1.1.5:3333',
    );
  });

  it('falls back to localhost when the dev server host is unknown', () => {
    expect(resolveApiUrl({ hostUri: null, platform: 'ios' })).toBe('http://localhost:3333');
    expect(resolveApiUrl({ hostUri: '', platform: 'web' })).toBe('http://localhost:3333');
  });

  it('maps loopback to the host machine on the Android emulator', () => {
    expect(resolveApiUrl({ hostUri: 'localhost:8081', platform: 'android' })).toBe(
      'http://10.0.2.2:3333',
    );
    expect(resolveApiUrl({ hostUri: '127.0.0.1:8081', platform: 'android' })).toBe(
      'http://10.0.2.2:3333',
    );
    expect(resolveApiUrl({ hostUri: undefined, platform: 'android' })).toBe('http://10.0.2.2:3333');
  });
});
