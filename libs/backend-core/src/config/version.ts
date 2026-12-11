/**
 * The release this process belongs to. A backend image sets `APP_VERSION` from the
 * release tag (its Dockerfile's last layer); `npm run dev` has the package's own
 * version, which says nothing about a release. Read on every call, so a test can
 * change the environment.
 */
export function appVersion(env: NodeJS.ProcessEnv = process.env): string {
  return env.APP_VERSION || env.npm_package_version || 'unknown';
}
