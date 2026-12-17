# KOL operations system build: inventory (step A)

Written 6 December 2026 by the build manager (work session, first run). Source: the files of this repository as pulled on 6 December 2026, and the data team's written answers. Every line says how it is known: **seen** (the file was opened here), **listed** (known from the file index or another file, not opened here), or **from their answers, not seen** (the data team's word; their repository has not been given to this session).

## 1. Design side

### 1.1 Current (version 0.2 and what governs the build)
| File | Date | Version | What it is | Known |
|---|---|---|---|---|
| `04-kol-team/system/README.md` | 6 Dec 2026 | for v0.2 | Builders' guide: reading order, 13 decisions, what is needed from the data team first (part 2 of their PDF) | seen |
| `04-kol-team/system/01-foundations-spec-v0.2.md` | 6 Dec 2026 | v0.2 | Foundations: sign-in, twelve roles, tables, settings, formulas, two languages, hosting, backups, nightly copy. Tests F1 to F21 (21), assumptions A1 to A4, open points O1 to O6 (part 3) | seen (sections 1, 2, 11 to 13 read; rest at step B) |
| `04-kol-team/system/02-module-1-campaign-management-spec-v0.2.md` | 6 Dec 2026 | v0.2 | Campaign management. Tests M1 to M47 (47), assumptions B1 to B6, open points P1 to P3 (part 4) | seen (sections 1, 2, 16 to 19) |
| `04-kol-team/system/03-module-2-content-management-spec-v0.2.md` | 6 Dec 2026 | v0.2 | Content management, with the client review screen. Tests C1 to C35 (35), assumptions D1 to D5, open points Q1, Q2 (part 5) | seen (sections 1, 2, 14 to 17) |
| `04-kol-team/system/04-reporting-additions-spec-v0.2.md` | 6 Dec 2026 | v0.2 | What the other modules need from reporting. Tests R1 to R14 (14), open points S1 to S3 (part 6) | seen (sections 1, 2, 10, 11) |
| `04-kol-team/system/test-data/sample-grid-v0.2.csv` | 6 Dec 2026 | v0.2 | Invented grid of twelve rows used by the done-tests | listed |
| `04-kol-team/system/00-FILE-INDEX.md` | 6 Dec 2026 | current | The Workshop's index of every file of this build | seen |
| `04-kol-team/system/BUILD-MANAGER.md` | 6 Dec 2026 | v1.0 | These instructions | seen |
| `04-kol-team/system/BUILD-MANAGER-GUIDE.md` | 6 Dec 2026 | v1.0 | The admin's guide to this session; eleven tasks outside the specifications; eleven assumptions | listed |
| `04-kol-team/working/2026-12-06-admin-rulings-on-open-items.md` | 6 Dec 2026 | current | The admin's rulings on 33 items, three readings to confirm, six conflicts | seen |
| `04-kol-team/working/2026-12-06-next-steps-and-pending-actions.md` | 6 Dec 2026 | current | Where it stands, the two sets of days, actions by owner, risks | seen |
| `04-kol-team/working/2026-11-15-kol-operations-system-blueprint-v0.1.html` | 15 Nov 2026 | v0.1 | The drawings, 14 pages (four of them are part 7 of their PDF). Not yet brought to v0.2: no approvals, client review screen, settings screen or new roles | listed |
| `04-kol-team/system/tools/check_shared_pdf.py` | 30 Nov 2026 | current | The stand-alone check; its word list is the test for anything the builders read | listed |
| `04-kol-team/system/tools/build_package_v02.py`, `md2html.py` | 6 Dec, 30 Nov 2026 | current | Build the v0.2 package | listed |

Done-tests in v0.2: 21 + 47 + 35 + 14 = **117** (counted from the four tables, seen).

### 1.2 History (superseded, kept)
| File | Date | Version | Replaced by |
|---|---|---|---|
| `01-foundations-spec-v0.1.md` | 30 Nov 2026 (commit) | v0.1, 12 tests | v0.2 |
| `02-module-1-campaign-management-spec-v0.1.md` | 30 Nov 2026 | v0.1, 35 tests | v0.2 |
| `03-module-2-content-management-spec-v0.1.md` | 30 Nov 2026 | v0.1, 27 tests | v0.2 |
| `CHANGES-FOR-V0.2.md` | 6 Dec 2026 | final | v0.2 specifications |
| `test-data/sample-grid.csv` | 30 Nov 2026 | v0.1 | sample-grid-v0.2.csv |
| `tools/build_package.py` | 30 Nov 2026 | v0.1 builder | build_package_v02.py |
| `working/2026-11-24-next-steps-and-pending-actions.md` | 24 Nov 2026 | superseded | the file of 6 December |
| `working/2026-12-01-open-items-for-the-admin.md` | 1 Dec 2026 | answered | the rulings of 6 December |
| `working/2026-11-15-kol-system-design-note.md` | 15 Nov 2026 | v0.1 draft | the record of the design: ten rulings, G1 to G9 |
| `working/2026-11-13-kol-system-overlap-register.md` | 13 Nov 2026 | v0.1 draft | 20 points where this system meets other builds |
| `working/2026-11-16-playbook-fit-check.md` | 16 Nov 2026 | done | playbook rules against the system, E1 to E17, K1 to K8 |
| `working/BRAINSTORM-LOG.md` | from 4 Nov 2026 | running | dated views and rulings on the KOL team build |
| `working/research/2026-11-15-data-store-for-kol-system.md` | 15 Nov 2026 | done | research on the working database and hosting |
| `working/research/2026-11-15-creator-messaging-platform-rules.md` | 15 Nov 2026 | done | research on messaging creators |

### 1.3 Sent to others
| File | Date | To | Known |
|---|---|---|---|
| `system/package-for-data-team-2026-11-24/` (PDF 60 pages, zip, nine parts, `sample-grid.csv`) | 24 Nov 2026 | the data team | listed; sent: their answers to its part 2 came back |
| `working/sheets-to-share-2026-11-24/` revised sheet, KOL Operations Lead (PDF and Excel) | 24 Nov 2026 | KOL Operations Lead | listed; sent and answered the same evening |
| `working/sheets-to-share-2026-11-24/` discussion sheets, KOL Operations Lead and strategy lead | 24 Nov 2026 | the two leads | listed; the strategy lead answered on 1 December |
| `working/2026-11-16-discussion-sheet-asfa-and-ian.md` (the 43 questions, v4) | 24 Nov 2026 | the data team, inside the package | listed |
| **`system/package-for-data-team-2026-12-06/`** (PDF 47 pages, zip, seven parts, `sample-grid-v0.2.csv`) | 6 Dec 2026 | the data team | **ready, not yet sent** (admin's action 0, due 7 December) |

### 1.4 Received from others
| What | Date | From | Where here | Known |
|---|---|---|---|---|
| Answers to the 43 questions | 6 Dec 2026 (sent by the admin) | the data team | digest `working/digests/2026-12-06-data-team-answers-to-the-43-questions.md`; original on the Mac only | digest seen |
| Paper for the Mayora workshop (one developer, days per build) | 30 Nov 2026 | the data team | digest `09-mayora-operating-system/working/digests/2026-12-01-replies-data-team-and-digital-ops.md` | listed |
| First session with the data team | 24 Nov 2026 | the data team | digest `working/digests/2026-11-24-data-team-discussion-answers.md` | listed |
| Session with the two leads | 23 Nov 2026 | the two leads | digest `working/digests/2026-11-23-discussion-sheet-answers.md` | listed |
| KOL Operations Lead's answers, two rounds | 24 Nov 2026 | KOL Operations Lead | `working/2026-11-24-review-of-kol-operations-lead-answers.md`, `working/2026-11-24-discussion-sheet-kol-operations-lead-round-2.md` | listed |
| Strategy lead's answers A to K | 1 Dec 2026 | strategy lead | `working/2026-11-16-discussion-sheet-gala.md` v4 | listed |
| The admin's eight files (answer sheet, workshop paper, strategy lead's answers, a grid from the listening tool, campaign workbook worked example, two share of voice reports) | 6 Dec 2026 | the admin | Mac only (`raw/`) | listed |
| Alignment of 12 November and the playbook extract | 12 and 16 Nov 2026 | the KOL team | `working/digests/2026-11-12-kol-ops-system-alignment.md`, `working/digests/2026-11-16-kol-playbook-process-extract.md` | listed |

## 2. Built side (the data team's system today)
All from their answers, not seen. Their four design documents (requirements, data model v4.1, business notes, design) have been described but not sent, and this session has no access to their repository.

| Area | What they say exists |
|---|---|
| Stack | Next.js, React, TypeScript, Tailwind; one app with a side menu: Dashboard, Campaign Management, Content Management, Finance and Billing, Reporting, KOL directory |
| Data | A Supabase test database with one Mayora package (19 November), 18 test tables, 2,364 Mayora rows with total views empty; on 24 November the app wrote nothing to the database |
| Screens | Campaign set-up with its code; grid upload; creator pipeline; content stages up to "posted" with link and date; post figures typed per post; results per post and per creator; a report check; client approval; Excel export (from their paper of 30 November). Content Management and Finance were empty pages in the answer sheet |
| Roles | Six planned (`kol_specialist`, `campaign_planner`, `campaign_manager`, `finance`, `data_steward`, `admin`); none enforced; the app reads with a master key |
| Sign-in | None. Planned: Google sign-in through the company's Google Cloud account |
| Hosting, test version, backups | None. Repository names Cloud SQL for live use, Supabase as a test platform to drop |
| Formulas | All in screen code; both engagement rates fixed there; cost per view = client price ÷ organic views; a CPV class A to F, "proposed" |
| Campaign code | CATEGORY-BRAND-PLATFORMS-PO, rebuilt when a field changes; pages use a separate fixed ID; optional `master_campaign_id` |
| Statuses | Draft, active, completed |
| Results | One row per creator in a campaign; a per-post table planned; source marked per row |
| Weekly fetch | Planned Mondays 06:00 Jakarta time, five results; service not chosen ("TBD") |
| Accounts | A GitHub repository, a Supabase project (test), a Meta app, a TikTok developer app. No costs recorded |
| Tests | None they can run that need sign-in, roles, the fetch, the nightly copy or outside connections |

## 3. Three lists

### 3.1 Asked for by version 0.2 and not built (from their answers, not seen)
1. Sign-in for staff and for client reviewers; the twelve roles enforced in the database (F1 to F5, F13, F14).
2. Hosting with a live and a test address; daily backups and a restore (F20, part 3 section 9).
3. The nightly copy to the company store (F10, F11).
4. Formulas held in the database, settings per client, the settings screen with a client's bands and benchmark prices (F16 to F19, M47).
5. Two languages and the message language per user (F15).
6. A campaign code stored once and never rebuilt (F8, M33).
7. Approvals of the grid and of the brief by KOL operations, client lead, planning lead and client (M17, M39).
8. Brief intake checklist, price check and back-up names, rate check against benchmarks, nine vetting lines, ways out, working-day flags, timeline and team summary, issue log, large-budget rule (M36 to M46 and others).
9. The seven-line compliance checklist, three client review stages, the Senior's check, the client review screen, the Nano sample, the monthly spot-check (C5, C6, C10 to C17, C21, C22, C27, C32, C33).
10. One reading per post per date with each figure marked fetched, typed or rounded; the boosted mark; the performance flag; reports kept as checked (R1 to R12).
11. The shared WhatsApp inbox (P1, a purchase).

### 3.2 Built and not mentioned in version 0.2
1. A CPV class in six bands, A to F ("proposed" in their code).
2. Client approval inside reporting (their paper of 30 November): version 0.2 gives the client content review only, and no results in version one (S3).
3. The Finance and Billing menu item (an empty page; finance is specified in January 2027).
4. A Meta app and a TikTok developer app (no part of version 0.2 names them).
5. The `data_steward` role (no matching seat named in their answers).
6. Supabase as the test platform.

### 3.3 Nobody here has seen yet
1. The data team's repository and its four design documents, the data model first.
2. Their screens running (no demo recorded on file; the 19 November reporting demo is not described).
3. One agreed set of days: the answer sheet and the paper of 30 November disagree.
4. The originals of everything received on 6 December (on the Mac only; this session reads the digests).
5. The fetch service comparison and its cost; the two shared WhatsApp inbox products priced.
6. A Skoop export (needed for the grid's headings, P2); the Benchmarks figures; the category list; the three message wordings.
