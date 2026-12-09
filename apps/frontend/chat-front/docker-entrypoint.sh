#!/bin/sh
# Identical in every front: change it in scripts/front-runtime/ and copy it over (`npm run front-runtime`).
# Writes config.json from the environment, one entry for each name in config.keys, and the health check nginx
# answers with. A front's own steps go in entrypoint.extras.sh.
set -eu

HTML=/usr/share/nginx/html
VISIN=/etc/nginx/visin

# A value as it goes between the quotes of a JSON string.
json_string() {
  printf '%s' "$1" | sed 's/\\/\\\\/g; s/"/\\"/g'
}

{
  printf '{'
  separator=''
  while IFS= read -r key || [ -n "$key" ]; do
    case "$key" in '' | '#'*) continue ;; esac
    printf '%s\n  "%s": "%s"' "$separator" "$key" "$(json_string "$(printenv "$key" || true)")"
    separator=','
  done < "$VISIN/config.keys"
  printf '\n}\n'
} > "$HTML/config.json"

cat > "$VISIN/health.conf" << HEALTH
location = /health {
  default_type application/json;
  return 200 '{"status":"ok","service":"$FRONT_NAME","type":"frontend","timestamp":"\$time_iso8601","version":"$APP_VERSION"}';
}
HEALTH

if [ -f /etc/nginx/visin/entrypoint.extras.sh ]; then
  . /etc/nginx/visin/entrypoint.extras.sh
fi

exec "$@"
