# KOL operations system: design note (Build 28), v0.1 DRAFT

Written 15 November 2026 by the Workshop. Status: draft for sign-off by the KOL team, the data team and the founders. Nothing here is built.

## 1. Files
| File | Holds |
|---|---|
| `2026-11-15-kol-operations-system-blueprint-v0.1.html` | The drawings: the idea in one page, the 15-step journey, the screens of all four modules, the data, statuses and rules, who sees what, links to other builds, the build plan, decisions needed. Opens in a browser; left and right arrow keys move between pages. Written for seats, with sample data only, so it can be shown to the founders. |
| `2026-11-13-kol-system-overlap-register.md` | 20 points where this system meets other builds, each with the decision it implies. |
| `research/2026-11-15-data-store-for-kol-system.md` | Research: BigQuery's limits and free allowance; options for the working database. |
| `research/2026-11-15-creator-messaging-platform-rules.md` | Research: what WhatsApp, Instagram, TikTok, X and email allow from company accounts. |
| `digests/2026-11-12-kol-ops-system-alignment.md` | The source design (Atlas's digest of the 12 November alignment). |

A full list of files is kept in `../system/00-FILE-INDEX.md`. The playbook fit check of 16 November 2026 is `2026-11-16-playbook-fit-check.md`.

## 2. The operator's rulings, 15 November 2026
1. All four modules in use by January 2027. Order: reporting (in build, in parallel), campaign management, content management, finance and billing.
2. Asfa and Ian write all the code. The Workshop supplies the specification and the tests.
3. The store is BigQuery, not Supabase, and reporting and operations share it (see section 3 for what research found).
4. Messaging in version one: buttons that open the conversation in the normal app from a company account; statuses updated by hand. Automation is phase 2.
5. Drawings are for the whole team, in English, and fit to show the founders before the green light.
6. Mega+ and above (Mega+ included): about ten creators a year; no pipeline; data entered by hand afterwards.
7. Price checks before client approval sit with KOL operations (reverses the 12 November lean towards the strategy team).
8. Sign-off by everyone; Apink sees it.
9. The screens save to a small working database, copied nightly into the company BigQuery store (ruled after the research in section 3). The product that hosts it is not yet chosen: Supabase Pro in Singapore is recommended as the least work for the builders; the data team confirms. No account is created without the operator's yes.
10. The nine additions G1 to G9 in section 4 are accepted by the operator (15 November 2026). The team's sign-off of the drawings is still to come.

## 2a. Decisions of the working session of 23 November 2026
With the KOL Operations Lead and the strategy lead. Line-by-line record: `digests/2026-11-23-discussion-sheet-answers.md`. Effect on the specifications: `../system/CHANGES-FOR-V0.2.md`. These change four of the rulings and additions above:
- Ruling 6 stands, and the price check now runs on the grid itself: the planner leaves "final price" empty and KOL operations fills it in 2 to 3 days.
- G6 (rates seen by KOL operations and finance only) is reversed for now: everyone with a login sees creator rates.
- G9 (a client's own tier beside the Netlink tier) is set aside: one tier and cost structure for all, for now.
- G4 stands, with the client's approval of the grid now recorded by the KOL Planners, and no PO anywhere.
Other decisions: brief before contract; two engagement rates (profile, before; content, after) and estimated views from the last 10 posts that were not boosted; insights at 14 days and the report 5 working days later; a campaign is created with its grid, with an overall clock from the day the brief arrives and a campaign-management clock from the grid; client delay typed by hand; working days everywhere; Threads added; messages in Bahasa Indonesia by default; every Mega, Macro and Micro piece to the client and a 10% sample for Nano; the client reviews at storyline, draft and final; KOL Planners own the grid with names, operations validates in one joint session; the grid format follows the discovery tool's export; back-up names approved in advance (P1 and P2); the Team WIP Tracker runs beside the system for a period.
Doubt recorded: the operator does not think all four modules can be in use in January (about five weeks, little moving after 20 December). No new date was set.

## 2b. 24 November 2026: the first session with the data team, and the timeline presented to the client
Record: `digests/2026-11-24-data-team-discussion-answers.md`. Current list of actions: `2026-11-24-next-steps-and-pending-actions.md`.
- The 31 questions were not gone through; the admin sends them and answers are due on 25 November. Twelve questions were added from the session (32 to 43).
- Decided in the session: post figures are fetched weekly, not daily; Instagram shares and saves are typed by hand; figures must be exact.
- Stated by the admin: all four modules built before 24 December 2026. This replaces "in use in January" (ruling 1) as the working date. The data team gave no days and no date.
- Raised, not decided: one master campaign ID across TV, digital and KOL; the admin writing back-end logic in the data team's repository (ruling 2 said the data team writes all the code); which service fetches post figures.
- Found: the data team's campaigns table uses a database-made key plus a campaign code, and four stages starting at the brief, both different from the foundations specification.
- Presented to the client the same morning: the timeline in maximum times, the grid with at least 30% more names, seven creator checks worded differently from the playbook's, the system's name (KLINX), and two features not in any specification (a "should boost" mark and a flag when content stops performing).

## 3. What research found
**The store.** BigQuery's free allowance is 10 GiB of storage and 1 TiB of queries a month, not 10 TB. BigQuery is not suitable as the only database behind screens that save many small changes: it limits concurrent updates per table, does not enforce keys, has no sign-in or file storage, and Google directs such workloads elsewhere. Recommended shape: a small working database behind the screens (Postgres; Supabase Pro in Singapore at about USD 25 a month is the least work for the builders; Cloud SQL in Jakarta is the Google-only route and needs more building), copied nightly into the company BigQuery store ruled in Build 27. Confidence: verified on limits and allowances; directional on prices. Open: whether creators' identity documents may be hosted outside Indonesia.

**Messaging.** Only email and WhatsApp let a business start a conversation by programme, and WhatsApp needs an approved template and the creator's prior agreement. Instagram and TikTok do not allow a business to write first; X restricts it. Once a creator has replied, every channel can deliver the conversation to the system. Unofficial WhatsApp libraries breach its terms and risk a ban. So phase 2 can automate the inbox, detection and follow-ups on all channels, and first contact by email and opted-in WhatsApp only. Version one as ruled (buttons, manual ticks) is unaffected.

## 4. Additions proposed beyond the 12 November design (gap ledger)
Each is marked "Proposed" on the drawings. To be accepted, changed or rejected by number.

| # | Gap | Why it matters | Proposed addition | Cost |
|---|---|---|---|---|
| G1 | A creator often owes several pieces of content | "2 of 4" cannot be counted without a row per piece | A content pieces table, one row per deliverable, made from the deliverables agreed in module 1 | One more table |
| G2 | No record of when a step changed or who changed it | No dates for Late and At risk flags; no trail for finance | A step log; flags worked out from it; module 1 replaces the Team WIP Tracker | None for users |
| G3 | No way out of the fixed sequence | Creators who never reply, decline or are replaced would sit in the pipeline for ever | Three exits (No reply, Declined or dropped, Replaced) with a reason; replaced creators stay on record | Three more buttons |
| G4 | Price checks happen before client approval | The system would otherwise block them, or allow contracts before approval | Client grid approval with three values; creators can reach step 5 before final approval; step 6 locked until "Approved final" | One field |
| G5 | Proof of the agreed rate, with no chat capture in version one | Finance needs proof to pay | A proof file is required to log the final rate | A few seconds per creator |
| G6 | Permissions not discussed | Rates could be seen by anyone with a login | The roles table on the "Who sees what" page; sign-in with company Google accounts | Set-up effort |
| G7 | Contacts and identity, tax and bank details are personal data | Law 27 of 2022; these must not sit in open folders | A separate contacts table with limited access; identity documents visible to finance only | One more table |
| G8 | One creator can hold several accounts | "One row per creator" breaks for a creator on Instagram and TikTok | One row per creator account (handle and platform), tied by a creator ID | None |
| G9 | Two tier schemes (Netlink's and a client's) | Reports for Mayora need Mayora's tier | Netlink tier worked out from followers; the client's tier stored on the activation | One field |

## 5. Build plan (proposed; dates to be confirmed by the data team in days per step)
- **Roles.** Data team: all code, database, hosting, running the tests. Workshop: drawings, a specification per module (screens, fields, rules), the done-tests each piece must pass, prompts for phase 2. KOL Operations Lead and team: validation, historic data, trial. Finance: one design session for module 3. Admin: rulings and approval per module. Founders: green light and running cost.
- **Sequence.** Week of 16 November: reporting live (19 November), sign-off of the drawings. 23 November to 4 December: foundations and campaign set-up. 7 to 18 December: pipeline, flags, creator panel, trial on one campaign. 21 December to 2 January: content management. 5 to 16 January: finance and billing. 19 to 30 January: full trial, training, in use.
- **Conditions.** Version one stays manual on messaging; the finance session happens by early December; the data team's order of work across this system, the reporting dashboard and the Build 27 loads is set by the Admin.
- **Ownership and hand-over.** Code lives in a company repository; the working database, the store and the website sit in the company's cloud account; users sign in with company Google accounts. Nothing depends on one person's Claude or laptop. None of these accounts exists yet; each needs the operator's yes.

## 6. Open decisions
Listed on page 14 of the blueprint (F1 to F4 for the founders, T1 to T10 for the team). The three most urgent: T1 (insights and slide reports in the 19 November release or later), T2 (one definition each for engagement rate and view rate), F4 (the data team's order of work).

## 7. For Atlas (this note may not write outside `working/` and `system/`)
- Market learnings to append to `shared/06-MARKET-INTELLIGENCE.md`, from the two research briefs: BigQuery's free allowance and limits; Supabase plan facts; WhatsApp Business Platform rules and Indonesian message prices; Instagram and TikTok rules on first contact; shared inbox product prices.
- Research register lines for the two briefs.
- Project 06: its spine predates the 19 November date and the 15 November store ruling; register rows 1 to 3.
- The digest's point "early price checks with the strategy team" is reversed by ruling 7 above.

- 23 November 2026 session: the helper's digest carries next steps with owners (section 6), market learnings (section 7) and terms to confirm (section 8) for the meeting log, the loose ends and the market intelligence file. The raw transcript holds staffing talk that must not be copied.
- 24 November 2026 sessions: the helper's digest carries next steps (section 5), the client-facing SLA (section 6) and market learnings (section 7) to file. The SLA presentation itself was read only for its timeline; it has not had a full meeting digest.
- The overall clock needs the step list and days promised to Mayora in the structure deck (v7.9, project 03).

## 8. Next
Written 15 November 2026 in `04-kol-team/system/`: `README.md`, the foundations specification v0.1 (12 done-tests), the module 1 specification v0.1 (35 done-tests) and an invented sample grid; and the module 2 specification v0.1 (27 done-tests). Next: the data team's questions and days per step; validation of the steps and assumptions by the KOL Operations Lead. Module 3 waits for the session with the finance team.
