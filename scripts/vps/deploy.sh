#!/usr/bin/env bash
# Build and start one copy of KOL Reporting on the VPS (guide F3), the same pattern as LinkTrace.
#   sudo /srv/kolreport/test/scripts/vps/deploy.sh test            the latest main
#   sudo /srv/kolreport/live/scripts/vps/deploy.sh live            the latest main
#   sudo /srv/kolreport/live/scripts/vps/deploy.sh live <commit>   a given commit or branch (to go back)
# It runs as root (through sudo) or as the kolreport user. The git, npm and build steps run as kolreport; only the
# service restart needs more, which /etc/sudoers.d/kolreport allows (scripts/vps/sudoers-kolreport).
# It applies the migrations first (npm run db:migrate), so a wrong address or schema stops it before the running
# site changes, and it checks /api/health at the end. Two deploys of the same copy never run at once.
# The settings come from /etc/kolreport/<copy>.env, never in git. No secret is printed.
# The whole script is one function, so bash reads all of it before git changes this file.
set -euo pipefail

main() {
  local copy="${1:-}" want="${2:-}"
  case "$copy" in
    live | test) ;;
    *) echo "Say which copy: live or test." >&2; exit 2 ;;
  esac
  local root="${KOLREPORT_ROOT:-/srv/kolreport}"
  local dir="$root/$copy"
  local env_file="${KOLREPORT_ETC:-/etc/kolreport}/$copy.env"
  local node="${NODE_BIN:-/usr/bin/node}"
  local user="${KOLREPORT_USER:-kolreport}"
  local app_env_want; [ "$copy" = live ] && app_env_want=production || app_env_want=test

  [ -d "$dir/.git" ] || { echo "No checkout at $dir." >&2; exit 1; }
  [ -r "$env_file" ] || { echo "No settings file at $env_file (guide F1)." >&2; exit 1; }
  local app_env; app_env="$(sed -n 's/^APP_ENV=//p' "$env_file" | tail -n 1)"
  [ "$app_env" = "$app_env_want" ] || { echo "$env_file says APP_ENV=${app_env:-nothing}; the $copy copy needs APP_ENV=$app_env_want. Nothing was changed." >&2; exit 1; }
  "$node" -e 'process.exit(Number(process.versions.node.split(".")[0]) >= 22 ? 0 : 1)' \
    || { echo "$node is not Node 22 or later." >&2; exit 1; }

  local path_env
  path_env="$(dirname "$node"):/usr/local/bin:/usr/bin:/bin"
  if [ "$(id -u)" -eq 0 ]; then
    as_app() { runuser -u "$user" -- env HOME="$root" PATH="$path_env" "$@"; }
    restart() { systemctl restart "kolreport@$copy"; }
  elif [ "$(id -un)" = "$user" ]; then
    as_app() { env HOME="$root" PATH="$path_env" "$@"; }
    restart() { sudo -n /usr/bin/systemctl restart "kolreport@$copy"; }
  else
    echo "Run it with sudo, or as the $user user." >&2
    exit 1
  fi

  cd "$dir"
  exec 9<"$dir"
  flock -w 900 9 || { echo "Another deploy of the $copy copy is still running." >&2; exit 1; }
  as_app git fetch --quiet --prune origin
  local before now
  before="$(as_app git rev-parse --short HEAD)"
  as_app git checkout --quiet --detach "${want:-origin/main}"
  now="$(as_app git rev-parse --short HEAD)"
  echo "KOL Reporting $copy: from $before to $now"

  as_app npm ci --no-audit --no-fund
  as_app "$node" --env-file="$env_file" --import tsx scripts/migrate.ts
  as_app "$node" --env-file="$env_file" node_modules/next/dist/bin/next build

  [ "$before" = "$now" ] || printf '%s\n' "$before" | as_app tee "$root/$copy.previous" >/dev/null
  restart

  local port
  port="$(sed -n 's/^PORT=//p' "$env_file" | tail -n 1)"
  for _ in $(seq 1 30); do
    if curl -fsS "http://127.0.0.1:${port:-3000}/api/health" 2>/dev/null | grep -q '"ok":true'; then
      echo "KOL Reporting $copy is up at $now. To go back: sudo $dir/scripts/vps/deploy.sh $copy $(cat "$root/$copy.previous" 2>/dev/null || echo "<commit>")"
      return 0
    fi
    sleep 2
  done
  echo "KOL Reporting $copy did not pass its health check within a minute. See: journalctl -u kolreport@$copy -n 50" >&2
  exit 1
}

main "$@"
