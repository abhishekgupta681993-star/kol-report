# KOL Reporting

The daily KOL campaign figures and their dashboard for Netlink: `kolreport.uplink.id` (live) and
`kolreport-test.uplink.id` (test), on Netlink's Hostinger VPS beside LinkTrace.

| File | What it is |
|---|---|
| The live checklist | The Claude Sheet https://claude.ai/artifact/4rqohHNsjEUNspRaKvB15f: every task, the guide steps, the Change log. `docs/CHECKLIST.md` and `docs/GUIDE.md` say how to use it |
| `.claude/skills/close-step/` | What every builder's Claude does when a task is finished: "close 2b-3" |
| `docs/design/WHITEBOARD-v0.3.md` | The approved design, as text (whiteboard v0.3, approved 17 December 2026) |
| `context/` | The whole KOL build pack: KoLINKS specifications, the build manager's files, the workbook template, the data team's package. Start at `context/README.md`; refreshed by the build manager, never edited by hand |
| `CLAUDE.md` | The rules every Claude session in this repository follows, and which other repositories each person may need |

## The site (step 1f-1)

Next.js with TypeScript on Node 22, the `postgres` library and Auth.js, in LinkTrace's pattern.

| Command | What it does |
|---|---|
| `npm run db:migrate` | Applies `db/migrations/` in the schema `DATABASE_SCHEMA` names; refuses a test schema on the live copy and the live schema on the test copy |
| `npm run load-test-campaign` | Loads the invented test campaign (`test/seed/test-campaign.json`) into the test copy only (spec part 13) |
| `npm run test:db` | Checks the migration and the load on a throwaway local PostgreSQL inside a Claude session (invented data only) |
| `npm run build`, `npm run lint`, `npm run typecheck` | Build and checks |

| `npm run job -- <name>` | Runs one job once, as the timers do: sheet-reader, fetcher, fetch-check, paid-copier, merge. A job not yet built logs a "skipped" run |

## On the VPS (step 1f-2)

Two copies beside LinkTrace: `/srv/kolreport/live` (port 3110, kolreport.uplink.id) and `/srv/kolreport/test`
(port 3111, kolreport-test.uplink.id), run by the `kolreport` user, settings in `/etc/kolreport/<copy>.env`.

| File in `scripts/vps/` | What it is | Guide |
|---|---|---|
| `env.example` | The names of every setting, grouped by who types the value | F1, F2 |
| `deploy.sh live\|test [commit]` | Migrations, build, restart, then the health check; refuses a settings file whose APP_ENV does not match the copy | F3 |
| `systemd/` | The site (`kolreport@`) and the timers: sheet reader 00:05, fetcher when the sheet reader ends (00:30 or 01:00 at the latest), 30-minute check every 15 minutes from 00:30 to 02:30, paid copier every 30 minutes from 06:30 to 23:30, all Jakarta time | F4 |
| `run-job.sh <copy> <job>` | What each timer runs | F4 |
| `load-test-campaign.sh` | Loads the test campaign into the test copy only | F6 |
| `nginx-kolreport.conf.example`, `sudoers-kolreport` | The web server for the two addresses; the restart the site's user may do | 2b, 4f |

Values are typed on the VPS by their holders, never put in a file here.

This repository is the master copy. `main` is copied automatically to a backup in Abhishek's personal GitHub
(once step 4f-2 is done): never push to the backup by hand.
