#!/usr/bin/env bash
# Runs one job of one copy, as the kolreport user: started by the timers in scripts/vps/systemd/.
#   /srv/kolreport/test/scripts/vps/run-job.sh test sheet-reader
# Jobs: sheet-reader (00:05), fetcher (00:15), fetch-check (00:45 and 01:15), paid-copier (every 30 minutes,
# 06:30 to 23:30), merge (also started by each job itself). Times are Jakarta time (decision D10).
set -euo pipefail
copy="${1:-}"; job="${2:-}"
case "$copy" in live | test) ;; *) echo "Say which copy: live or test." >&2; exit 2 ;; esac
[ -n "$job" ] || { echo "Say which job." >&2; exit 2; }
root="${KOLREPORT_ROOT:-/srv/kolreport}"
env_file="${KOLREPORT_ETC:-/etc/kolreport}/$copy.env"
node="${NODE_BIN:-/usr/bin/node}"
cd "$root/$copy"
exec "$node" --env-file="$env_file" --import tsx scripts/run-job.ts "$job" timer
