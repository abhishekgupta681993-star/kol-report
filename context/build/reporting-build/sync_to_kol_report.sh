#!/usr/bin/env bash
# Copies the KOL build pack from this repository into the kol-report repository (folder context/), so that a session
# that opens only Netlink-IT-Team/kol-report sees the whole design. Run by the build manager after every change:
#   bash sync_to_kol_report.sh [path to kol-report]
# It replaces context/ entirely (the copy is never edited by hand) and rewrites docs/design/WHITEBOARD-v0.3.md.
set -euo pipefail
KOL="${1:-/home/user/kol-report}"
SYS="$(cd "$(dirname "$0")/../.." && pwd)"          # 04-kol-team/system
TEAM="$(cd "$SYS/.." && pwd)"                         # 04-kol-team
C="$KOL/context"
rm -rf "$C"; mkdir -p "$C"/{specs,build,workbook-template,data-team-package-v0.3,design-history,received,test-data,tools}
# 1. KoLINKS specifications, change notes and the build manager's instructions
cp "$SYS"/*.md "$C/specs/"
# 2. The build manager's working files: state, task list, plans, logs, demos, drawings, reporting build
cp "$SYS"/build/*.md "$SYS"/build/*.html "$SYS"/build/*.json "$C/build/"
cp "$SYS/build/KOL operations system - version 0.3 - the intended system - drawing - 2026-12-08.pdf" \
   "$SYS/build/KOL operations system - part 8 - how to pick up and build a card - v1.1 - 2026-12-08.pdf" "$C/build/"
for d in client-status-2026-12-15 reporting-dashboard working; do cp -r "$SYS/build/$d" "$C/build/"; done
mkdir -p "$C/build/reporting-build" "$C/build/whiteboard-reporting"
cp "$SYS"/build/reporting-build/{README.md,build_checklist.py,build_xlsx.py,checklist.csv,sync_to_kol_report.sh} "$C/build/reporting-build/"
cp "$(ls "$SYS"/build/reporting-build/KOL\ Reporting\ build\ checklist\ v*.xlsx | sort -V | tail -1)" "$C/build/reporting-build/"
cp -r "$SYS"/build/whiteboard-reporting/{build_board.py,lib.py,export_md.py,measured.json,elements} "$C/build/whiteboard-reporting/"
# 3. The campaign workbook template v0.7 and the template owner's notes (superseded versions stay behind)
find "$SYS/from-the-workshop-2026-12-10" -maxdepth 1 -type f -exec cp {} "$C/workbook-template/" \;
cp -r "$SYS/from-the-workshop-2026-12-10/whiteboard-section-8" "$C/workbook-template/"
# 4. The latest package sent to the data team (v0.3): text, sample grid, the one PDF
cp "$SYS"/package-for-data-team-2026-12-08/{*.md,*.csv} "$SYS"/package-for-data-team-2026-12-08/*2026-12-08.pdf "$C/data-team-package-v0.3/"
# 5. Design history: the blueprint, the design note, the admin's rulings, the playbook check
cp "$TEAM"/working/{2026-11-15-kol-operations-system-blueprint-v0.1.html,2026-11-15-kol-system-design-note.md,2026-12-06-admin-rulings-on-open-items.md,2026-11-16-playbook-fit-check.md} "$C/design-history/"
# 6. Received papers, invented test grids, package tools
cp "$SYS"/received/* "$C/received/"; cp "$SYS"/test-data/* "$C/test-data/"; cp "$SYS"/tools/* "$C/tools/"
cp "$(dirname "$0")/CONTEXT-README.md" "$C/README.md"
find "$C" -name __pycache__ -prune -exec rm -rf {} +
# 7. The whiteboard as readable text
mkdir -p "$KOL/docs/design"
python3 "$SYS/build/whiteboard-reporting/export_md.py" "$KOL/docs/design/WHITEBOARD-v0.3.md"
echo "context/ refreshed: $(find "$C" -type f | wc -l) files, $(du -sh "$C" | cut -f1)"
