#!/usr/bin/env bash
# Loads the invented test campaign (test/seed/test-campaign.json, MP-2701-901, Demo data) into the TEST copy only
# (spec part 13, guide F6):
#   sudo -u kolreport /srv/kolreport/test/scripts/vps/load-test-campaign.sh
# It refuses to run with any settings file but the test copy's, and the command itself refuses unless APP_ENV is
# test (L1). Run it again after any change to the seed file; the second run leaves the same rows.
set -euo pipefail
root="${KOLREPORT_ROOT:-/srv/kolreport}"
env_file="${KOLREPORT_ETC:-/etc/kolreport}/test.env"
node="${NODE_BIN:-/usr/bin/node}"
[ "${1:-test}" = test ] || { echo "Refused: the test campaign loads into the test copy only." >&2; exit 2; }
[ -r "$env_file" ] || { echo "No test settings file at $env_file (guide F1)." >&2; exit 1; }
[ "$(sed -n 's/^APP_ENV=//p' "$env_file" | tail -n 1)" = test ] || { echo "Refused: $env_file does not say APP_ENV=test. Nothing was changed." >&2; exit 1; }
cd "$root/test"
exec "$node" --env-file="$env_file" --import tsx scripts/load-test-campaign.ts
