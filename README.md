# KOL Reporting

The daily KOL campaign figures and their dashboard for Netlink: `kolreport.uplink.id` (live) and
`kolreport-test.uplink.id` (test), on Netlink's Hostinger VPS beside LinkTrace. Target: live on Tuesday
22 December 2026.

| File | What it is |
|---|---|
| The live checklist | The Claude Sheet https://claude.ai/artifact/4rqohHNsjEUNspRaKvB15f: every task, the guide steps, the Change log. `docs/CHECKLIST.md` and `docs/GUIDE.md` say how to use it |
| `.claude/skills/close-step/` | What every builder's Claude does when a task is finished: "close 2b-3" |
| `docs/design/WHITEBOARD-v0.3.md` | The approved design, as text (whiteboard v0.3, approved 17 December 2026) |
| `context/` | The whole KOL build pack: KoLINKS specifications, the build manager's files, the workbook template v0.7, the data team's package. Start at `context/README.md`; refreshed by the build manager, never edited by hand |
| `CLAUDE.md` | The rules every Claude session in this repository follows, and which other repositories each person may need |

This repository is the master copy. `main` is copied automatically to a backup in Abhishek's personal GitHub
(once step 4f-2 is done): never push to the backup by hand.
