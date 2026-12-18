#!/usr/bin/env bash
# The only thing GitHub's deploy key may do on the VPS (guide K2 and K3, step 4f-1; the same pattern as LinkTrace).
# Installed as /usr/local/bin/kolreport-ssh-deploy (owner root, mode 755) and named in the key's line in
# /srv/kolreport/.ssh/authorized_keys as its forced command, so the key can run nothing else.
# It runs as the kolreport user; deploy.sh restarts the service through /etc/sudoers.d/kolreport (guide K1).
set -euo pipefail
case "${SSH_ORIGINAL_COMMAND:-}" in
  "deploy live") exec /srv/kolreport/live/scripts/vps/deploy.sh live ;;
  "deploy test") exec /srv/kolreport/test/scripts/vps/deploy.sh test ;;
  *) echo "This key may only run: deploy live, or deploy test." >&2; exit 2 ;;
esac
