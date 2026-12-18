# KOL Reporting: rules for every Claude session here

DRAFT 0.1, 17 December 2026, by the build manager; to be refined. Say so at the start of every session.

## What this is
KOL Reporting reads each KOL campaign's Google Sheet, the post figures through Apify and the paid ad figures loaded
by the data team, and shows them on a dashboard for Netlink staff and the brand team. Design: the approved whiteboard
"KOL reporting system: data flow and design v0.3" (as text: `docs/design/WHITEBOARD-v0.3.md`) and the demo
dashboard v0.1 (`context/build/reporting-dashboard/`). The whole KOL build pack (KoLINKS specifications, the build
manager's files, the workbook template v0.7, the data team's package) is in `context/`: start at `context/README.md`.
Never edit `context/`: the build manager refreshes it. Build plan and steps: the live
checklist, the Claude Sheet https://claude.ai/artifact/4rqohHNsjEUNspRaKvB15f (tabs Checklist, Guide, Change log;
see `docs/CHECKLIST.md`); specification of the jobs: `docs/SPEC-DATA-JOBS.md`; what every screen figure
means, where it comes from and how far it is checked: `docs/METRICS.md` (keep it in step, spec G16). The
specification wins over this file and the guide; if it is silent or seems wrong, stop and ask.

## The team
Abhishek: approvals, every merge into `main`, Google admin, the dashboard screens. Thalia: the data
jobs and the figure checks. Asfa: Supabase and the settings files. Ian: the VPS, DNS, Nginx, timers, deploys and the
paid-data loader. Kristian: ad names. Each builder works with their own Claude; Abhishek's Claude is also the build
manager (specifications, checks, known totals, and the copy in `context/`).

## Other repositories a session may need
This repository holds everything for the reporting build. Enable another repository only for these steps:

| Who | Also enable | For |
|---|---|---|
| Thalia | nothing else | All data-job steps work from this repository |
| Asfa | nothing else (optionally `Netlink-IT-Team/db-migrations`, read only) | The set-up scripts are in `db/` here; the KoLINKS schema is described in `context/received/` |
| Ian | `Netlink-IT-Team/netlink-code-site` | 4e-4 (deploy LinkTrace's changes) and 4f-1 (follow LinkTrace's deploy set-up) |
| Abhishek (dashboard session) | nothing else | 4e-1 to 4e-4 (the LinkTrace changes) are done in the LinkTrace session, not here (Change log row 51) |

## Rules
1. When asked "give me the steps for step <n>", follow "How to use it" in `docs/GUIDE.md` (it reads the sheet's
   Guide tab).
2. Code only on a branch, one branch per checklist step. Merge into `main` only on Abhishek's word. Never
   force-push. Never push to the personal backup repository. Keep `.github/workflows/copy-to-personal.yml`.
3. No secret in any file, message or log: no password, key, token or database address with a password. Values are
   typed into the settings file on the VPS by the person who holds them. `scripts/vps/env.example` holds names only.
4. Database: write only to the schemas `kol_report` and `kol_report_test`. Never create or change anything in
   `public` or `auth`; read the LinkTrace view and the paid views only. Row level security on every new table. No
   schema name hard-coded: it comes from `DATABASE_SCHEMA`.
5. Test data uses invented clients, brands and creators only. Never store a creator's screenshot or real name in a
   file. Mark invented figures "Demo data" on any screen.
6. Never connect to the VPS or the live database from a session; the step's owner runs server commands.
7. Every build matches `test/KNOWN-TOTALS.md`; show the check output, never claim a pass without it.
8. Plain English; dates like 18 December 2026; times in WIB; money in Rupiah with the unit written; no em dashes.
9. When a task is finished, run the close-step skill (`.claude/skills/close-step/`) before anything is marked
   Done: it sets the status with proof, checks the tasks that follow and logs every change. Task text changes only
   that way or through the build manager.
10. Lists of work are read fresh, never from memory (Abhishek, 17 December 2026). Whenever a session gives anyone
   their tasks, it reads the live Checklist right then: every row not Done whose Who names that person, plus every
   Change log row waiting on them. At the start of every build manager turn, the build manager reads the Change log
   rows added since its last turn; any row that records an approval, creates work or asks the build manager for a
   row or a guide step gets its Checklist row and Guide step in that same turn, and Abhishek gets one line on it.
11. The Checklist carries every instruction; nobody relays messages (Abhishek, 18 December 2026). Anything a builder
   must do (a command to run, a pull request to close, a test to redo, an access to give) is written into the Checklist
   that same turn: into the What to do of the row whose Who names them, or as a new row with its Day, Who and Starts
   after. Never ask Abhishek, or anyone, to pass a message on. Messages to Abhishek hold only what needs his decision.
   Each builder's Claude finds its work by rule 10.
