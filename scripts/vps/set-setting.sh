#!/usr/bin/env bash
# Changes one setting of one copy (spec part 2, step 4b-4, guide F7), as the site's own user:
#   sudo -u kolreport /srv/kolreport/test/scripts/vps/set-setting.sh test split_on true
#   sudo -u kolreport /srv/kolreport/live/scripts/vps/set-setting.sh live split_on true
# It reads the copy's own settings file and refuses if that file's APP_ENV is not the copy's (test: test; live:
# production). The command accepts only the six settings of spec part 2 and writes one audit_log line, with the person
# who ran it (sudo's SUDO_USER). It prints the old and the new value.
set -euo pipefail
copy="${1:-}"; key="${2:-}"; value="${3:-}"
case "$copy" in live) want=production ;; test) want=test ;; *) echo "Say which copy: live or test." >&2; exit 2 ;; esac
[ -n "$key" ] && [ -n "$value" ] || { echo "Say the setting and its value, for example: $copy split_on true." >&2; exit 2; }
root="${KOLREPORT_ROOT:-/srv/kolreport}"
env_file="${KOLREPORT_ETC:-/etc/kolreport}/$copy.env"
node="${NODE_BIN:-/usr/bin/node}"
[ -r "$env_file" ] || { echo "No $copy settings file at $env_file (guide F1)." >&2; exit 1; }
[ "$(sed -n 's/^APP_ENV=//p' "$env_file" | tail -n 1)" = "$want" ] || { echo "Refused: $env_file does not say APP_ENV=$want. Nothing was changed." >&2; exit 1; }
cd "$root/$copy"
exec "$node" --env-file="$env_file" --import tsx scripts/set-setting.ts "$key" "$value"
