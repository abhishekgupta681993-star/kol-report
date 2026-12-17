# The KOL build pack (context/)

Everything about the KOL operations system build (KoLINKS) and the KOL reporting system, copied here so that a session
that opens only this repository sees the whole design. **The copy is refreshed by the build manager after every
change; never edit a file in `context/` by hand.** To change one, ask Abhishek or the build manager. The working
master of these files is Abhishek's own repository, which the team does not open.

## Read first, for the reporting build (target: live Tuesday 22 December 2026)

| Order | File | Why |
|---|---|---|
| 1 | The live checklist, https://claude.ai/artifact/4rqohHNsjEUNspRaKvB15f | Every task, the guide steps (Guide tab) and the Change log; `../docs/CHECKLIST.md` says how to use it |
| 2 | `../.claude/skills/close-step/SKILL.md` | What to do when a task is finished |
| 3 | `../docs/design/WHITEBOARD-v0.3.md` | The approved design (whiteboard v0.3, approved 17 December 2026), as readable text |
| 4 | `build/reporting-dashboard/` | The approved demo dashboard v0.1 (open the .html in a browser) and its plan with the known totals |
| 5 | `build/00-STATE.md` | Where the build stands, decisions and open questions |
| 6 | `build/05-change-list.md`, `build/07-change-log.md` | Every ruling and change, numbered and dated |

## What is in each folder

| Folder | What is in it |
|---|---|
| `specs/` | The KoLINKS specifications (foundations, campaign management, content management, reporting additions; versions 0.1 to 0.3), the change notes for versions 0.2 to 0.4, the file index, and the build manager's instructions and guide |
| `build/` | The build manager's files: state, inventory, architecture review, task list, sprints, change list, card flow, change log, card descriptions, project plan, PM playbook and log; interface demos; the intended-system drawing v0.3 and part 8 (how to pick up a card) as PDFs; the Trello card lists |
| `build/working/` | The reads behind the reporting design (16 December 2026): LinkTrace, Supabase, db-migrations, the campaign workbook, the Apify actors, the board, and the audit of whiteboard v0.1 |
| `build/whiteboard-reporting/` | The script and elements that draw the reporting whiteboard; `export_md.py` writes the readable copy in `docs/design/` |
| `build/reporting-build/` | The retired source of checklist v0.4 (a record only: the Claude Sheet is the master), and the script that refreshes this folder |
| `build/client-status-2026-12-15/` | The one-slide client status of 15 December 2026 |
| `workbook-template/` | The campaign workbook template v0.7 (blank and a worked example), its guide, column map, report view, QC note, the template owner's notes and the prompt for the build manager |
| `data-team-package-v0.3/` | The latest package given to the data team (8 December 2026): the PDF, its first part as text, the invented sample grid |
| `design-history/` | The first blueprint (15 November 2026), the design note, Abhishek's rulings on the 33 open items, and the playbook fit check |
| `received/` | Papers received from others (the Supabase public schema README) |
| `test-data/` | Invented sample grids used by the done-tests |
| `tools/` | The scripts that built and checked the data-team packages |

## Words used in these files

- **The operator** and **the admin** both mean Abhishek.
- **The build manager** (or "work Atlas") is Abhishek's Claude session on the company account that keeps these files.
- **The Workshop** is where Abhishek's prompts and specifications were drafted.
- **The data team** means Ian and Asfa. **KoLINKS** is the KOL operations system; **LinkTrace** is the code site
  (`Netlink-IT-Team/netlink-code-site`).

## Data in these files

No password, key or token is in any file. Test data is invented. The workbook guide's worked example names a real
client and brand and uses that client's target cost per view; every creator, figure and name in it is invented.

## Left out on purpose (still in Abhishek's repository)

Superseded packages for the data team (versions 0.1 and 0.2, their zips and parts), superseded versions of the workbook
guide and column map, discussion sheets and reviews written about named people, research digests and earlier status
notes. None is needed to build; ask the build manager if one is.
