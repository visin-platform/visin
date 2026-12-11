import { vi } from 'vitest';
import { appVersion } from '../../config/version';

describe('appVersion', () => {
  it('is the release the image was built from', () => {
    expect(appVersion({ APP_VERSION: '3.0.0', npm_package_version: '1.2.3' })).toBe('3.0.0');
  });

  it("falls back to the package's version when run through npm", () => {
    expect(appVersion({ APP_VERSION: '', npm_package_version: '1.2.3' })).toBe('1.2.3');
  });

  it('is unknown when neither is set', () => {
    expect(appVersion({})).toBe('unknown');
  });

  it('reads the process environment by default', () => {
    vi.stubEnv('APP_VERSION', '9.9.9');
    try {
      expect(appVersion()).toBe('9.9.9');
    } finally {
      vi.unstubAllEnvs();
    }
  });
});
