# shellcheck shell=sh
# The APIs own the live sitemaps; omit links for services that are not configured.
{
  printf 'User-agent: *\nAllow: /\n'
  [ -z "${VISION_PUBLIC_URL:-}" ] || printf 'Sitemap: %s/api/public/sitemap.xml\n' "${VISION_PUBLIC_URL%/}"
  [ -z "${DATASET_PUBLIC_URL:-}" ] || printf 'Sitemap: %s/api/datasets/sitemap.xml\n' "${DATASET_PUBLIC_URL%/}"
  [ -z "${AUTH_PUBLIC_URL:-}" ] || printf 'Sitemap: %s/auth/sitemap.xml\n' "${AUTH_PUBLIC_URL%/}"
  [ -z "${GROUP_PUBLIC_URL:-}" ] || printf 'Sitemap: %s/api/public/sitemap.xml\n' "${GROUP_PUBLIC_URL%/}"
} > "$HTML/robots.txt"
