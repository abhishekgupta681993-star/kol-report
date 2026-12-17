#!/usr/bin/env bash
# Runs one job of one copy, as the kolreport user: started by the timers in scripts/vps/systemd/.
#   /srv/kolreport/test/scripts/vps/run-job.sh test sheet-reader
# Jobs: sheet-reader (00:05, starts the chain), fetcher (after the sheet reader; its timer at 00:30 and 01:00 is the
# latest start), fetch-check (every 15 minutes, 00:30 to 02:30), paid-copier (every 30 minutes, 06:30 to 23:30),
# merge (started by the fetcher, the paid copier and a Refresh; spec G17). Times are Jakarta time (decision D10).
set -euo pipefail
copy="${1:-}"; job="${2:-}"
case "$copy" in live | test) ;; *) echo "Say which copy: live or test." >&2; exit 2 ;; esac
[ -n "$job" ] || { echo "Say which job." >&2; exit 2; }
root="${KOLREPORT_ROOT:-/srv/kolreport}"
env_file="${KOLREPORT_ETC:-/etc/kolreport}/$copy.env"
node="${NODE_BIN:-/usr/bin/node}"
cd "$root/$copy"
exec "$node" --env-file="$env_file" --import tsx scripts/run-job.ts "$job" timer
